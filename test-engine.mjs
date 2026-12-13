// Paper Crane Post — engine tests (node test-engine.mjs).
// Mechanism checks for the v3 depth layer (stances, Retain, Seal, Summon,
// Charge, boss phases, Ink burst) plus greedy-bot full runs over many
// seeds: every run must terminate at the end screen without crashing,
// and a decent bot must be able to win sometimes.

import assert from 'node:assert';
import {
  newRun, enterNode, reachableNodes, startCombat, playCard, endTurn,
  intentOf, intentText, costOf, takeRewardCard, restRemove, chooseEvent,
  genShop, buyShopCard, usePotion,
} from './game/src/engine.js';
import { cardDef } from './game/src/data.js';

let passed = 0;
function check(name, fn) { fn(); passed++; console.log(`ok - ${name}`); }

function combatWith(hand, enemyHp = 60) {
  const S = newRun('test-seed');
  S.floor = 6;
  startCombat(S, 'battle');
  S.combat.enemies = [S.combat.enemies[0]];
  const e = S.combat.enemies[0];
  e.hp = e.maxHp = enemyHp; e.block = 0; e.ink = 0; e.exposed = 0; e.weak = 0; e.might = 0;
  S.combat.hand = hand.map((id) => ({ id, up: false }));
  S.combat.energy = 9;
  return S;
}

check('Gale stance adds +2 to attacks', () => {
  const S = combatWith(['open-wing', 'paper-cut']);
  playCard(S, 0, 0);
  assert.equal(S.combat.stance, 'gale');
  const before = S.combat.enemies[0].hp;
  playCard(S, 0, 0);
  assert.equal(before - S.combat.enemies[0].hp, 6 + 2);
});

check('Inkwell stance: Ink Exposes and ticks +2', () => {
  const S = combatWith(['deep-ink-stance', 'ink-splash']);
  playCard(S, 0, 0);
  playCard(S, 0, 0);
  const e = S.combat.enemies[0];
  assert.equal(e.ink, 3);
  assert.equal(e.exposed, 1);
  const before = e.hp;
  e.moveIdx = 0;
  endTurn(S); // ink tick 3 + 2 stance, exposed +50% => floor(5*1.5)=7
  assert.ok(before - e.hp >= 7, `ink tick dealt ${before - e.hp}`);
});

check('Retain keeps the card and arms its bonus', () => {
  const S = combatWith(['postponed-stamp', 'paper-cut']);
  endTurn(S);
  const kept = S.combat.hand.find((c) => c.id === 'postponed-stamp');
  assert.ok(kept && kept.retained, 'stamp retained');
  S.combat.energy = 9;
  S.combat.enemies[0].block = 0;
  const idx = S.combat.hand.indexOf(kept);
  const before = S.combat.enemies[0].hp;
  playCard(S, idx, 0);
  assert.equal(before - S.combat.enemies[0].hp, 13 + 8);
});

check('Blot the Page cashes in Ink', () => {
  const S = combatWith(['blot-the-page']);
  S.combat.enemies[0].ink = 5;
  const before = S.combat.enemies[0].hp;
  playCard(S, 0, 0);
  assert.equal(before - S.combat.enemies[0].hp, 15);
  assert.equal(S.combat.enemies[0].ink, 0);
});

check('Chain repeat + Chain Knot draw', () => {
  const S = combatWith(['crane-dart', 'crane-dart', 'every-address']);
  S.relics.push('chain-knot');
  playCard(S, 0, 0); playCard(S, 0, 0);
  const handBefore = S.combat.hand.length;
  const hpBefore = S.combat.enemies[0].hp;
  playCard(S, 0, 0); // 3rd card: hits twice for 5+2 chain each
  assert.equal(hpBefore - S.combat.enemies[0].hp, 14);
  assert.ok(S.combat.hand.length >= handBefore, 'chain knot drew');
});

check('Seal intent makes a hand card cost +1', () => {
  const S = combatWith(['paper-cut']);
  S.combat.sealNextTurn = true;
  endTurn(S);
  const sealed = S.combat.hand.filter((c) => c.sealed);
  assert.equal(sealed.length, 1);
  assert.equal(costOf(S, sealed[0]), cardDef(sealed[0]).cost + 1);
});

check('Summon intent adds a foe; Charge telegraphs then lands', () => {
  const S = newRun('boss-test');
  S.floor = 12; S.nodeId = 'boss';
  startCombat(S, 'boss');
  const boss = S.combat.enemies[0];
  boss.phase = 2; boss.moveIdx = 2; // summon
  assert.equal(intentOf(boss).kind, 'summon');
  endTurn(S);
  assert.equal(S.combat.enemies.filter((e) => !e.dead).length, 2);
  boss.phase = 3; boss.moveIdx = 0; // charge 26
  assert.equal(intentText(S, boss).label, 'CHARGE 26');
  const hpBefore = S.hp;
  S.combat.block = 0;
  endTurn(S);
  assert.equal(intentOf(boss).kind, 'attack');
  assert.equal(intentOf(boss).dmg, 26);
  assert.ok(S.hp >= hpBefore - 30, 'charge itself does not hit yet');
});

