// Paper Crane Post — rendering. Pure functions from state to HTML; main.js
// owns the single delegated click/keyboard handler and re-renders after
// every engine call. All art is original inline SVG from art.js — enemies
// stand on the stage as origami portraits, cards carry ink illustrations,
// and the combat screen keeps hand, energy, piles, intents and the route
// map in one frame so the whole roguelike reads at a glance.

import { cardDef, CARD_BY_ID, RELIC_BY_ID, POTION_BY_ID, ROOM_TYPES } from './data.js';
import { intentText, reachableNodes, nodeById, score, costOf, FLOORS } from './engine.js';
import { STANCES, cardKeywords } from './keywords.js';
import { bossPhaseName } from './boss.js';
import { craneSvg, enemyArt, cardArt, icon } from './art.js';

export { craneSvg };

// Painted backdrop: ink ridges, a low sun, a vermillion route of dots
// climbing to a torii-like Dawn Roost gate on the ridge.
function sceneSvg() {
  const lanterns = [120, 330, 560, 820, 1080, 1360].map((x, i) => `
    <g opacity="${0.75 + (i % 3) * 0.1}">
      <ellipse cx="${x}" cy="${168 + (i % 2) * 46}" rx="13" ry="17" fill="#e8573f"/>
      <ellipse cx="${x}" cy="${168 + (i % 2) * 46}" rx="7" ry="11" fill="#ffb59d" opacity=".85"/>
      <circle cx="${x}" cy="${168 + (i % 2) * 46}" r="26" fill="#e8573f" opacity=".14"/>
    </g>`).join('');
  const flock = [[240, 150], [330, 118], [430, 158], [1180, 210], [1280, 176]].map(([x, y]) =>
    `<path d="M${x - 26} ${y} q13 -17 26 0 q13 -17 26 0" fill="none" stroke="#f6ecd7" stroke-width="5" stroke-linecap="round" opacity=".8"/>`).join('');
  return `<div class="scene" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <circle cx="1310" cy="150" r="150" fill="#e9b44c" opacity="0.20"/>
    <circle cx="1310" cy="150" r="104" fill="#f2c14e"/>
    <circle cx="1272" cy="122" r="16" fill="#d9a83e" opacity=".7"/><circle cx="1350" cy="182" r="11" fill="#d9a83e" opacity=".6"/>
    ${[70, 150, 240].map((y, i) => `
      <g fill="#f6ecd7" opacity="${0.10 + i * 0.025}">
        <ellipse cx="${200 + i * 430}" cy="${y}" rx="${240 + i * 30}" ry="17"/>
        <ellipse cx="${380 + i * 430}" cy="${y + 16}" rx="${150 + i * 20}" ry="12"/>
      </g>`).join('')}
    ${flock}${lanterns}
    <path d="M0,520 L220,372 L430,492 L660,344 L900,500 L1140,376 L1370,492 L1600,368 L1600,900 L0,900 Z" fill="#2a3266" opacity="0.9"/>
    <g opacity=".95">
      <path d="M1218,470 h190 M1240,470 v118 M1386,470 v118 M1228,512 h170" stroke="#a92f21" stroke-width="17" stroke-linecap="round"/>
      <path d="M1202,452 q111,-30 222,0" fill="none" stroke="#d64533" stroke-width="15" stroke-linecap="round"/>
    </g>
    <path d="M0,668 L270,522 L540,648 L820,500 L1100,656 L1360,532 L1600,640 L1600,900 L0,900 Z" fill="#1b2148" opacity="0.97"/>
    <path d="M0,800 L320,690 L640,788 L960,682 L1280,786 L1600,700 L1600,900 L0,900 Z" fill="#121736"/>
    <path d="M40,856 C360,748 540,792 780,664 C1020,536 1200,584 1450,452" fill="none"
      stroke="#e8573f" stroke-width="6" stroke-dasharray="1 17" stroke-linecap="round" opacity="0.9"/>
    ${Array.from({ length: 64 }, (_, i) => {
      const x = (i * 173) % 1600; const y = (i * 97) % 420;
      return `<circle cx="${x}" cy="${y}" r="${1.5 + (i % 3)}" fill="#ffe9bd" opacity="${0.35 + (i % 4) * 0.15}"/>`;
    }).join('')}
  </svg></div>`;
}

