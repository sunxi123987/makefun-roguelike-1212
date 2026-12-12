// Screenshot scenes (?shot=combat|map|reward|boss&seed=…).
//
// Each scene is staged by playing the game's own engine into a rich
// mid-run moment — a drafted deck, claimed relics, a half-climbed map —
// then handing the state to the normal renderer. Nothing here draws
// anything itself; the screenshots are real renders of the real game.

import { newRun, startCombat, reachableNodes, log } from './engine.js';
import { ENEMY_BY_ID } from './data.js';

function richRun(seed, floor) {
  const S = newRun(seed);
  // A deck that tells a story: starters thinned, ink and multi-hit drafted.
  S.deck = [
    'paper-cut', 'paper-cut', 'paper-cut', 'fold-guard', 'fold-guard', 'fold-guard',
    'crane-dart', 'ink-splash', 'double-fold', 'gust-wing', 'feather-step',
    'ink-storm', 'triple-post', 'storm-calligraphy', 'origami-armor',
    'sealed-order', 'tailwind-formation',
  ].map((id, i) => ({ id, up: i === 13 || i === 8 }));
  S.relics = ['brass-compass', 'iron-feather', 'gilded-ribbon'];
  S.potions = ['blast-seal', 'mending-tea', 'swift-ink'];
  S.gold = 187;
  S.hp = 62;
  S.maxHp = 80;
  S.stats.kills = 11;
  // Walk a plausible route up the map so visited roads ink in vermillion.
  let node = S.map[0][1] || S.map[0][0];
  for (let f = 0; f <= floor; f++) {
    S.visited.push(node.id);
    S.nodeId = node.id;
    S.floor = node.floor;
    const next = reachableNodes(S);
    if (next.length) node = next[Math.min(1, next.length - 1)];
  }
  return S;
}

function setEnemy(S, idx, id, hp, moveIdx, statuses = {}) {
  const def = ENEMY_BY_ID[id];
  const e = S.combat.enemies[idx];
  Object.assign(e, {
    id, name: def.name, icon: def.icon, hp, maxHp: def.hp[1],
    moveIdx, block: 0, ink: 0, weak: 0, exposed: 0, might: 0,
    elite: !!def.elite, boss: !!def.boss, dead: false, floaters: [],
  }, statuses);
  return e;
}

function setHand(S, ids) {
  S.combat.hand = ids.map((id) => ({ id, up: id === 'storm-calligraphy' }));
}

export function stageShot(name, seed) {
  if (name === 'map') {
    const S = richRun(seed, 5);
    S.screen = 'map';
    return S;
  }
  if (name === 'reward') {
    const S = richRun(seed, 7);
    S.screen = 'reward';
    S.gold = 243;
    S.reward = {
      gold: 46, potion: 'blast-seal', relic: 'moon-ink', elite: true,
      cards: [
        { id: 'thousand-cranes', up: false },
        { id: 'dawn-seal', up: false },
        { id: 'final-delivery', up: false },
      ],
    };
    if (!S.relics.includes('moon-ink')) S.relics.push('moon-ink');
    return S;
  }
  if (name === 'boss') {
    const S = richRun(seed, 11);
    S.deck.push(
      { id: 'thousand-cranes', up: false }, { id: 'dawn-seal', up: true },
      { id: 'heart-of-paper', up: false }, { id: 'return-to-sender', up: false },
    );
    S.relics.push('moon-ink', 'wide-satchel');
    S.hp = 47;
    S.floor = 12;
    S.nodeId = 'boss';
    S.visited.push('boss');
    startCombat(S, 'boss');
    const boss = setEnemy(S, 0, 'boss-storm', 96, 4, { ink: 5, exposed: 2, might: 3 });
    boss.maxHp = 138;
    boss.floaters.push({ text: '-18', at: Date.now() });
    boss.flash = Date.now();
    const C = S.combat;
    C.turn = 6;
    C.energy = 4;
    C.block = 12;
    C.might = 3;
    C.powers = { thorns: 3, regen: 0, wind: 1, sun: 1, plating: 3 };
    setHand(S, ['thousand-cranes', 'storm-calligraphy', 'return-to-sender', 'triple-post', 'feather-step', 'crane-dart']);
    C.drawPile = C.drawPile.slice(0, 9);
    C.discard = S.deck.slice(0, 6).map((c) => ({ ...c }));
    S.log = [
      'Vesskar, the Storm Registrar, stamps the sky: RETURN TO SENDER.',
      'Storm Calligraphy lands: 18 damage, 4 Ink, 2 Exposed.',
      'Ink ticks for 6. The Registrar’s seal is cracking.',
      'Intent: a 23-damage stamp is coming. Block, or finish it.',
    ];
    return S;
  }
  // Default: the cover — a mid-run battle with everything on show.
  const S = richRun(seed, 6);
  startCombat(S, 'battle');
  while (S.combat.enemies.length < 3) {
    S.combat.enemies.push({ ...S.combat.enemies[0], uid: `extra-${S.combat.enemies.length}` });
  }
  S.combat.enemies = S.combat.enemies.slice(0, 3);
  setEnemy(S, 0, 'censor-owl', 27, 1, { ink: 4, exposed: 2 });
  const kite = setEnemy(S, 1, 'storm-kite', 19, 2, { might: 2, weak: 1 });
  kite.floaters.push({ text: '-14', at: Date.now() });
  kite.flash = Date.now();
  setEnemy(S, 2, 'ink-blot', 24, 0, { block: 6 });
  const C = S.combat;
  C.turn = 3;
  C.energy = 3;
  C.block = 8;
  C.might = 1;
  C.powers.plating = 3;
  setHand(S, ['storm-calligraphy', 'double-fold', 'ink-storm', 'feather-step', 'sealed-order', 'crane-dart']);
  C.drawPile = C.drawPile.slice(0, 8);
  C.discard = S.deck.slice(0, 4).map((c) => ({ ...c }));
  S.log = [
    'Ambush on floor 7: Censor Owl, Storm Kite, Ink Blot.',
    'You play Ink Splash. The Owl is dripping 4 Ink.',
    'Double Fold hits the Storm Kite for 14.',
    'Intents up: 11, 6×2 and 7 incoming. Spend 3 Energy well.',
  ];
  log(S, 'Your hand is fanned. The letter hums.');
  return S;
}
