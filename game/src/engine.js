// Paper Crane Post — run engine: map generation, combat, rewards, shops.
//
// The engine is deliberately DOM-free. It mutates one state object `S` and
// appends human-readable lines to S.log; render.js paints whatever S says
// and main.js routes clicks back into these functions. That split is what
// lets the screenshot scenes stage a mid-run battle by calling the same
// code a player would.

import { makeRng } from './rng.js';
import {
  CARDS, CARD_BY_ID, STARTER_DECK, cardDef,
  ENEMIES, ENEMY_BY_ID, RELICS, POTIONS, EVENTS,
} from './data.js';
import { stanceAttackBonus, inkTickBonus } from './keywords.js';
import { bossPhaseFor, bossPhaseName, BOSS_MOVES, BOSS_TRANSITIONS } from './boss.js';

export const FLOORS = 13; // 12 charted floors + the Registrar's roof

export function newRun(seed) {
  const rng = makeRng(seed);
  const S = {
    seed, rng,
    screen: 'map', // map | combat | reward | shop | rest | event | treasure | end
    hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['swift-ink'],
    map: genMap(rng), floor: -1, nodeId: null, visited: [],
    combat: null, reward: null, shop: null, event: null, outcome: null,
    stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0, turns: 0 },
    log: ['The sealed letter is warm in your satchel. Chart a route to the Dawn Roost.'],
    muted: false,
  };
  return S;
}

export function log(S, line) {
  S.log.push(line);
  if (S.log.length > 40) S.log.splice(0, S.log.length - 40);
}

// ---- the sky-map -----------------------------------------------------------
// 12 floors of 3-4 roosts each, edges only to the floor above (lane ±1),
// then a single boss roof. Every node is guaranteed reachable from below
// and able to reach the boss: edges are built bottom-up, then orphans get
// a rescue edge. Room types follow courier logic: no elites on floor 1,
// a hearth before the boss, markets and parcels sprinkled mid-route.

export function genMap(rng) {
  const floors = [];
  for (let f = 0; f < FLOORS - 1; f++) {
    const lanes = f === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let l = 0; l < lanes; l++) {
      const spread = lanes === 1 ? 0.5 : l / (lanes - 1);
      row.push({
        id: `${f}-${l}`, floor: f, lane: l, lanes, type: 'battle', next: [],
        // Organic jitter so the chart reads as a hand-drawn sky-road,
        // not a spreadsheet grid. Stored on the node; render uses it as-is.
        x: 17 + spread * 66 + (rng.next() - 0.5) * 5,
        y: 93 - f * 6.3 + (rng.next() - 0.5) * 1.0,
      });
    }
    floors.push(row);
  }
  floors.push([{ id: 'boss', floor: FLOORS - 1, lane: 0, lanes: 1, type: 'boss', next: [], x: 50, y: 13.5 }]);

  for (let f = 0; f < floors.length - 1; f++) {
    const cur = floors[f];
    const above = floors[f + 1];
    for (const node of cur) {
      const reachable = above.filter((a) => Math.abs(lanePos(a) - lanePos(node)) <= 0.34);
      const targets = reachable.length ? reachable : [above[Math.floor(above.length / 2)]];
      const first = rng.pick(targets);
      node.next.push(first.id);
      if (targets.length > 1 && rng.chance(0.55)) {
        const second = rng.pick(targets);
        if (!node.next.includes(second.id)) node.next.push(second.id);
      }
    }
    // Rescue: every roost above needs at least one road up to it.
    for (const a of above) {
      if (!cur.some((n) => n.next.includes(a.id))) {
        const nearest = [...cur].sort((x, y) => Math.abs(lanePos(x) - lanePos(a)) - Math.abs(lanePos(y) - lanePos(a)))[0];
        if (!nearest.next.includes(a.id)) nearest.next.push(a.id);
      }
    }
  }

  for (const row of floors) {
    for (const node of row) {
      if (node.type === 'boss') continue;
      const f = node.floor;
      if (f === 0) node.type = 'battle';
      else if (f === FLOORS - 2) node.type = 'rest';
      else if (f === 5) node.type = rng.weighted([
        { w: 4, t: 'treasure' }, { w: 3, t: 'shop' }, { w: 3, t: 'battle' },
      ]).t;
      else node.type = rng.weighted([
        { w: 46, t: 'battle' }, { w: 13, t: 'elite' }, { w: 12, t: 'event' },
        { w: 10, t: 'rest' }, { w: 10, t: 'shop' }, { w: 9, t: 'treasure' },
      ]).t;
      if (f < 3 && node.type === 'elite') node.type = 'battle';
    }
  }
  return floors;
}

