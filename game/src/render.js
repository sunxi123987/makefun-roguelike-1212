// Paper Crane Post — rendering. Pure functions from state to HTML; main.js
// owns the single delegated click/keyboard handler and re-renders after
// every engine call. Cards, enemies and map nodes are real DOM elements
// with data-action hooks, so the game is playable by mouse, keyboard and
// assistive tech alike.

import { cardDef, CARD_BY_ID, RELIC_BY_ID, POTION_BY_ID, ROOM_TYPES } from './data.js';
import { intentText, reachableNodes, nodeById, score, FLOORS } from './engine.js';

// A folded-paper crane, drawn as flat origami facets.
export function craneSvg(cls = '') {
  return `<svg class="${cls}" viewBox="0 0 320 220" role="img" aria-label="A paper crane carrying a sealed letter">
    <polygon points="160,118 40,58 118,132" fill="#f6ecd7"/>
    <polygon points="160,118 118,132 150,178" fill="#e3d0a8"/>
    <polygon points="160,118 286,34 196,128" fill="#fffaf0"/>
    <polygon points="160,118 196,128 178,182" fill="#d9c08d"/>
    <polygon points="150,178 178,182 164,206" fill="#c9ab72"/>
    <polygon points="196,128 252,86 286,34 232,118" fill="#efe0c2"/>
    <polygon points="232,118 286,34 262,128" fill="#e8d5ae"/>
    <circle cx="272" cy="52" r="5" fill="#1d2440"/>
    <polygon points="286,34 312,44 284,54" fill="#d64533"/>
    <g transform="rotate(-8 150 150)">
      <rect x="118" y="132" width="66" height="42" rx="4" fill="#fffdf4" stroke="#b98d4f" stroke-width="2"/>
      <polyline points="118,134 151,158 184,134" fill="none" stroke="#b98d4f" stroke-width="2"/>
      <circle cx="151" cy="160" r="9" fill="#d64533"/>
      <text x="151" y="165" text-anchor="middle" font-size="11" fill="#fff" font-family="Georgia">封</text>
    </g>
  </svg>`;
}

// Painted backdrop: ink ridges, a low sun, drifting cloud bands.
function sceneSvg() {
  return `<div class="scene" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <circle cx="1290" cy="128" r="86" fill="#e9b44c" opacity="0.85"/>
    <circle cx="1290" cy="128" r="128" fill="#e9b44c" opacity="0.18"/>
    ${[90, 210, 340, 520, 700].map((y, i) => `
      <g fill="#f6ecd7" opacity="${0.1 + i * 0.02}">
        <ellipse cx="${180 + i * 290}" cy="${y}" rx="${190 + i * 26}" ry="17"/>
        <ellipse cx="${320 + i * 290}" cy="${y + 14}" rx="${130 + i * 18}" ry="12"/>
      </g>`).join('')}
    <path d="M0,640 L220,470 L420,590 L640,430 L880,600 L1100,460 L1330,590 L1600,450 L1600,900 L0,900 Z" fill="#1b2148" opacity="0.82"/>
    <path d="M0,760 L260,600 L520,720 L800,570 L1080,730 L1340,600 L1600,720 L1600,900 L0,900 Z" fill="#141936" opacity="0.92"/>
    ${Array.from({ length: 46 }, (_, i) => {
      const x = (i * 173) % 1600; const y = (i * 97) % 420;
      return `<circle cx="${x}" cy="${y}" r="${1.4 + (i % 3)}" fill="#ffe9bd" opacity="${0.35 + (i % 4) * 0.14}"/>`;
    }).join('')}
  </svg></div>`;
}

