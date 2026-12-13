// Paper Crane Post — entry point: input, screen flow, petals, sound.
//
// All rules live in engine.js and all painting in render.js; this file
// only routes clicks and keys into the engine and re-renders. A card that
// needs a target is first "lifted" (selected), then delivered by clicking
// an enemy — the same two-step a hand of paper cards asks for.

import { renderApp } from './render.js';
import { cardDef } from './data.js';
import { randomSeed } from './rng.js';
import { stageShot } from './shots.js';
import { sfx, setMuted } from './audio.js';
import {
  newRun, enterNode, nodeById, playCard, endTurn, usePotion,
  takeRewardCard, buyShopCard, buyShopRelic, buyShopPotion,
  removeCardAt, restHeal, restUpgrade, restRemove, chooseEvent, costOf,
} from './engine.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);

const ui = { modal: null, pickMode: null, muted: false, seed: params.get('seed') || randomSeed() };

// First screen is the fight itself: a fresh run drops straight into the
// floor-1 ambush (hand, energy, intents, route rail all live), and the
// branching map opens after the first reward. No title page in the way.
function startRun(seed) {
  const run = newRun(seed);
  enterNode(run, run.map[0][1] || run.map[0][0]);
  return run;
}
let S = startRun(ui.seed);

if (params.get('shot')) {
  S = stageShot(params.get('shot'), ui.seed);
  ui.muted = true;
  setMuted(true);
}

function render() {
  app.innerHTML = renderApp(S, ui);
  if (S?.log?.length) status.textContent = S.log[S.log.length - 1];
}

function afterAction(sound) {
  if (sound) sound();
  if (S?.screen === 'end') (S.outcome === 'win' ? sfx.win : sfx.lose)();
  if (S?.screen === 'reward') sfx.gold();
  render();
}

function cardNeedsTarget(entry) {
  const def = cardDef(entry);
  if (def.type === 'power' || def.fx.aoe) return false;
  return !!(def.fx.dmg || def.fx.ink || def.fx.inkBurst || def.fx.weak || def.fx.exposed);
}

function tryPlayCard(idx) {
  const C = S.combat;
  if (!C || C.over || !C.hand[idx]) return;
  const def = cardDef(C.hand[idx]);
  if (costOf(S, C.hand[idx]) > C.energy) { sfx.hurt(); return; }
  const alive = C.enemies.filter((e) => !e.dead);
  if (cardNeedsTarget(C.hand[idx]) && alive.length > 1 && C.selected !== idx) {
    C.selected = idx;
    C.aimIdx = alive.length ? C.enemies.indexOf(alive[0]) : -1;
    sfx.click();
    render();
    return;
  }
  const targetIdx = C.enemies.findIndex((e) => !e.dead);
  if (playCard(S, idx, Math.max(0, targetIdx))) afterAction(def.fx.dmg ? sfx.hit : sfx.card);
}