export function cardHtml(entry, opts = {}) {
  const def = cardDef(entry);
  const classes = ['card', `rarity-${def.rarity}`, `type-${def.type}`,
    opts.cls || '', opts.unplayable ? 'unplayable' : '', opts.selected ? 'selected' : ''].join(' ');
  const attrs = opts.action ? `data-action="${opts.action}" data-idx="${opts.idx}"` : '';
  const keywords = cardKeywords(def);
  return `<button class="${classes}" ${attrs} style="--rot:${opts.rot || 0}deg;--lift:${opts.lift || 0}px"
      aria-label="${def.name}, cost ${opts.cost ?? def.cost}. ${def.desc}">
    <span class="cost ${opts.sealed ? 'sealed-cost' : ''}">${opts.cost ?? def.cost}</span>
    ${opts.sealed ? '<span class="sealed-tag">SEALED +1</span>' : ''}
    ${opts.retained ? '<span class="retained-tag">RETAINED</span>' : ''}
    ${opts.key ? `<span class="key-hint">${opts.key}</span>` : ''}
    <h4>${def.name}</h4>
    <div class="art">${cardArt(def.id)}</div>
    <div class="type-ribbon">${def.type}${keywords.length ? ` · ${keywords.join(' · ')}` : ''}</div>
    <p class="desc">${def.desc}</p>
    ${opts.synergy ? `<div class="synergy">${icon('blast', 'ic ic-sm')} ${opts.synergy}</div>` : ''}
    <div class="rarity-line">${def.rarity}${def.up ? ' · upgraded' : ''}</div>
  </button>`;
}

function topbar(S, ui) {
  const potions = S.potions.map((id, i) => {
    const p = POTION_BY_ID[id];
    const usable = S.screen === 'combat';
    return `<button class="potion-pill" data-action="potion" data-idx="${i}" ${usable ? '' : 'disabled'}
      title="${p.name} — ${p.desc}${usable ? ' (click to use, free action)' : ''}">${icon(p.art, 'ic ic-sm')} ${p.name}</button>`;
  }).join('');
  return `<header class="topbar">
    <div class="brand"><span class="seal">封</span>Paper Crane Post</div>
    <span class="stat hp">${icon('heart')} ${S.hp}<span class="sub">/ ${S.maxHp} HP</span></span>
    <span class="stat gold">${icon('coin')} ${S.gold}</span>
    <span class="stat">${icon('map')} Floor ${Math.max(1, S.floor + 1)}<span class="sub">/ ${FLOORS}</span></span>
    <button class="icon-btn deck-btn" data-action="deck">${icon('deck')} Deck · ${S.deck.length}</button>
    <div class="potion-row" aria-label="Potions (free actions in combat)">${potions}</div>
    <div class="spacer"></div>
    <button class="icon-btn" data-action="help" title="How to play (H)">?</button>
    <button class="icon-btn" data-action="mute" title="Mute (M)">${ui.muted ? 'Muted' : 'Sound'}</button>
  </header>`;
}

const STATUS_ICON = {
  block: 'shield', might: 'might', plating: 'layers', thorns: 'thorn',
  regen: 'moon', wind: 'wind', sun: 'sun', weak: 'spiral', exposed: 'target', ink: 'ink',
};
function chip(kind, text, cls = '') {
  return `<span class="chip ${cls}">${icon(STATUS_ICON[kind] || 'sun', 'ic ic-sm')} ${text}</span>`;
}
function statusChips(S) {
  const C = S.combat;
  const chips = [];
  if (C.block > 0) chips.push(chip('block', `${C.block} Block`, 'block-chip'));
  if (C.might) chips.push(chip('might', `${C.might} Might`, 'buff'));
  if (C.powers.plating) chips.push(chip('plating', `${C.powers.plating} Plating`, 'buff'));
  if (C.powers.thorns) chips.push(chip('thorns', `${C.powers.thorns} Thorns`, 'buff'));
  if (C.powers.regen) chips.push(chip('regen', `+${C.powers.regen} HP/turn`, 'buff'));
  if (C.powers.wind) chips.push(chip('wind', `+${C.powers.wind} draw`, 'buff'));
  if (C.powers.sun) chips.push(chip('sun', `+${C.powers.sun} Energy`, 'buff'));
  if (C.weak) chips.push(chip('weak', `${C.weak} Weak`, 'debuff'));
  if (C.exposed) chips.push(chip('exposed', `${C.exposed} Exposed`, 'debuff'));
  return chips.join('');
}
function enemyChips(e) {
  const chips = [];
  if (e.block > 0) chips.push(chip('block', `${e.block}`, 'block-chip'));
  if (e.ink) chips.push(chip('ink', `${e.ink} Ink`, 'ink-chip'));
  if (e.weak) chips.push(chip('weak', `${e.weak} Weak`, 'debuff'));
  if (e.exposed) chips.push(chip('exposed', `${e.exposed} Exposed`, 'debuff'));
  if (e.might) chips.push(chip('might', `+${e.might} Might`, 'buff'));
  return chips.length ? `<div class="status-row">${chips.join('')}</div>` : '';
}