export function cardHtml(entry, opts = {}) {
  const def = cardDef(entry);
  const classes = ['card', `rarity-${def.rarity}`, `type-${def.type}`,
    opts.cls || '', opts.unplayable ? 'unplayable' : '', opts.selected ? 'selected' : ''].join(' ');
  const attrs = opts.action ? `data-action="${opts.action}" data-idx="${opts.idx}"` : '';
  return `<button class="${classes}" ${attrs} style="--rot:${opts.rot || 0}deg;--lift:${opts.lift || 0}px"
      aria-label="${def.name}, cost ${def.cost}. ${def.desc}">
    <span class="cost">${def.cost}</span>
    ${opts.key ? `<span class="key-hint">${opts.key}</span>` : ''}
    <h4>${def.name}</h4>
    <div class="art">${def.icon}</div>
    <div class="type-ribbon">${def.type}</div>
    <p class="desc">${def.desc}</p>
    <div class="rarity-line">${def.rarity}${def.up ? ' · upgraded' : ''}</div>
  </button>`;
}

function topbar(S, ui) {
  const relics = S.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${r.name} — ${r.desc}">${r.icon}</span>`;
  }).join('');
  const potions = S.potions.map((id, i) => {
    const p = POTION_BY_ID[id];
    const usable = S.screen === 'combat';
    return `<button class="potion" data-action="potion" data-idx="${i}" ${usable ? '' : 'disabled'}
      title="${p.name} — ${p.desc}${usable ? ' (click to use)' : ''}">${p.icon}</button>`;
  }).join('');
  return `<header class="topbar">
    <div class="brand"><span class="seal">封</span>Paper Crane Post</div>
    <span class="stat hp">❤️ ${S.hp}<span class="sub">/ ${S.maxHp} HP</span></span>
    <span class="stat gold">🪙 ${S.gold}</span>
    <span class="stat">🗺️ Floor ${Math.max(1, S.floor + 1)}<span class="sub">/ ${FLOORS}</span></span>
    <button class="icon-btn deck-btn" data-action="deck">📚 Deck · ${S.deck.length} cards</button>
    <div class="relic-row" aria-label="Relics">${relics}</div>
    <div class="potion-row" aria-label="Potions">${potions}</div>
    <div class="spacer"></div>
    <span class="stat"><span class="sub">seed</span> ${S.seed}</span>
    <button class="icon-btn" data-action="help" title="How to play (H)">? Help</button>
    <button class="icon-btn" data-action="mute" title="Mute (M)">${ui.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

function statusChips(S) {
  const C = S.combat;
  const chips = [];
  if (C.block > 0) chips.push(`<span class="chip block-chip">🛡️ ${C.block} Block</span>`);
  if (C.might) chips.push(`<span class="chip buff">💪 ${C.might} Might</span>`);
  if (C.powers.plating) chips.push(`<span class="chip buff">🦢 ${C.powers.plating} Plating</span>`);
  if (C.powers.thorns) chips.push(`<span class="chip buff">🌹 ${C.powers.thorns} Thorns</span>`);
  if (C.powers.regen) chips.push(`<span class="chip buff">🌙 +${C.powers.regen} HP/turn</span>`);
  if (C.powers.wind) chips.push(`<span class="chip buff">🌅 +${C.powers.wind} draw</span>`);
  if (C.powers.sun) chips.push(`<span class="chip buff">☀️ +${C.powers.sun} Energy</span>`);
  if (C.weak) chips.push(`<span class="chip debuff">🌀 ${C.weak} Weak</span>`);
  if (C.exposed) chips.push(`<span class="chip debuff">🎯 ${C.exposed} Exposed</span>`);
  return chips.join('') || '<span class="chip">No status effects</span>';
}

function enemyChips(e) {
  const chips = [];
  if (e.block > 0) chips.push(`<span class="chip block-chip">🛡️ ${e.block}</span>`);
  if (e.ink) chips.push(`<span class="chip ink-chip">🖋️ ${e.ink} Ink</span>`);
  if (e.weak) chips.push(`<span class="chip debuff">🌀 ${e.weak} Weak</span>`);
  if (e.exposed) chips.push(`<span class="chip debuff">🎯 ${e.exposed} Exposed</span>`);
  if (e.might) chips.push(`<span class="chip buff">💪 +${e.might} Might</span>`);
  return chips.length ? `<div class="status-row">${chips.join('')}</div>` : '';
}

function combatScreen(S, ui) {
  const C = S.combat;
  const selectedDef = C.selected >= 0 ? cardDef(C.hand[C.selected]) : null;
  const targeting = !!selectedDef;
  const enemies = C.enemies.map((e, i) => {
    const intent = intentText(S, e);
    const floater = e.floaters.length ? e.floaters[e.floaters.length - 1] : null;
    const hit = Date.now() - e.flash < 420;
    return `<div class="enemy ${e.boss ? 'boss' : ''} ${e.dead ? 'dead' : ''} ${hit ? 'hit' : ''}
        ${targeting && !e.dead ? 'targetable' : ''}"
        ${targeting && !e.dead ? `data-action="enemy" data-idx="${i}" role="button" tabindex="0"` : ''}
        aria-label="${e.name}, ${e.hp} of ${e.maxHp} HP, intends ${intent.label}">
      ${e.dead ? '<div class="intent"><small>delivered</small> ✉️</div>'
        : `<div class="intent" title="Enemy intent: what it will do after your turn"><small>intent</small> ${intent.icon} ${intent.label}</div>`}
      <div class="body">${e.icon}</div>
      ${floater ? `<div class="floater">${floater.text}</div>` : ''}
      <h4>${e.name}</h4>
      <div class="hpbar"><i style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></i><span>❤️ ${e.hp} / ${e.maxHp}</span></div>
      ${enemyChips(e)}
    </div>`;
  }).join('');

  const n = C.hand.length;
  const hand = C.hand.map((entry, i) => {
    const def = cardDef(entry);
    const mid = (n - 1) / 2;
    return cardHtml(entry, {
      action: 'card', idx: i, key: i + 1,
      rot: (i - mid) * 4.2, lift: Math.abs(i - mid) * 9,
      unplayable: def.cost > C.energy, selected: C.selected === i,
    });
  }).join('');

  const banner = targeting
    ? `🎯 ${selectedDef.name} — click an enemy to deliver it (Esc to cancel)`
    : `Turn ${C.turn} · Play cards with mouse or keys 1–${Math.max(1, n)} · E ends turn`;

  return `<main class="screen">${sceneSvg()}
    <div class="combat-layout">
      <section class="panel player-card">
        ${craneSvg('avatar')}
        <h3>Wren, Courier</h3>
        <div class="role">last crane of the Paper Crane Post</div>
        <div class="hpbar"><i style="width:${(S.hp / S.maxHp) * 100}%"></i><span>❤️ ${S.hp} / ${S.maxHp}</span></div>
        <div class="status-row">${statusChips(S)}</div>
        <div class="kv"><span>Deck</span><b>${S.deck.length} cards</b></div>
        <div class="kv"><span>Relics</span><b>${S.relics.length}</b></div>
        <div class="kv"><span>Gold</span><b>🪙 ${S.gold}</b></div>
      </section>
      <section class="arena">
        <div class="arena-title">${C.kind === 'boss' ? '👹 The Registrar’s Roof' : C.kind === 'elite' ? '💀 Elite Ambush' : `⚔️ Sky-Road Ambush · Floor ${S.floor + 1}`}</div>
        ${enemies}
      </section>
      <aside class="panel log-panel">
        <h3>📜 Flight Log</h3>
        <ul>${S.log.slice(-7).map((l) => `<li>${l}</li>`).join('')}</ul>
      </aside>
    </div>
    <div class="hand-zone">
      <div class="turn-banner">${banner}</div>
      <div class="energy-orb" aria-label="Energy ${C.energy} of ${C.maxEnergy + C.powers.sun}">
        <div><div class="num">☀️${C.energy}</div><div class="lbl">ENERGY / ${C.maxEnergy + C.powers.sun}</div></div>
      </div>
      <div class="pile draw"><span class="n">📚 ${C.drawPile.length}</span>Draw pile</div>
      <div class="hand">${hand || '<p style="padding-bottom:90px;font-family:var(--serif);font-size:19px">Your hand is empty — end the turn.</p>'}</div>
      <div class="pile discard"><span class="n">🗑️ ${C.discard.length}</span>Discard</div>
      <button class="big-btn end-turn" data-action="end-turn">End Turn ⏭️</button>
    </div>
  </main>`;
}

function laneX(node) { return node.x ?? 50; } // percent, jittered at gen time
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
      const open = (S.nodeId === node.id || (S.floor < 0 && node.floor === 0)) && reachable.has(nextId)
        || (S.floor < 0 && node.floor === 0);
      const style = travelled
        ? 'stroke:#d64533;stroke-width:7;opacity:.95'
        : open && S.nodeId === node.id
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
        title="${room.label} — ${room.hint}" aria-label="Floor ${node.floor + 1}: ${room.label}. ${room.hint}">${room.icon}</button>`;
    if (isReachable || node.type === 'boss' || node.type === 'elite') {
      nodes += `<div class="node-label" style="left:${laneX(node)}%;top:calc(${floorY(node)}% + ${node.type === 'boss' ? 44 : 28}px)">${room.label}</div>`;
    }
  }
  const counts = {};
  for (const c of S.deck) counts[CARD_BY_ID[c.id].type] = (counts[CARD_BY_ID[c.id].type] || 0) + 1;
  const legend = Object.entries(ROOM_TYPES).map(([, r]) =>
    `<div><span>${r.icon}</span><b>${r.label}</b><span>${r.hint}</span></div>`).join('');
  return `<main class="screen">${sceneSvg()}
    <div class="map-layout">
      <section class="map-board" aria-label="Sky map of rooms">
        <svg class="roads" viewBox="0 0 1000 1000" preserveAspectRatio="none">${roads}</svg>
        <div class="map-head">
          <div><h2>🗺️ The Sky-Road Map</h2>
          <div class="sub">Choose a glowing roost. Every road climbs to the Registrar — pick the route your deck can survive.</div></div>
          <div class="floor-pill">Floor ${Math.max(1, S.floor + 1)} / ${FLOORS}</div>
        </div>
        ${nodes}
      </section>
      <aside class="panel side-panel">
        <h3>✉️ The Sealed Letter</h3>
        <p>Deliver it to the <b>Dawn Roost</b> atop floor ${FLOORS}. Battles earn gold and new cards;
        elites guard relics; hearths heal or upgrade. Death ends the run — the deck is the route.</p>
        <div class="legend">${legend}</div>
        <div class="kv"><span>❤️ Health</span><b>${S.hp} / ${S.maxHp}</b></div>
        <div class="kv"><span>🪙 Gold</span><b>${S.gold}</b></div>
        <div class="kv"><span>📚 Deck</span><b>${S.deck.length} cards (${counts.attack || 0}⚔️ ${counts.skill || 0}🛡️ ${counts.power || 0}✨)</b></div>
        <div class="kv"><span>🧭 Relics</span><b>${S.relics.length}</b></div>
        <div class="kv"><span>💀 Foes delivered</span><b>${S.stats.kills}</b></div>
      </aside>
    </div>
  </main>`;
}