function lanePos(node) {
  return node.lanes === 1 ? 0.5 : node.lane / (node.lanes - 1);
}

export function nodeById(S, id) {
  for (const row of S.map) for (const n of row) if (n.id === id) return n;
  return null;
}

export function reachableNodes(S) {
  if (S.floor < 0) return S.map[0];
  const cur = nodeById(S, S.nodeId);
  return cur ? cur.next.map((id) => nodeById(S, id)).filter(Boolean) : [];
}

// ---- entering rooms --------------------------------------------------------

export function enterNode(S, node) {
  S.floor = node.floor;
  S.nodeId = node.id;
  S.visited.push(node.id);
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(S, node.type);
  } else if (node.type === 'shop') {
    S.shop = genShop(S);
    S.screen = 'shop';
    log(S, 'The Sky Market: everything must go, the storm is coming.');
  } else if (node.type === 'rest') {
    S.screen = 'rest';
  } else if (node.type === 'event') {
    S.event = { ...S.rng.pick(EVENTS), done: false };
    S.screen = 'event';
  } else if (node.type === 'treasure') {
    const gold = S.rng.int(35, 70);
    gainGold(S, gold);
    const potion = S.potions.length < 3 ? S.rng.pick(POTIONS).id : null;
    if (potion) S.potions.push(potion);
    S.reward = { gold, potion, cards: [], treasure: true };
    S.screen = 'treasure';
    log(S, `A lost parcel: ${gold} gold${potion ? ' and a potion' : ''}.`);
  }
}

export function gainGold(S, n) {
  S.gold += n;
  S.stats.goldEarned += n;
}

// ---- combat ----------------------------------------------------------------

function pickEnemies(S, kind) {
  const f = S.floor;
  if (kind === 'boss') return ['boss-storm'];
  if (kind === 'elite') return [S.rng.pick(ENEMIES.filter((e) => e.elite)).id];
  const tier = f < 4 ? 1 : 2;
  const pool = ENEMIES.filter((e) => e.tier === tier || (tier === 2 && e.tier === 1));
  const count = f < 3 ? (S.rng.chance(0.72) ? 1 : 2)
    : f < 8 ? (S.rng.chance(0.78) ? 2 : S.rng.pick([1, 3]))
    : S.rng.int(2, 3);
  return Array.from({ length: count }, () => S.rng.pick(pool).id);
}