// Horizontal route strip: all 13 floors in one readable band above the
// stage — travelled vermillion checks, current floor gold, boss at the
// end. Keeps the room-map progression visible inside combat.
function routeStrip(S) {
  const visitedFloors = new Set(S.visited.map((id) => nodeById(S, id)?.floor));
  let nodes = '';
  for (let f = 0; f < FLOORS; f++) {
    const isBoss = f === FLOORS - 1;
    const cur = S.floor === f;
    const done = visitedFloors.has(f) && !cur;
    const cls = isBoss ? 'strip-node boss' : cur ? 'strip-node current' : done ? 'strip-node done' : 'strip-node';
    const glyph = isBoss ? icon('boss', 'ic ic-sm') : done ? '✓' : `${f + 1}`;
    nodes += `<span class="${cls}" title="Floor ${f + 1}${isBoss ? ' — Vesskar, the Storm Registrar' : ''}">${glyph}</span>`;
    if (f < FLOORS - 1) nodes += `<span class="strip-link ${done || cur ? 'lit' : ''}"></span>`;
  }
  return `<div class="route-strip" aria-label="Route progress: floor ${Math.max(1, S.floor + 1)} of ${FLOORS}">
    <span class="strip-title">ROUTE</span>${nodes}<span class="strip-title dawn">DAWN ROOST</span></div>`;
}

const INTENT_WORD = {
  attack: 'ATTACK', block: 'BLOCK', buff: 'BUFF', debuff: 'CURSE',
  ink: 'INK', summon: 'SUMMON', seal: 'SEAL', charge: 'CHARGING',
};