const actions = {
  again: () => { ui.seed = randomSeed(); S = startRun(ui.seed); ui.modal = null; afterAction(sfx.card); },
  node: (el) => {
    const node = nodeById(S, el.dataset.id);
    if (node) { enterNode(S, node); afterAction(sfx.card); }
  },
  card: (el) => tryPlayCard(Number(el.dataset.idx)),
  enemy: (el) => {
    const C = S.combat;
    if (C.selected >= 0 && playCard(S, C.selected, Number(el.dataset.idx))) afterAction(sfx.hit);
  },
  'end-turn': () => { endTurn(S); afterAction(sfx.turn); },
  potion: (el) => { if (usePotion(S, Number(el.dataset.idx))) afterAction(sfx.gold); },
  reward: (el) => { takeRewardCard(S, Number(el.dataset.idx)); afterAction(sfx.card); },
  'reward-skip': () => { takeRewardCard(S, -1); afterAction(sfx.click); },
  'shop-card': (el) => { if (buyShopCard(S, Number(el.dataset.idx))) afterAction(sfx.gold); },
  'shop-relic': () => { if (buyShopRelic(S)) afterAction(sfx.gold); },
  'shop-potion': (el) => { if (buyShopPotion(S, Number(el.dataset.idx))) afterAction(sfx.gold); },
  'shop-remove': () => { ui.modal = 'deck'; ui.pickMode = 'remove'; render(); },
  'rest-heal': () => { restHeal(S); afterAction(sfx.gold); },
  'rest-upgrade': () => { ui.modal = 'deck'; ui.pickMode = 'upgrade'; render(); },
  'rest-remove': () => { ui.modal = 'deck'; ui.pickMode = 'rest-remove'; render(); },
  event: (el) => { chooseEvent(S, Number(el.dataset.idx)); afterAction(sfx.card); },
  leave: () => {
    S.screen = 'map';
    S.reward = null; S.shop = null; S.event = null; S.combat = null;
    afterAction(sfx.click);
  },
  deck: () => { ui.modal = 'deck'; ui.pickMode = null; render(); },
  'deck-pick': (el) => {
    const idx = Number(el.dataset.idx);
    if (ui.pickMode === 'remove') removeCardAt(S, idx);
    if (ui.pickMode === 'rest-remove') restRemove(S, idx);
    if (ui.pickMode === 'upgrade') restUpgrade(S, idx);
    ui.modal = null; ui.pickMode = null;
    afterAction(sfx.gold);
  },
  help: () => { ui.modal = 'help'; render(); },
  'close-modal': (el, event) => {
    if (el.classList.contains('modal-backdrop') && event.target !== el) return;
    ui.modal = null; ui.pickMode = null; render();
  },
  mute: () => { ui.muted = !ui.muted; setMuted(ui.muted); render(); },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el, event);
});

document.addEventListener('keydown', (event) => {
  if (event.target.tagName === 'INPUT') return;
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (ui.modal) { ui.modal = null; ui.pickMode = null; render(); }
    else if (S?.combat && S.combat.selected >= 0) { S.combat.selected = -1; render(); }
    return;
  }
  if (key === 'm') { actions.mute(); return; }
  if (key === 'h') { ui.modal = ui.modal === 'help' ? null : 'help'; render(); return; }
  if (key === 'd' && !ui.modal) { actions.deck(); return; }
  if (ui.modal) return;
  if (S.screen === 'combat') {
    if (/^[1-9]$/.test(key)) tryPlayCard(Number(key) - 1);
    else if (key === 'e' || key === 'enter') actions['end-turn']();
  } else if (S.screen === 'reward' && /^[1-3]$/.test(key)) {
    takeRewardCard(S, Number(key) - 1); afterAction(sfx.card);
  } else if (S.screen === 'event' && !S.event.done && /^[1-3]$/.test(key)) {
    chooseEvent(S, Number(key) - 1); afterAction(sfx.card);
  }
});

// Drifting paper petals over every screen — canvas, no assets.
function petals() {
  const canvas = document.getElementById('petals');
  const ctx = canvas.getContext('2d');
  let w, h;
  const resize = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
  resize();
  addEventListener('resize', resize);
  const flakes = Array.from({ length: 26 }, () => ({
    x: Math.random(), y: Math.random(), s: 3 + Math.random() * 6,
    v: 0.00016 + Math.random() * 0.0004, sway: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI, hue: Math.random(),
  }));
  (function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.v; f.sway += 0.008; f.rot += 0.01;
      if (f.y > 1.03) { f.y = -0.03; f.x = Math.random(); }
      const x = (f.x + Math.sin(f.sway) * 0.012) * w;
      const y = f.y * h;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(f.rot);
      ctx.fillStyle = f.hue > 0.72 ? 'rgba(233,180,76,.75)' : 'rgba(246,236,215,.7)';
      ctx.beginPath();
      ctx.ellipse(0, 0, f.s, f.s * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(frame);
  })(0);
}

render();
petals();

// Small handle for automated play-testing (not used by the game itself).
window.__pcp = { get state() { return S; }, actions };