export function startCombat(S, kind) {
  const enemies = pickEnemies(S, kind).map((id, i) => {
    const def = ENEMY_BY_ID[id];
    const hp = S.rng.int(def.hp[0], def.hp[1]) + (kind === 'battle' ? Math.floor(S.floor / 3) * 2 : 0);
    return {
      uid: `${id}-${i}`, id, name: def.name,
      hp, maxHp: hp, block: 0, ink: 0, weak: 0, exposed: 0, might: 0,
      moveIdx: S.rng.int(0, def.moves.length - 1), elite: !!def.elite, boss: !!def.boss,
      flash: 0, floaters: [],
    };
  });
  const C = {
    kind, enemies, turn: 0,
    drawPile: S.rng.shuffle(S.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaustPile: [],
    energy: 0, maxEnergy: 3, block: 0, might: 0, weak: 0, exposed: 0,
    powers: { thorns: 0, regen: 0, wind: 0, sun: 0, plating: 0 },
    selected: -1, busy: false, over: false,
    chain: 0, heroFlash: 0, heroFloaters: [],
    stance: 'none', sealNextTurn: false, bossPhase: 1, phaseBanner: '',
  };
  if (S.relics.includes('brass-compass')) C.block += 6;
  if (S.relics.includes('iron-feather')) C.might += 1;
  if (S.relics.includes('storm-bell') && (kind === 'elite' || kind === 'boss')) {
    C.block += 8;
    for (const e of C.enemies) e.exposed += 2;
  }
  S.combat = C;
  S.screen = 'combat';
  log(S, kind === 'boss' ? 'Vesskar, the Storm Registrar, stamps the sky: RETURN TO SENDER.'
    : `Ambush on floor ${S.floor + 1}: ${enemies.map((e) => e.name).join(', ')}.`);
  startTurn(S, true);
}

export function intentOf(enemy) {
  if (enemy.charged) return { kind: 'attack', dmg: enemy.charged, chargedStamp: true };
  if (enemy.boss) {
    const moves = BOSS_MOVES[enemy.phase || 1];
    return moves[enemy.moveIdx % moves.length];
  }
  const def = ENEMY_BY_ID[enemy.id];
  return def.moves[enemy.moveIdx % def.moves.length];
}

// Effective Energy cost of a hand entry: Sealed cards cost +1; with the
// Second Postmark relic a card Retained last turn costs 0.
export function costOf(S, entry) {
  const def = cardDef(entry);
  if (entry.retained && def.fx.retain && S.relics.includes('second-postmark')) return 0;
  return def.cost + (entry.sealed ? 1 : 0);
}

export function intentText(S, enemy) {
  const m = intentOf(enemy);
  if (m.kind === 'attack') {
    const per = Math.max(0, Math.floor((m.dmg + enemy.might) * (enemy.weak > 0 ? 0.75 : 1)));
    return { label: m.hits > 1 ? `${per}×${m.hits}` : `${per}`, kind: 'attack', total: per * (m.hits || 1) };
  }
  if (m.kind === 'block') return { label: `${m.value}`, kind: 'block', total: 0 };
  if (m.kind === 'buff') return { label: `+${m.value} Might`, kind: 'buff', total: 0 };
  if (m.kind === 'ink') return { label: `${m.value} Ink`, kind: 'ink', total: 0 };
  if (m.kind === 'summon') return { label: 'SUMMON', kind: 'summon', total: 0 };
  if (m.kind === 'seal') return { label: 'SEAL HAND', kind: 'seal', total: 0 };
  if (m.kind === 'charge') return { label: `CHARGE ${m.dmg}`, kind: 'charge', total: m.dmg };
  const bits = [];
  if (m.weak) bits.push(`${m.weak} Weak`);
  if (m.exposed) bits.push(`${m.exposed} Exposed`);
  return { label: bits.join(' · '), kind: 'debuff', total: 0 };
}

function drawCards(S, n) {
  const C = S.combat;
  for (let i = 0; i < n; i++) {
    if (C.hand.length >= 10) return;
    if (!C.drawPile.length) {
      if (!C.discard.length) return;
      C.drawPile = S.rng.shuffle(C.discard);
      C.discard = [];
      log(S, 'You reshuffle the discard pile into a fresh deck.');
    }
    C.hand.push(C.drawPile.pop());
  }
}

export function startTurn(S, first = false) {
  const C = S.combat;
  C.turn += 1;
  S.stats.turns += 1;
  if (!first) C.block = 0;
  C.block += C.powers.plating;
  if (C.powers.regen) heal(S, C.powers.regen, true);
  C.energy = C.maxEnergy + C.powers.sun
    + (first && S.relics.includes('spare-stamp') ? 1 : 0);
  const draw = 5 + C.powers.wind + (first && S.relics.includes('wide-satchel') ? 1 : 0);
  drawCards(S, draw);
  if (C.sealNextTurn && C.hand.length) {
    const victim = S.rng.pick(C.hand);
    victim.sealed = true;
    log(S, `Sealed! ${cardDef(victim).name} costs +1 Energy this turn.`);
    C.sealNextTurn = false;
  }
  C.selected = -1;
  C.chain = 0; // the Chain combo resets every turn
}

export function heal(S, n, quiet = false) {
  const before = S.hp;
  S.hp = Math.min(S.maxHp, S.hp + n);
  if (!quiet && S.hp > before) log(S, `You heal ${S.hp - before} HP.`);
  return S.hp - before;
}

function damageEnemy(S, enemy, raw, source) {
  const C = S.combat;
  let dmg = raw;
  if (enemy.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash = Date.now();
  enemy.floaters.push({ text: dealt > 0 ? `-${dealt}` : 'Blocked', at: Date.now() });
  S.stats.damageDealt += dealt;
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    S.stats.kills += 1;
    log(S, `${enemy.name} bursts into loose pages!`);
  }
  if (enemy.boss && !enemy.dead) advanceBossPhase(S, enemy);
  return dealt;
}

// Crossing 66% / 33% HP starts the next boss phase exactly once:
// Block + Might, a summoned clerk in phase II, a new intent cycle.
function advanceBossPhase(S, boss) {
  const next = bossPhaseFor(boss.hp, boss.maxHp);
  if (next <= (boss.phase || 1)) return;
  boss.phase = next;
  boss.moveIdx = 0;
  const t = BOSS_TRANSITIONS[next];
  if (t) {
    boss.block += t.block;
    boss.might += t.might;
    S.combat.phaseBanner = `${bossPhaseName(next)} — ${t.banner}`;
    log(S, S.combat.phaseBanner);
    boss.floaters.push({ text: `PHASE ${['', 'I', 'II', 'III'][next]}`, at: Date.now() });
    if (t.summon) summonEnemy(S, t.summon);
  }
}

// Summon a fresh foe mid-combat (boss clerks, herald calls). Cap 3 alive.
export function summonEnemy(S, id) {
  const C = S.combat;
  if (!C || C.enemies.filter((e) => !e.dead).length >= 3) return null;
  const def = ENEMY_BY_ID[id];
  const hp = S.rng.int(def.hp[0], def.hp[1]);
  const foe = {
    uid: `${id}-summon-${C.enemies.length}`, id, name: def.name,
    hp, maxHp: hp, block: 0, ink: 0, weak: 0, exposed: 0, might: 0,
    moveIdx: 0, elite: false, boss: false, flash: 0, floaters: [], summoned: true,
  };
  C.enemies.push(foe);
  log(S, `${def.name} is summoned to the fight!`);
  return foe;
}

function damagePlayer(S, raw, attacker) {
  const C = S.combat;
  let dmg = raw;
  if (C.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(C.block, dmg);
  C.block -= blocked;
  const dealt = dmg - blocked;
  S.hp -= dealt;
  C.heroFlash = Date.now();
  C.heroFloaters.push({ text: dealt > 0 ? `-${dealt}` : 'Blocked', at: Date.now() });
  if (attacker && C.powers.thorns > 0 && !attacker.dead) {
    damageEnemy(S, attacker, C.powers.thorns, 'thorns');
  }
  return dealt;
}

export function playable(S, handIdx) {
  const C = S.combat;
  if (!C || C.over || C.busy) return false;
  return costOf(S, C.hand[handIdx]) <= C.energy;
}

export function needsTarget(entry) {
  const def = cardDef(entry);
  return !def.fx.aoe && (def.fx.dmg || def.fx.ink || def.fx.inkBurst || def.fx.weak || def.fx.exposed) && def.type !== 'power'
    && !(def.fx.block || def.fx.draw || def.fx.energy || def.fx.might || def.fx.heal || def.fx.gold || def.fx.self)
    ? true
    : !def.fx.aoe && !!def.fx.dmg;
}

// Play hand[handIdx] at enemies[targetIdx] (target ignored for untargeted).
export function playCard(S, handIdx, targetIdx = 0) {
  const C = S.combat;
  const entry = C.hand[handIdx];
  const def = cardDef(entry);
  const cost = costOf(S, entry);
  if (cost > C.energy) return false;
  C.energy -= cost;
  C.chain += 1;
  const chained = C.chain >= 3; // 3rd+ card this turn: combo pays out
  C.hand.splice(handIdx, 1);
  C.selected = -1;
  S.stats.cardsPlayed += 1;
  const fx = def.fx;
  const alive = C.enemies.filter((e) => !e.dead);
  const target = C.enemies[targetIdx] && !C.enemies[targetIdx].dead
    ? C.enemies[targetIdx] : alive[0];
  const targets = fx.aoe ? alive : (target ? [target] : []);
  let killed = false;

  if (fx.self) { S.hp -= fx.self; log(S, `${def.name} costs you ${fx.self} HP.`); }
  if (fx.block) C.block += fx.block + (chained ? 2 : 0); // Chain: +2 Block
  if (fx.chainBlock && chained) C.block += fx.chainBlock;
  if (fx.blockPerHand) C.block += fx.blockPerHand * C.hand.length;
  if (fx.blockFromIntent) {
    const strongest = Math.max(0, ...alive.map((e) => intentText(S, e).total));
    C.block += strongest;
    log(S, `Return to Sender: +${strongest} Block.`);
  }
  if (fx.stance) { C.stance = fx.stance; log(S, `Stance: ${fx.stance === 'gale' ? 'Gale (+2 attack damage)' : 'Inkwell (Ink ticks +2, Ink Exposes)'}.`); }
  if (fx.might) C.might += fx.might;
  if (fx.power) for (const [k, v] of Object.entries(fx.power)) C.powers[k] += v;
  if (fx.heal) heal(S, fx.heal);
  if (fx.gold) { gainGold(S, fx.gold); log(S, `${def.name}: +${fx.gold} gold.`); }
  if (fx.energy) C.energy += fx.energy;

  for (const enemy of targets) {
    if (fx.ink) {
      enemy.ink += fx.ink;
      if (C.stance === 'inkwell') enemy.exposed += 1; // Inkwell: Ink also Exposes
    }
    if (fx.weak) enemy.weak += fx.weak;
    if (fx.exposed) enemy.exposed += fx.exposed;
    if (fx.chainExposed && chained) enemy.exposed += fx.chainExposed;
    if (fx.inkBurst) {
      const burst = enemy.ink * fx.inkBurst;
      enemy.ink = 0;
      if (burst > 0) damageEnemy(S, enemy, burst, def.name);
      log(S, `${def.name} blots the page for ${burst}.`);
      if (enemy.dead) killed = true;
    }
    if (fx.dmg) {
      const retainedBonus = entry.retained && fx.retainedBonus ? fx.retainedBonus : 0;
      const hits = (fx.hits || 1) + (fx.chainRepeat && chained ? 1 : 0);
      for (let h = 0; h < hits && !enemy.dead; h++) {
        damageEnemy(S, enemy, fx.dmg + retainedBonus + C.might
          + stanceAttackBonus(C.stance) + (chained ? 2 : 0) // Chain: +2 damage
          + (fx.exposedBonus && enemy.exposed > 0 ? fx.exposedBonus : 0), def.name);
      }
      if (enemy.dead) killed = true;
    }
  }
  log(S, chained ? `Chain x${C.chain}! ${def.name} hits harder.` : `You play ${def.name}.`);
  if (killed && fx.onKill) {
    if (fx.onKill.energy) C.energy += fx.onKill.energy;
    if (fx.onKill.draw) drawCards(S, fx.onKill.draw);
    log(S, 'Delivered and signed for. Bonus!');
  }
  if (fx.draw) drawCards(S, fx.draw);
  if (fx.chainDraw && chained) { drawCards(S, fx.chainDraw); log(S, 'Chain Letter pays out: draw 2.'); }
  if (C.chain === 3 && S.relics.includes('chain-knot')) { drawCards(S, 1); log(S, 'Chain Knot: draw 1.'); }

  entry.retained = false; entry.sealed = false;
  if (fx.exhaust || def.type === 'power') {
    C.exhaustPile.push(entry);
    if (S.relics.includes('ash-tray')) { C.block += 4; log(S, 'Ash Tray: +4 Block.'); }
  } else C.discard.push(entry);

  checkCombatEnd(S);
  return true;
}

export function usePotion(S, idx) {
  const C = S.combat;
  if (!C || C.over) return false;
  const id = S.potions[idx];
  if (!id) return false;
  S.potions.splice(idx, 1);
  if (id === 'swift-ink') C.energy += 2;
  if (id === 'mending-tea') heal(S, 14);
  if (id === 'stone-fold') C.block += 14;
  if (id === 'blast-seal') {
    for (const e of C.enemies.filter((x) => !x.dead)) damageEnemy(S, e, 16, 'Blast Seal');
  }
  log(S, 'Potion used.');
  checkCombatEnd(S);
  return true;
}

// Enemy phase, then a fresh player turn. Returns events for animation.
export function endTurn(S) {
  const C = S.combat;
  if (!C || C.over) return [];
  const events = [];
  // Retain cards stay in hand (and remember they were held); the rest discard.
  const kept = [];
  for (const entry of C.hand) {
    entry.sealed = false;
    if (cardDef(entry).fx.retain) { entry.retained = true; kept.push(entry); }
    else { entry.retained = false; C.discard.push(entry); }
  }
  if (kept.length) log(S, `Retained: ${kept.map((e) => cardDef(e).name).join(', ')}.`);
  C.hand = kept;
  C.selected = -1;

  for (const enemy of C.enemies) {
    if (enemy.dead) continue;
    // Ink ticks before the enemy acts — ink is patient.
    if (enemy.ink > 0) {
      const tick = enemy.ink + inkTickBonus(C.stance, S.relics);
      enemy.ink -= 1;
      damageEnemy(S, enemy, tick, 'Ink');
      events.push(`${enemy.name} takes ${tick} Ink damage.`);
      if (enemy.dead) continue;
    }
    enemy.block = 0;
    const move = intentOf(enemy);
    if (move.chargedStamp) enemy.charged = 0;
    else enemy.moveIdx += 1;
    if (move.kind === 'attack') {
      const per = Math.max(0, Math.floor((move.dmg + enemy.might) * (enemy.weak > 0 ? 0.75 : 1)));
      for (let h = 0; h < (move.hits || 1); h++) {
        const dealt = damagePlayer(S, per, enemy);
        events.push(`${enemy.name} hits you for ${dealt}.`);
        if (S.hp <= 0) break;
      }
    } else if (move.kind === 'block') {
      enemy.block += move.value;
      events.push(`${enemy.name} gains ${move.value} Block.`);
    } else if (move.kind === 'buff') {
      enemy.might += move.value;
      events.push(`${enemy.name} gains ${move.value} Might.`);
    } else if (move.kind === 'ink') {
      const dealt = damagePlayer(S, move.value, enemy);
      events.push(`${enemy.name} splashes ink: ${dealt} damage.`);
    } else if (move.kind === 'debuff') {
      if (move.weak) C.weak += move.weak;
      if (move.exposed) C.exposed += move.exposed;
      events.push(`${enemy.name} curses your route.`);
    } else if (move.kind === 'summon') {
      const foe = summonEnemy(S, 'ink-blot');
      events.push(foe ? `${enemy.name} summons an Ink Blot!` : `${enemy.name} calls, but the sky is full.`);
    } else if (move.kind === 'seal') {
      C.sealNextTurn = true;
      events.push(`${enemy.name} seals a card in your next hand (+1 cost).`);
    } else if (move.kind === 'charge') {
      enemy.charged = move.dmg;
      events.push(`${enemy.name} is CHARGING a ${move.dmg}-damage stamp — it lands next turn!`);
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.exposed > 0) enemy.exposed -= 1;
    if (S.hp <= 0) break;
  }
  for (const line of events) log(S, line);
  if (C.weak > 0) C.weak -= 1;
  if (C.exposed > 0) C.exposed -= 1;

  if (S.hp <= 0) { loseRun(S); return events; }
  if (checkCombatEnd(S)) return events;
  startTurn(S);
  return events;
}

function checkCombatEnd(S) {
  const C = S.combat;
  if (!C || C.over) return false;
  if (S.hp <= 0) { loseRun(S); return true; }
  if (C.enemies.every((e) => e.dead)) {
    C.over = true;
    if (C.kind === 'boss') { winRun(S); return true; }
    const base = C.kind === 'elite' ? S.rng.int(38, 55) : S.rng.int(14, 26);
    const gold = Math.round(base * (S.relics.includes('gilded-ribbon') ? 1.4 : 1));
    gainGold(S, gold);
    heal(S, 6, true); // a courier catches her breath between roosts
    if (S.relics.includes('cedar-box')) heal(S, 6, true);
    const potion = S.potions.length < 3 && S.rng.chance(0.35) ? S.rng.pick(POTIONS).id : null;
    if (potion) S.potions.push(potion);
    const relic = C.kind === 'elite' ? grantRelic(S) : null;
    S.reward = { gold, potion, relic, cards: draftCards(S, 3), elite: C.kind === 'elite' };
    S.screen = 'reward';
    log(S, `Route cleared. +${gold} gold. Choose a letter for your deck.`);
    return true;
  }
  return false;
}

export function draftCards(S, n, rarityBoost = 0) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const picks = [];
  let guard = 0;
  while (picks.length < n && guard++ < 200) {
    const roll = S.rng.next() + rarityBoost;
    const rarity = roll > 0.92 ? 'rare' : roll > 0.62 ? 'uncommon' : 'common';
    const ofRarity = pool.filter((c) => c.rarity === rarity);
    const card = S.rng.pick(ofRarity);
    if (!picks.some((p) => p.id === card.id)) picks.push({ id: card.id, up: false });
  }
  return picks;
}

export function grantRelic(S) {
  const owned = new Set(S.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id));
  if (!pool.length) return null;
  const relic = S.rng.pick(pool);
  S.relics.push(relic.id);
  if (relic.id === 'paper-heart') { S.maxHp += 12; heal(S, 12, true); }
  log(S, `Relic claimed: ${relic.name}.`);
  return relic.id;
}