function combatScreen(S, ui) {
  const C = S.combat;
  const selectedDef = C.selected >= 0 ? cardDef(C.hand[C.selected]) : null;
  const targeting = !!selectedDef;
  const aimIdx = C.aimIdx ?? C.enemies.findIndex((e) => !e.dead);
  const anyExposed = C.enemies.some((e) => !e.dead && e.exposed > 0);
  const anyInk = C.enemies.some((e) => !e.dead && e.ink > 0);
  const stance = STANCES[C.stance || 'none'];

  const enemies = C.enemies.map((e, i) => {
    const intent = intentText(S, e);
    const floater = e.floaters.length ? e.floaters[e.floaters.length - 1] : null;
    const hit = Date.now() - e.flash < 900;
    const intentIcon = { attack: 'sword', block: 'shield', buff: 'up', debuff: 'spiral', ink: 'ink', summon: 'gift', seal: 'stamp', charge: 'blast' }[intent.kind];
    const aimed = targeting && i === aimIdx && !e.dead;
    return `<div class="enemy ${e.boss ? 'boss' : ''} ${e.summoned ? 'minion' : ''} ${e.dead ? 'dead' : ''} ${hit ? 'hit' : ''}
        ${targeting && !e.dead ? 'targetable' : ''} ${aimed ? 'aimed' : ''}"
        ${targeting && !e.dead ? `data-action="enemy" data-idx="${i}" role="button" tabindex="0"` : ''}
        aria-label="${e.name}, ${e.hp} of ${e.maxHp} HP, intends ${intent.label}">
      ${aimed ? '<div class="aim-tag">▼ TARGET</div>' : ''}
      ${e.boss && !e.dead ? `<div class="phase-tag">${bossPhaseName(e.phase || 1)}</div>` : ''}
      ${e.dead ? `<div class="intent done">${icon('envelope')} DELIVERED</div>`
        : `<div class="intent intent-${intent.kind}" title="Enemy intent: what it will do after your turn">
             <small>${INTENT_WORD[intent.kind] || 'INTENT'}</small> ${icon(intentIcon)} <b>${intent.label}</b></div>`}
      <div class="body">${enemyArt(e.id, 'enemy-svg')}<div class="shadow"></div>
        ${floater ? `<div class="floater">${floater.text}</div>` : ''}</div>
      <h4>${e.name}</h4>
      <div class="hpbar"><i style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></i>
        <span>${icon('heart', 'ic ic-sm')} ${e.hp} / ${e.maxHp}</span></div>
      ${enemyChips(e)}
    </div>`;
  }).join('');

  const n = C.hand.length;
  const hand = C.hand.map((entry, i) => {
    const def = cardDef(entry);
    const mid = (n - 1) / 2;
    let synergy = '';
    if (def.fx.chainDraw || def.fx.chainBlock || def.fx.chainRepeat || def.fx.chainExposed)
      synergy = C.chain >= 2 ? '★ CHAIN READY' : `Chain ${C.chain}/2 to arm`;
    else if (def.fx.inkBurst && anyInk) synergy = '★ cash in their Ink';
    else if (def.fx.dmg && anyExposed) synergy = '★ +50% vs Exposed';
    else if (def.fx.ink && C.stance === 'inkwell') synergy = '★ INKWELL Exposes';
    else if (def.fx.dmg && C.stance === 'gale') synergy = '★ GALE +2';
    else if (entry.retained && def.fx.retainedBonus) synergy = `★ HELD — +${def.fx.retainedBonus} damage`;
    return cardHtml(entry, {
      action: 'card', idx: i, key: i + 1, synergy,
      cost: costOf(S, entry), sealed: !!entry.sealed, retained: !!entry.retained,
      rot: (i - mid) * 2.2, lift: Math.abs(i - mid) * 5,
      unplayable: costOf(S, entry) > C.energy, selected: C.selected === i,
    });
  }).join('');

  const heroFloater = C.heroFloaters.length ? C.heroFloaters[C.heroFloaters.length - 1] : null;
  const heroHit = Date.now() - C.heroFlash < 900;
  const relicPills = S.relics.slice(0, 3).map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic-pill" title="${r.name} — ${r.desc}">${icon(r.art, 'ic ic-sm')} ${r.name}</span>`;
  }).join('') + (S.relics.length > 3
    ? `<span class="relic-pill" title="${S.relics.slice(3).map((id) => RELIC_BY_ID[id].name).join(', ')}">+${S.relics.length - 3} relics</span>` : '');
  const incoming = C.enemies.filter((e) => !e.dead)
    .reduce((sum, e) => sum + intentText(S, e).total, 0);
  const banner = targeting
    ? `${selectedDef.name} → click the TARGET enemy (Esc cancels)`
    : C.phaseBanner && C.kind === 'boss'
      ? C.phaseBanner
      : `Turn ${C.turn} · ${C.kind === 'boss' ? 'Vesskar, the Storm Registrar' : C.kind === 'elite' ? 'Elite ambush — win a relic' : `Sky-road ambush · Floor ${S.floor + 1}`} · incoming ${incoming} · keys 1–${Math.max(1, n)} play, E ends turn`;
  const chainPips = [0, 1, 2].map((i) =>
    `<i class="${C.chain > i ? 'on' : ''}"></i>`).join('');

  return `<main class="screen">${sceneSvg()}
    ${routeStrip(S)}
    <div class="combat-layout">
      <section class="hero ${heroHit ? 'hit' : ''}" aria-label="Wren, courier, ${S.hp} of ${S.maxHp} HP">
        <div class="hero-art">${craneSvg('hero-crane')}<div class="shadow"></div>
          ${heroFloater ? `<div class="floater hero-floater">${heroFloater.text}</div>` : ''}</div>
        <h3>Wren, Courier</h3>
        <div class="hpbar hero-hp"><i style="width:${(S.hp / S.maxHp) * 100}%"></i>
          <span>${icon('heart', 'ic ic-sm')} ${S.hp} / ${S.maxHp}</span></div>
        <div class="status-row"><span class="chip stance-chip stance-${C.stance || 'none'}" title="${stance.desc}">${stance.short}</span>${statusChips(S)}</div>
        ${relicPills ? `<div class="hero-relics">${relicPills}</div>` : ''}
      </section>
      <section class="arena ${C.enemies.length === 1 ? 'solo' : ''}">${enemies}</section>
    </div>
    <div class="stage-banner">${banner}</div>
    <div class="hand-zone">
      <div class="left-console">
        <div class="chain-meter" title="Chain: your 3rd+ card each turn deals +2 damage and gains +2 Block">
          <span>CHAIN</span><div class="pips">${chainPips}</div>
          <b>${C.chain >= 3 ? `x${C.chain} ACTIVE +2` : C.chain === 2 ? 'next card +2!' : '3rd card +2'}</b>
        </div>
        <div class="energy-orb" aria-label="Energy ${C.energy} of ${C.maxEnergy + C.powers.sun}">
          <div><div class="num">${icon('sun', 'ic ic-energy')}${C.energy}</div>
          <div class="lbl">ENERGY / ${C.maxEnergy + C.powers.sun}</div></div>
        </div>
      </div>
      <div class="pile draw"><span class="n">${icon('deck')} ${C.drawPile.length}</span>Draw pile</div>
      <div class="hand">${hand || '<p class="empty-hand">Your hand is empty — end the turn.</p>'}</div>
      <div class="pile discard"><span class="n">${icon('trash')} ${C.discard.length}</span>Discard</div>
      <div class="pile exhaust"><span class="n">${icon('fire')} ${C.exhaustPile.length}</span>Exhaust</div>
      <button class="big-btn end-turn" data-action="end-turn">End Turn ${icon('up', 'ic ic-flip')}</button>
    </div>
  </main>`;
}