function rewardScreen(S) {
  const R = S.reward;
  const banners = [`<span class="stat gold">🪙 +${R.gold} gold</span>`];
  if (R.potion) banners.push(`<span class="stat">${POTION_BY_ID[R.potion].icon} ${POTION_BY_ID[R.potion].name}</span>`);
  if (R.relic) banners.push(`<span class="stat">${RELIC_BY_ID[R.relic].icon} Relic: ${RELIC_BY_ID[R.relic].name}</span>`);
  return `<main class="screen">${sceneSvg()}
    <div class="center-stage">
      <h2>${R.elite ? '💀 Elite Delivered!' : '✉️ Route Cleared!'}</h2>
      <div class="reward-banner">${banners.join('')}</div>
      <p class="tagline">Choose one letter to fold into your deck (${S.deck.length} cards) — or travel light.</p>
      <div class="card-row">${R.cards.map((entry, i) => cardHtml(entry, { action: 'reward', idx: i, cls: 'big', key: i + 1 })).join('')}</div>
      <button class="ghost-btn" data-action="reward-skip">Skip — keep the deck lean</button>
    </div>
  </main>`;
}

function shopScreen(S) {
  const shop = S.shop;
  const cards = shop.cards.map((item, i) => `
    <div class="${item.sold ? 'sold' : ''}">
      ${cardHtml(item.entry, { action: 'shop-card', idx: i })}
      <div class="price-tag ${S.gold < item.price ? 'cant' : ''}">🪙 ${item.price}</div>
    </div>`).join('');
  const relic = shop.relic ? `
    <div class="panel choice-card ${shop.relic.sold ? 'sold' : ''}" style="width:230px;padding:18px">
      <div class="icon">${RELIC_BY_ID[shop.relic.id].icon}</div>
      <h3>${RELIC_BY_ID[shop.relic.id].name}</h3>
      <p>${RELIC_BY_ID[shop.relic.id].desc}</p>
      <button class="big-btn" data-action="shop-relic" ${S.gold < shop.relic.price ? 'disabled' : ''}>🪙 ${shop.relic.price}</button>
    </div>` : '';
  const potions = shop.potions.map((item, i) => `
    <div class="panel choice-card ${item.sold ? 'sold' : ''}" style="width:200px;padding:16px">
      <div class="icon">${POTION_BY_ID[item.id].icon}</div>
      <h3 style="font-size:19px">${POTION_BY_ID[item.id].name}</h3>
      <p>${POTION_BY_ID[item.id].desc}</p>
      <button class="big-btn" data-action="shop-potion" data-idx="${i}"
        ${S.gold < item.price || S.potions.length >= 3 ? 'disabled' : ''}>🪙 ${item.price}</button>
    </div>`).join('');
  return `<main class="screen">${sceneSvg()}
    <div class="center-stage" style="justify-content:flex-start;padding-top:26px">
      <h2>🛒 The Sky Market</h2>
      <div class="reward-banner"><span class="stat gold">🪙 ${S.gold} gold</span>
        <span class="stat">📚 Deck · ${S.deck.length} cards</span>
        <span class="stat">🧪 Potions · ${S.potions.length}/3</span></div>
      <div class="shop-grid">${cards}</div>
      <div class="choice-row">${relic}${potions}
        <div class="panel choice-card ${shop.removed ? 'sold' : ''}" style="width:230px;padding:18px">
          <div class="icon">🗑️</div><h3>Retire a Card</h3>
          <p>Remove one card from your deck, forever. Lean decks win routes.</p>
          <button class="big-btn" data-action="shop-remove" ${S.gold < shop.removePrice ? 'disabled' : ''}>🪙 ${shop.removePrice}</button>
        </div>
      </div>
      <button class="big-btn" data-action="leave">Fly On 🕊️</button>
    </div>
  </main>`;
}