export function takeRewardCard(S, idx) {
  if (idx >= 0 && S.reward?.cards[idx]) {
    S.deck.push(S.reward.cards[idx]);
    log(S, `${CARD_BY_ID[S.reward.cards[idx].id].name} joins your deck (${S.deck.length} cards).`);
  } else {
    gainGold(S, 15);
    log(S, 'You leave the letters unopened, fly lean, and pocket 15 gold.');
  }
  S.reward = null;
  S.combat = null;
  S.screen = 'map';
}

// ---- shop / rest / events ----------------------------------------------------

export function genShop(S) {
  const cards = draftCards(S, 5, 0.08).map((entry) => ({
    entry,
    price: { common: 48, uncommon: 78, rare: 145 }[CARD_BY_ID[entry.id].rarity] + S.rng.int(-6, 10),
    sold: false,
  }));
  const owned = new Set(S.relics);
  const relicPool = RELICS.filter((r) => !owned.has(r.id));
  const relic = relicPool.length
    ? { id: S.rng.pick(relicPool).id, price: S.rng.int(150, 190), sold: false } : null;
  const potions = [0, 1].map(() => ({
    id: S.rng.pick(POTIONS).id, price: S.rng.int(42, 58), sold: false,
  }));
  return { cards, relic, potions, removePrice: 75, removed: false };
}