function laneX(node) { return node.x ?? 50; }
function floorY(node) { return node.y ?? 50; }

function mapScreen(S) {
  const reachable = new Set(reachableNodes(S).map((n) => n.id));
  const visited = new Set(S.visited);
  let roads = '';
  for (const row of S.map) for (const node of row) {
    for (const nextId of node.next) {
      const target = nodeById(S, nextId);
      const x1 = laneX(node) * 10, y1 = floorY(node) * 10;
      const x2 = laneX(target) * 10, y2 = floorY(target) * 10;
      const travelled = visited.has(node.id) && visited.has(nextId);
      const open = S.nodeId === node.id && reachable.has(nextId);
      const style = travelled
        ? 'stroke:#d64533;stroke-width:7;opacity:.95'
        : open
          ? 'stroke:#e9b44c;stroke-width:6;stroke-dasharray:14 9;opacity:1'
          : 'stroke:#f6ecd7;stroke-width:3.4;stroke-dasharray:2 11;stroke-linecap:round;opacity:.55';
      roads += `<path d="M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 - 26} ${x2},${y2}" fill="none" style="${style}"/>`;
    }
  }
  let nodes = '';
  for (const row of S.map) for (const node of row) {
    const room = ROOM_TYPES[node.type];
    const isReachable = reachable.has(node.id);
    const cls = ['map-node', node.type,
      visited.has(node.id) ? 'visited' : '',
      S.nodeId === node.id ? 'current' : '',
      isReachable ? 'reachable' : 'locked'].join(' ');
    nodes += `<button class="${cls}" style="left:${laneX(node)}%;top:${floorY(node)}%"
        ${isReachable ? `data-action="node" data-id="${node.id}"` : 'disabled'}
        title="${room.label} — ${room.hint}" aria-label="Floor ${node.floor + 1}: ${room.label}. ${room.hint}">${icon(room.art)}</button>`;
    if (isReachable || node.type === 'boss' || node.type === 'elite') {
      nodes += `<div class="node-label ${isReachable ? 'open' : ''}" style="left:${laneX(node)}%;top:calc(${floorY(node)}% + ${node.type === 'boss' ? 40 : 24}px)">${isReachable ? '▶ ' : ''}${room.label}</div>`;
    }
  }
  const floorLabels = S.map.map((row, f) =>
    `<div class="floor-label" style="top:${row[0].y}%">${f === FLOORS - 1 ? 'BOSS' : `F${f + 1}`}</div>`).join('');
  const counts = {};
  for (const c of S.deck) counts[CARD_BY_ID[c.id].type] = (counts[CARD_BY_ID[c.id].type] || 0) + 1;
  const legend = Object.entries(ROOM_TYPES).map(([, r]) =>
    `<div><span class="legend-ic">${icon(r.art)}</span><b>${r.label}</b><span>${r.hint}</span></div>`).join('');
  return `<main class="screen">${sceneSvg()}
    <div class="map-layout">
      <section class="map-board" aria-label="Sky map of rooms">
        <svg class="roads" viewBox="0 0 1000 1000" preserveAspectRatio="none">${roads}</svg>
        <div class="map-head">
          <div><h2>The Sky-Road Map</h2>
          <div class="sub">Choose a glowing roost. Every road climbs to the Registrar.</div></div>
          <div class="floor-pill">Floor ${Math.max(1, S.floor + 1)} / ${FLOORS}</div>
        </div>
        ${floorLabels}${nodes}
      </section>
      <aside class="panel side-panel">
        <h3>${icon('envelope')} The Sealed Letter</h3>
        <p>Deliver it to the <b>Dawn Roost</b> atop floor ${FLOORS}. Battles earn gold and new cards;
        elites guard relics; hearths heal or upgrade. Death ends the run — the deck is the route.</p>
        <div class="legend">${legend}</div>
        <div class="kv"><span>${icon('heart', 'ic ic-sm')} Health</span><b>${S.hp} / ${S.maxHp}</b></div>
        <div class="kv"><span>${icon('coin', 'ic ic-sm')} Gold</span><b>${S.gold}</b></div>
        <div class="kv"><span>${icon('deck', 'ic ic-sm')} Deck</span><b>${S.deck.length} cards (${counts.attack || 0} atk · ${counts.skill || 0} skill · ${counts.power || 0} power)</b></div>
        <div class="kv"><span>${icon('compass', 'ic ic-sm')} Relics</span><b>${S.relics.length ? S.relics.map((id) => RELIC_BY_ID[id].name).join(', ') : 'none yet'}</b></div>
        <div class="kv"><span>${icon('flask', 'ic ic-sm')} Potions</span><b>${S.potions.length ? S.potions.map((id) => POTION_BY_ID[id].name).join(', ') : 'none'}</b></div>
        <div class="kv"><span>${icon('skull', 'ic ic-sm')} Foes delivered</span><b>${S.stats.kills}</b></div>
      </aside>
    </div>
  </main>`;
}