check('Boss phases advance at 66% and 33% with summon + banner', () => {
  const S = newRun('phase-test');
  S.floor = 12; S.nodeId = 'boss';
  startCombat(S, 'boss');
  const boss = S.combat.enemies[0];
  S.combat.hand = [{ id: 'final-delivery', up: true }, { id: 'final-delivery', up: true }, { id: 'final-delivery', up: true }];
  S.combat.energy = 9;
  playCard(S, 0, 0); // 42 dmg: 138 -> 96 (still phase I, above 66%)
  playCard(S, 0, 0); // -> 54 (phase II)
  assert.equal(boss.phase, 2);
  assert.ok(S.combat.enemies.length >= 2, 'clerk summoned');
  assert.match(S.combat.phaseBanner, /Phase II/);
  boss.block = 0;
  playCard(S, 0, 0); // -> 12 (phase III)
  assert.equal(boss.phase, 3);
  assert.match(S.combat.phaseBanner, /Phase III/);
});

check('Reward skip pays 15 gold; rest remove thins deck; event toll clamps gold', () => {
  const S = newRun('econ-test');
  S.reward = { gold: 20, cards: [{ id: 'paper-cut', up: false }] };
  const gold = S.gold;
  takeRewardCard(S, -1);
  assert.equal(S.gold, gold + 15);
  const deckSize = S.deck.length;
  restRemove(S, 0);
  assert.equal(S.deck.length, deckSize - 1);
  S.gold = 10;
  S.event = { title: 'Toll', choices: [{ label: 'pay', fx: { gold: -60, relic: true } }], done: false };
  chooseEvent(S, 0);
  assert.equal(S.gold, 0);
  assert.equal(S.relics.length, 1);
});

check('Shop buys and potions work', () => {
  const S = newRun('shop-test');
  S.gold = 500;
  S.shop = genShop(S);
  const deckSize = S.deck.length;
  assert.ok(buyShopCard(S, 0));
  assert.equal(S.deck.length, deckSize + 1);
  S.floor = 3; startCombat(S, 'battle');
  S.potions = ['blast-seal'];
  const totalHp = S.combat.enemies.reduce((a, e) => a + e.hp, 0);
  assert.ok(usePotion(S, 0));
  assert.ok(S.combat.enemies.reduce((a, e) => a + e.hp, 0) < totalHp);
});

// Greedy bot: play every affordable card (cheapest first to arm Chain,
// attacks at the weakest foe), block when incoming is big, draft the
// first reward, heal at hearths when hurt. Not optimal — a smoke test
// that full runs terminate and are winnable.
function botRun(seed) {
  const S = newRun(seed);
  let steps = 0;
  while (S.screen !== 'end' && steps++ < 4000) {
    if (S.screen === 'map') {
      const options = reachableNodes(S);
      if (!options.length) break;
      const pick = options.find((n) => n.type === 'rest' && S.hp < 45)
        || options.find((n) => n.type === 'elite' && S.hp > 55)
        || options.find((n) => n.type !== 'elite') || options[0];
      enterNode(S, pick);
    } else if (S.screen === 'combat') {
      const C = S.combat;
      let guard = 0;
      while (guard++ < 30) {
        const playableIdx = C.hand
          .map((entry, i) => [costOf(S, entry), i])
          .filter(([cost]) => cost <= C.energy)
          .sort((a, b) => a[0] - b[0]);
        if (!playableIdx.length) break;
        const idx = playableIdx[0][1];
        const target = C.enemies
          .map((e, i) => [e.dead ? 1e9 : e.hp, i]).sort((a, b) => a[0] - b[0])[0][1];
        if (!playCard(S, idx, target)) break;
        if (S.screen !== 'combat') break;
      }
      if (S.screen === 'combat') {
        if (S.hp < 30 && S.potions.length) usePotion(S, 0);
        endTurn(S);
      }
    } else if (S.screen === 'reward') {
      takeRewardCard(S, S.deck.length < 22 ? 0 : -1);
    } else if (S.screen === 'shop') {
      if (S.gold >= 160) buyShopCard(S, 0);
      S.screen = 'map'; S.shop = null;
    } else if (S.screen === 'rest') {
      if (S.hp < 50) { S.hp = Math.min(S.maxHp, S.hp + Math.floor(S.maxHp * 0.3)); S.screen = 'map'; }
      else {
        const idx = S.deck.findIndex((c) => !c.up);
        if (idx >= 0) S.deck[idx] = { ...S.deck[idx], up: true };
        S.screen = 'map';
      }
    } else if (S.screen === 'event') {
      chooseEvent(S, 0);
      if (S.screen === 'event') { S.screen = 'map'; S.event = null; }
    } else if (S.screen === 'treasure') {
      S.screen = 'map'; S.reward = null;
    } else break;
  }
  return S;
}

let wins = 0;
const outcomes = [];
for (let i = 0; i < 30; i++) {
  const S = botRun(`bot-seed-${i}`);
  assert.equal(S.screen, 'end', `seed ${i} terminated (screen=${S.screen}, floor=${S.floor})`);
  if (S.outcome === 'win') wins++;
  outcomes.push(`${i}:${S.outcome}@f${S.floor + 1}`);
}
console.log(outcomes.join(' '));
check(`greedy bot wins sometimes (${wins}/30)`, () => assert.ok(wins >= 1, 'no wins — too hard'));
console.log(`\n${passed} checks passed; bot wins ${wins}/30`);