export function buyShopCard(S, idx) {
  const item = S.shop.cards[idx];
  if (!item || item.sold || S.gold < item.price) return false;
  S.gold -= item.price;
  item.sold = true;
  S.deck.push(item.entry);
  log(S, `Bought ${CARD_BY_ID[item.entry.id].name} for ${item.price} gold.`);
  return true;
}

export function buyShopRelic(S) {
  const item = S.shop.relic;
  if (!item || item.sold || S.gold < item.price) return false;
  S.gold -= item.price;
  item.sold = true;
  S.relics.push(item.id);
  if (item.id === 'paper-heart') { S.maxHp += 12; heal(S, 12, true); }
  log(S, 'Relic bought.');
  return true;
}

export function buyShopPotion(S, idx) {
  const item = S.shop.potions[idx];
  if (!item || item.sold || S.gold < item.price || S.potions.length >= 3) return false;
  S.gold -= item.price;
  item.sold = true;
  S.potions.push(item.id);
  return true;
}

export function removeCardAt(S, deckIdx) {
  if (S.shop && !S.shop.removed) {
    if (S.gold < S.shop.removePrice) return false;
    S.gold -= S.shop.removePrice;
    S.shop.removed = true;
  }
  const [gone] = S.deck.splice(deckIdx, 1);
  if (gone) log(S, `${CARD_BY_ID[gone.id].name} is retired from your deck.`);
  return true;
}