function rewardScreen(S) {
  const R = S.reward;
  const banners = [`<span class="stat gold">${icon('coin')} +${R.gold} gold</span>`];
  if (R.potion) banners.push(`<span class="stat">${icon(POTION_BY_ID[R.potion].art)} ${POTION_BY_ID[R.potion].name}</span>`);
  if (R.relic) banners.push(`<span class="stat relic-banner">${icon(RELIC_BY_ID[R.relic].art)} Relic: ${RELIC_BY_ID[R.relic].name} — ${RELIC_BY_ID[R.relic].desc}</span>`);
  return `<main class="screen">${sceneSvg()}
    <div class="center-stage">
      <h2>${R.elite ? 'Elite Delivered!' : 'Route Cleared!'}</h2>
      <div class="reward-banner">${banners.join('')}</div>
      <p class="tagline">Draft 1 of 3 into your deck (${S.deck.length} cards) — or skip, stay lean, and pocket 15 gold.</p>
      <div class="card-row">${R.cards.map((entry, i) => cardHtml(entry, { action: 'reward', idx: i, cls: 'big', key: i + 1 })).join('')}</div>
      <button class="ghost-btn skip-btn" data-action="reward-skip">Skip — keep the deck lean, +15 gold</button>
    </div>
  </main>`;
}

function shopScreen(S) {
  const shop = S.shop;
  const cards = shop.cards.map((item, i) => `
    <div class="${item.sold ? 'sold' : ''}">
      ${cardHtml(item.entry, { action: 'shop-card', idx: i })}
      <div class="price-tag ${S.gold < item.price ? 'cant' : ''}">${icon('coin', 'ic ic-sm')} ${item.price}</div>
    </div>`).join('');
  const relic = shop.relic ? `
    <div class="panel choice-card ${shop.relic.sold ? 'sold' : ''}">
      <div class="choice-ic">${icon(RELIC_BY_ID[shop.relic.id].art, 'ic ic-xl')}</div>
      <h3>${RELIC_BY_ID[shop.relic.id].name}</h3>
      <p>${RELIC_BY_ID[shop.relic.id].desc}</p>
      <button class="big-btn" data-action="shop-relic" ${S.gold < shop.relic.price ? 'disabled' : ''}>${icon('coin', 'ic ic-sm')} ${shop.relic.price}</button>
    </div>` : '';
  const potions = shop.potions.map((item, i) => `
    <div class="panel choice-card ${item.sold ? 'sold' : ''}">
      <div class="choice-ic">${icon(POTION_BY_ID[item.id].art, 'ic ic-xl')}</div>
      <h3>${POTION_BY_ID[item.id].name}</h3>
      <p>${POTION_BY_ID[item.id].desc}</p>
      <button class="big-btn" data-action="shop-potion" data-idx="${i}"
        ${S.gold < item.price || S.potions.length >= 3 ? 'disabled' : ''}>${icon('coin', 'ic ic-sm')} ${item.price}</button>
    </div>`).join('');
  return `<main class="screen">${sceneSvg()}
    <div class="center-stage shop-stage">
      <h2>The Sky Market</h2>
      <div class="reward-banner"><span class="stat gold">${icon('coin')} ${S.gold} gold</span>
        <span class="stat">${icon('deck')} Deck · ${S.deck.length} cards</span>
        <span class="stat">${icon('flask')} Potions · ${S.potions.length}/3</span></div>
      <div class="shop-grid">${cards}</div>
      <div class="choice-row">${relic}${potions}
        <div class="panel choice-card ${shop.removed ? 'sold' : ''}">
          <div class="choice-ic">${icon('trash', 'ic ic-xl')}</div><h3>Retire a Card</h3>
          <p>Remove one card from your deck, forever. Lean decks win routes.</p>
          <button class="big-btn" data-action="shop-remove" ${S.gold < shop.removePrice ? 'disabled' : ''}>${icon('coin', 'ic ic-sm')} ${shop.removePrice}</button>
        </div>
      </div>
      <button class="big-btn" data-action="leave">Fly On ${icon('feather', 'ic ic-sm')}</button>
    </div>
  </main>`;
}