function restScreen(S) {
  const healAmt = Math.floor(S.maxHp * 0.3);
  return `<main class="screen">${sceneSvg()}
    <div class="center-stage">
      <h2>🔥 Hearth Roost</h2>
      <p class="tagline">A warm chimney, a kettle, one quiet hour above the storm.</p>
      <div class="choice-row">
        <div class="panel choice-card"><div class="icon">🍵</div><h3>Rest</h3>
          <p>Heal ${healAmt} HP (30% of max). Currently ${S.hp} / ${S.maxHp}.</p>
          <button class="big-btn" data-action="rest-heal">Heal +${healAmt}</button></div>
        <div class="panel choice-card"><div class="icon">🔨</div><h3>Refold a Card</h3>
          <p>Upgrade one card in your deck — stronger numbers, sometimes cheaper.</p>
          <button class="big-btn" data-action="rest-upgrade">Upgrade a Card</button></div>
      </div>
    </div>
  </main>`;
}

function eventScreen(S) {
  const E = S.event;
  const body = E.done
    ? `<p style="font-size:19px;font-weight:700;color:var(--ink)">${E.result}</p>
       <div style="margin-top:22px"><button class="big-btn" data-action="leave">Fly On 🕊️</button></div>`
    : `<div class="event-choices">${E.choices.map((c, i) => `
        <button class="event-choice" data-action="event" data-idx="${i}">
          <span><b>${i + 1}.</b> ${c.label}</span><small>${c.hint}</small>
        </button>`).join('')}</div>`;
  return `<main class="screen">${sceneSvg()}
    <div class="center-stage">
      <div class="panel event-card">
        <div class="icon">${E.icon}</div>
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
      <h2>🎁 A Lost Parcel!</h2>
      <div style="font-size:110px">📦</div>
      <div class="reward-banner">
        <span class="stat gold">🪙 +${R.gold} gold</span>
        ${R.potion ? `<span class="stat">${POTION_BY_ID[R.potion].icon} ${POTION_BY_ID[R.potion].name}</span>` : ''}
      </div>
      <p class="tagline">Addressed to nobody. Claimed by the only courier left.</p>
      <button class="big-btn" data-action="leave">Fly On 🕊️</button>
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
      <h2>${win ? '🌅 <em>Delivered!</em> The Dawn Roost' : '🌧️ The Letter Falls…'}</h2>
      <p class="tagline" style="max-width:720px;text-align:center">${win
        ? 'The seal breaks like sunrise. Vesskar’s stamp fades, the sky-roads reopen, and every grounded crane looks up.'
        : 'Somewhere below the clouds, a sealed letter settles into the reeds. The Post will send another crane. It always does.'}</p>
      <div class="end-stats" style="width:min(880px,92vw)">${stats}</div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center">
        <button class="big-btn" data-action="again">🕊️ Fly a New Run</button>
        <button class="ghost-btn" data-action="deck">📚 View Final Deck (${S.deck.length})</button>
      </div>
      <p class="tagline">seed: ${S.seed}</p>
    </div>
  </main>`;
}