export function restHeal(S) {
  const amount = Math.floor(S.maxHp * 0.3);
  heal(S, amount);
  S.screen = 'map';
}

export function restRemove(S, deckIdx) {
  if (S.deck[deckIdx]) {
    const [gone] = S.deck.splice(deckIdx, 1);
    log(S, `At the hearth you burn ${CARD_BY_ID[gone.id].name} for warmth. The deck flies leaner.`);
  }
  S.screen = 'map';
}

export function restUpgrade(S, deckIdx) {
  if (S.deck[deckIdx] && !S.deck[deckIdx].up) {
    S.deck[deckIdx] = { ...S.deck[deckIdx], up: true };
    log(S, `${CARD_BY_ID[S.deck[deckIdx].id].name} upgraded.`);
  }
  S.screen = 'map';
}

export function chooseEvent(S, idx) {
  const choice = S.event.choices[idx];
  const fx = choice.fx || {};
  const notes = [];
  if (fx.self) { S.hp -= fx.self; notes.push(`-${fx.self} HP`); }
  if (fx.heal) notes.push(`+${heal(S, fx.heal, true)} HP`);
  if (fx.gold) { const paid = Math.max(fx.gold, -S.gold); gainGold(S, paid); notes.push(`${paid >= 0 ? '+' : ''}${paid} gold`); }
  if (fx.rareCard) {
    const rare = S.rng.pick(CARDS.filter((c) => c.rarity === 'rare'));
    S.deck.push({ id: rare.id, up: false });
    notes.push(`${rare.name} joins your deck`);
  }
  if (fx.upgradeRandom) {
    const candidates = S.deck.map((c, i) => [c, i]).filter(([c]) => !c.up);
    if (candidates.length) {
      const [, i] = S.rng.pick(candidates);
      S.deck[i] = { ...S.deck[i], up: true };
      notes.push(`${CARD_BY_ID[S.deck[i].id].name} upgraded`);
    }
  }
  if (fx.upgradeRandom2) {
    const candidates = S.deck.map((c, i) => [c, i]).filter(([c]) => !c.up);
    if (candidates.length) {
      const [, i] = S.rng.pick(candidates);
      S.deck[i] = { ...S.deck[i], up: true };
      notes.push(`${CARD_BY_ID[S.deck[i].id].name} upgraded`);
    }
  }
  if (fx.relic) { const r = grantRelic(S); if (r) notes.push('a relic claimed'); }
  if (fx.potion && S.potions.length < 3) S.potions.push(S.rng.pick(POTIONS).id);
  if (fx.potion2 && S.potions.length < 3) S.potions.push(S.rng.pick(POTIONS).id);
  if (fx.potion) notes.push('potion(s) gained');
  S.event.done = true;
  S.event.result = notes.length ? notes.join(' · ') : 'The sky stays quiet.';
  log(S, `${S.event.title}: ${S.event.result}`);
  if (S.hp <= 0) loseRun(S);
}

// ---- endings -----------------------------------------------------------------

export function score(S) {
  return S.stats.kills * 120 + S.stats.damageDealt * 2 + S.stats.goldEarned
    + S.deck.length * 25 + S.relics.length * 150 + Math.max(0, S.hp) * 5
    + (S.outcome === 'win' ? 2000 : (S.floor + 1) * 60);
}

function winRun(S) {
  S.outcome = 'win';
  S.screen = 'end';
  log(S, 'The Dawn Roost. The seal breaks like sunrise. Delivered.');
}

function loseRun(S) {
  S.hp = Math.max(0, S.hp);
  S.outcome = 'lose';
  S.screen = 'end';
  log(S, 'Your wings fold. The letter drifts down, still sealed.');
}