function restScreen(S) {
  const healAmt = Math.floor(S.maxHp * 0.3);
  return `<main class="screen">${sceneSvg()}
    <div class="center-stage">
      <h2>${icon('fire', 'ic ic-xl')} Hearth Roost</h2>
      <p class="tagline">A warm chimney, a kettle, one quiet hour above the storm.</p>
      <div class="choice-row">
        <div class="panel choice-card"><div class="choice-ic">${icon('tea', 'ic ic-xl')}</div><h3>Rest</h3>
          <p>Heal ${healAmt} HP (30% of max). Currently ${S.hp} / ${S.maxHp}.</p>
          <button class="big-btn" data-action="rest-heal">Heal +${healAmt}</button></div>
        <div class="panel choice-card"><div class="choice-ic">${icon('hammer', 'ic ic-xl')}</div><h3>Refold a Card</h3>
          <p>Upgrade one card in your deck — stronger numbers, sometimes cheaper.</p>
          <button class="big-btn" data-action="rest-upgrade">Upgrade a Card</button></div>
        <div class="panel choice-card"><div class="choice-ic">${icon('fire', 'ic ic-xl')}</div><h3>Burn a Letter</h3>
          <p>Remove one card forever. Lean decks draw their best cards more often.</p>
          <button class="big-btn" data-action="rest-remove">Remove a Card</button></div>
      </div>
      <p class="tagline">One choice only — heal, upgrade, or thin the deck. The storm does not wait.</p>
    </div>
  </main>`;
}

function eventScreen(S) {
  const E = S.event;
  const body = E.done
    ? `<p class="event-result">${E.result}</p>
       <div style="margin-top:22px"><button class="big-btn" data-action="leave">Fly On ${icon('feather', 'ic ic-sm')}</button></div>`
    : `<div class="event-choices">${E.choices.map((c, i) => `
        <button class="event-choice" data-action="event" data-idx="${i}">
          <span><b>${i + 1}.</b> ${c.label}</span><small>${c.hint}</small>
        </button>`).join('')}</div>`;
  return `<main class="screen">${sceneSvg()}
    <div class="center-stage">
      <div class="panel event-card">
        <div class="choice-ic">${icon(E.art || 'envelope', 'ic ic-xl')}</div>
        <h3>${E.title}</h3>
        <p>${E.text}</p>
        ${body}
      </div>
    </div>
  </main>`;
}

function treasureScreen(S) {
  const R = S.reward;
  return `<main class="screen">${sceneSvg()}
    <div class="center-stage">
      <h2>A Lost Parcel!</h2>
      <div class="treasure-art">${icon('gift', 'ic ic-huge')}</div>
      <div class="reward-banner">
        <span class="stat gold">${icon('coin')} +${R.gold} gold</span>
        ${R.potion ? `<span class="stat">${icon(POTION_BY_ID[R.potion].art)} ${POTION_BY_ID[R.potion].name}</span>` : ''}
      </div>
      <p class="tagline">Addressed to nobody. Claimed by the only courier left.</p>
      <button class="big-btn" data-action="leave">Fly On ${icon('feather', 'ic ic-sm')}</button>
    </div>
  </main>`;
}

function endScreen(S) {
  const win = S.outcome === 'win';
  const stats = [
    ['Score', score(S)], ['Foes delivered', S.stats.kills],
    ['Cards played', S.stats.cardsPlayed], ['Damage dealt', S.stats.damageDealt],
    ['Gold earned', S.stats.goldEarned], ['Deck size', S.deck.length],
    ['Relics', S.relics.length], ['Floor reached', `${Math.min(FLOORS, S.floor + 1)} / ${FLOORS}`],
  ].map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join('');
  return `<main class="screen">${sceneSvg()}
    <div class="center-stage">
      ${craneSvg('title-crane')}
      <h2>${win ? '<em>Delivered!</em> The Dawn Roost' : 'The Letter Falls…'}</h2>
      <p class="tagline end-tag">${win
        ? 'The seal breaks like sunrise. Vesskar’s stamp fades, the sky-roads reopen, and every grounded crane looks up.'
        : 'Somewhere below the clouds, a sealed letter settles into the reeds. The Post will send another crane. It always does.'}</p>
      <div class="end-stats">${stats}</div>
      <div class="end-btns">
        <button class="big-btn" data-action="again">Fly a New Run</button>
        <button class="ghost-btn" data-action="deck">View Final Deck (${S.deck.length})</button>
      </div>
      <p class="tagline">seed: ${S.seed}</p>
    </div>
  </main>`;
}