function titleScreen(ui) {
  return `<main class="screen title-screen">${sceneSvg()}
    ${craneSvg('title-crane')}
    <h1 class="title">Paper Crane <em>Post</em></h1>
    <p class="tagline">Fold letters into cards. Chart the sky. Outfly the Storm Court.</p>
    <div class="panel title-card">
      <p>You are <b>Wren</b>, last courier of the Paper Crane Post, carrying one sealed letter
      to the Dawn Roost. Climb a <b>branching map of ${FLOORS} floors</b> — battles, elites, markets,
      hearths and strange letters — building your deck card by card. Read every enemy's
      <b>intent</b>, spend your <b>☀️ Energy</b> wisely, and deliver the letter past
      <b>Vesskar, the Storm Registrar</b>.</p>
      <div class="how-row">
        <span class="how-chip">🗺️ Branching map</span>
        <span class="how-chip">📚 36 cards to draft</span>
        <span class="how-chip">⚔️ Enemy intents</span>
        <span class="how-chip">☀️ Energy &amp; combos</span>
        <span class="how-chip">🧭 Relics &amp; potions</span>
        <span class="how-chip">👹 Boss finale</span>
      </div>
      <div class="seed-row">
        <label for="seed-input" style="font-weight:800">Seed</label>
        <input id="seed-input" value="${ui.seed}" maxlength="40" aria-label="Run seed">
        <button class="big-btn" data-action="new-run">🕊️ Begin the Delivery</button>
        <button class="ghost-btn" data-action="help" style="color:var(--ink);border-color:rgba(120,90,40,.6)">How to play</button>
      </div>
      <p style="margin-top:12px;font-size:13.5px">Mouse or keyboard · plays offline · same seed = same sky</p>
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
  const title = picking === 'remove' ? '🗑️ Choose a card to retire'
    : picking === 'upgrade' ? '🔨 Choose a card to upgrade'
    : `📚 Your Deck — ${S.deck.length} cards`;
  const sub = picking === 'remove' ? `Removing costs ${S.shop?.removePrice ?? 75} gold and is permanent.`
    : picking === 'upgrade' ? 'Upgraded cards gain stronger numbers (shown with a +).'
    : 'Every letter you have folded into the route so far. Costs are ☀️ Energy.';
  const cards = sorted.map(({ entry, i }) => {
    const disabled = picking === 'upgrade' && entry.up;
    return `<div class="${disabled ? 'sold' : ''}">${cardHtml(entry, {
      cls: 'mini', action: picking ? 'deck-pick' : null, idx: i,
    })}</div>`;
  }).join('');
  return `<div class="modal-backdrop" data-action="close-modal">
    <div class="panel modal" role="dialog" aria-label="${title}">
      <div class="close-row"><h3>${title}</h3>
        <button class="icon-btn" data-action="close-modal" style="color:var(--ink);border-color:rgba(120,90,40,.6)">✕ Close (Esc)</button></div>
      <p class="sub">${sub}</p>
      <div class="deck-grid">${cards}</div>
    </div>
  </div>`;
}

function helpModal() {
  return `<div class="modal-backdrop" data-action="close-modal">
    <div class="panel modal" role="dialog" aria-label="How to play" style="max-width:920px">
      <div class="close-row"><h3>✉️ How to Play</h3>
        <button class="icon-btn" data-action="close-modal" style="color:var(--ink);border-color:rgba(120,90,40,.6)">✕ Close (Esc)</button></div>
      <p class="sub">A complete run takes about 15 minutes. Death is permanent; the seed is not.</p>
      <div class="help-grid">
        <div><b>🗺️ The map.</b> Pick a glowing roost each floor. Battles draft new cards, elites drop relics, hearths heal or upgrade, markets sell power. Floor ${FLOORS} is the boss.</div>
        <div><b>☀️ Energy.</b> You start each turn with 3 Energy and draw 5 cards. Unspent Energy is lost — fold boldly.</div>
        <div><b>⚔️ Intents.</b> The pill above each enemy is exactly what it will do after your turn. Block the big hits, race the buffs.</div>
        <div><b>🛡️ Block</b> absorbs damage, then expires at the start of your next turn. <b>🖋️ Ink</b> ticks damage every enemy turn. <b>🌀 Weak</b> cuts attack damage 25%. <b>🎯 Exposed</b> takes +50% damage. <b>💪 Might</b> adds damage to every hit.</div>
        <div><b>📚 Deck-building.</b> A lean deck draws its best cards more often. Skipping rewards and retiring starters is often stronger than adding.</div>
        <div><b>🧪 Potions</b> are free actions — click one in the top bar during combat. You can carry 3.</div>
        <div><b>⌨️ Keys.</b> <kbd>1</kbd>–<kbd>9</kbd> play/select a card, click an enemy to target, <kbd>E</kbd> end turn, <kbd>D</kbd> deck, <kbd>H</kbd> help, <kbd>M</kbd> mute, <kbd>Esc</kbd> cancel/close.</div>
        <div><b>🌱 Seeds.</b> The seed fixes the map, drafts and enemies. Share a seed to race the same sky.</div>
      </div>
    </div>
  </div>`;
}

export function renderApp(S, ui) {
  if (!S) return titleScreen(ui) + (ui.modal === 'help' ? helpModal() : '');
  const screens = {
    map: mapScreen, combat: combatScreen, reward: rewardScreen, shop: shopScreen,
    rest: restScreen, event: eventScreen, treasure: treasureScreen, end: endScreen,
  };
  let html = topbar(S, ui) + (screens[S.screen] ? screens[S.screen](S, ui) : mapScreen(S));
  if (ui.modal === 'deck') html += deckModal(S, ui);
  if (ui.modal === 'help') html += helpModal();
  return html;
}