function deckModal(S, ui) {
  const sorted = S.deck.map((entry, i) => ({ entry, i }))
    .sort((a, b) => {
      const da = cardDef(a.entry), db = cardDef(b.entry);
      return da.cost - db.cost || da.name.localeCompare(db.name);
    });
  const picking = ui.pickMode;
  const title = picking === 'remove' || picking === 'rest-remove' ? 'Choose a card to retire'
    : picking === 'upgrade' ? 'Choose a card to upgrade'
    : `Your Deck — ${S.deck.length} cards`;
  const sub = picking === 'rest-remove' ? 'Burning it at the hearth is free — and permanent. This uses your rest.'
    : picking === 'remove' ? `Removing costs ${S.shop?.removePrice ?? 75} gold and is permanent.`
    : picking === 'upgrade' ? 'Upgraded cards gain stronger numbers (shown with a +).'
    : 'Every letter you have folded into the route so far. Costs are Energy.';
  const cards = sorted.map(({ entry, i }) => {
    const disabled = picking === 'upgrade' && entry.up;
    return `<div class="${disabled ? 'sold' : ''}">${cardHtml(entry, {
      cls: 'mini', action: picking ? 'deck-pick' : null, idx: i,
    })}</div>`;
  }).join('');
  return `<div class="modal-backdrop" data-action="close-modal">
    <div class="panel modal" role="dialog" aria-label="${title}">
      <div class="close-row"><h3>${icon('deck')} ${title}</h3>
        <button class="icon-btn dark" data-action="close-modal">✕ Close (Esc)</button></div>
      <p class="sub">${sub}</p>
      <div class="deck-grid">${cards}</div>
    </div>
  </div>`;
}

function helpModal() {
  return `<div class="modal-backdrop" data-action="close-modal">
    <div class="panel modal help-modal" role="dialog" aria-label="How to play">
      <div class="close-row"><h3>${icon('envelope')} How to Play</h3>
        <button class="icon-btn dark" data-action="close-modal">✕ Close (Esc)</button></div>
      <p class="sub">You are Wren, last courier of the Paper Crane Post. Carry the sealed letter up
      ${FLOORS} floors of branching sky-roads to the Dawn Roost, past Vesskar, the Storm Registrar.
      A run takes about 15 minutes. Death is permanent; the seed is not.</p>
      <div class="help-grid">
        <div><b>The map.</b> Pick a glowing roost each floor. Battles draft new cards, elites drop relics, hearths heal or upgrade (never both), markets sell power and retire cards. Floor ${FLOORS} is the boss.</div>
        <div><b>Energy &amp; Chain.</b> 3 Energy and 5 cards a turn. Your 3rd+ card each turn is Chained: +2 damage, +2 Block — sequence cheap cards first.</div>
        <div><b>Intents.</b> The pill above each enemy is exactly what it will do after your turn: sword = attack, shield = block, arrow = buff, spiral = curse, droplet = ink. Block the big hits, race the buffs.</div>
        <div><b>Status.</b> Block absorbs damage then expires. Ink ticks every enemy turn. Weak cuts attack damage 25%. Exposed takes +50% damage. Might adds damage to every hit.</div>
        <div><b>Deck-building.</b> A lean deck draws its best cards more often. Skipping rewards and retiring starters is often stronger than adding.</div>
        <div><b>Stances &amp; Retain.</b> Open Wing (Gale: attacks +2) and Deep Ink (Inkwell: Ink ticks +2 and Exposes) replace each other. Retain cards stay in hand at end of turn — hold the big stamp for the right moment. Exhaust cards are one-shot power.</div>
        <div><b>Intents to fear.</b> SUMMON calls a clerk, SEAL makes a card in your next hand cost +1, CHARGE is a huge stamp landing next turn. Vesskar has three phases: at 66% the seal cracks and he summons; at 33% he winds up RETURN TO SENDER.</div>
        <div><b>Potions</b> are free actions — click one in the top bar during combat. You can carry 3.</div>
        <div><b>Keys.</b> <kbd>1</kbd>–<kbd>9</kbd> play/select a card, click an enemy to target, <kbd>E</kbd> end turn, <kbd>D</kbd> deck, <kbd>H</kbd> help, <kbd>M</kbd> mute, <kbd>Esc</kbd> cancel/close.</div>
        <div><b>Seeds.</b> The seed fixes the map, drafts and enemies. Add <kbd>?seed=your-words</kbd> to race the same sky.</div>
      </div>
    </div>
  </div>`;
}

export function renderApp(S, ui) {
  const screens = {
    map: mapScreen, combat: combatScreen, reward: rewardScreen, shop: shopScreen,
    rest: restScreen, event: eventScreen, treasure: treasureScreen, end: endScreen,
  };
  let html = topbar(S, ui) + (screens[S.screen] ? screens[S.screen](S, ui) : mapScreen(S));
  if (ui.modal === 'deck') html += deckModal(S, ui);
  if (ui.modal === 'help') html += helpModal();
  return html;
}
