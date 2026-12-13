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
  S.relics = ['brass-compass', 'iron-feather', 'gilded-ribbon', 'chain-knot'];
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
    id, name: def.name, hp, maxHp: def.hp[1],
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
      gold: 46, potion: 'blast-seal', relic: 'storm-bell', elite: true,
      cards: [
        { id: 'paper-tempest', up: false },
        { id: 'thousand-cranes', up: false },
        { id: 'last-post', up: false },
      ],
    };
    if (!S.relics.includes('storm-bell')) S.relics.push('storm-bell');
    return S;
  }
  if (name === 'boss') {
    const S = richRun(seed, 11);
    S.deck.push(
      { id: 'thousand-cranes', up: false }, { id: 'dawn-seal', up: true },
      { id: 'heart-of-paper', up: false }, { id: 'return-to-sender', up: false },
    );
    S.relics.push('moon-ink', 'storm-bell');
    S.hp = 47;
    S.floor = 12;
    S.nodeId = 'boss';
    S.visited.push('boss');
    startCombat(S, 'boss');
    // Phase III, as the engine stages it: seal cracked at 66% (clerk
    // summoned), RETURN TO SENDER charging at 33%.
    const boss = setEnemy(S, 0, 'boss-storm', 41, 0, { ink: 5, exposed: 2, might: 5, block: 16 });
    boss.maxHp = 138;
    boss.phase = 3;
    boss.floaters.push({ text: '-18', at: Date.now() });
    boss.flash = Date.now();
    const clerk = { ...boss, uid: 'ink-blot-clerk', id: 'ink-blot', name: 'Ink Blot',
      hp: 18, maxHp: 26, moveIdx: 0, boss: false, phase: undefined,
      ink: 0, exposed: 0, might: 0, block: 0, floaters: [], summoned: true };
    S.combat.enemies.push(clerk);
    const C = S.combat;
    C.turn = 8;
    C.chain = 2;
    C.energy = 4;
    C.block = 12;
    C.might = 3;
    C.stance = 'inkwell';
    C.phaseBanner = 'Phase III — RETURN TO SENDER: a 26-damage stamp lands next turn. Kill him or block!';
    C.powers = { thorns: 3, regen: 0, wind: 1, sun: 1, plating: 3 };
    setHand(S, ['postponed-stamp', 'storm-calligraphy', 'blot-the-page', 'feather-step', 'crane-dart']);
    C.hand[0].retained = true;
    C.selected = 4;
    C.aimIdx = 0;
    C.drawPile = C.drawPile.slice(0, 9);
    C.discard = S.deck.slice(0, 6).map((c) => ({ ...c }));
    C.exhaustPile = [{ id: 'tail-wind', up: false }, { id: 'warm-tea', up: false }];
    S.log = [
      'Phase II — The Seal Cracks! Vesskar summons a clerk and seals your hand.',
      'Storm Calligraphy lands: 18 damage, 4 Ink, 2 Exposed.',
      'Phase III — RETURN TO SENDER: a 26-damage stamp is charging.',
      'Your Held Stamp is ready. Blot the Page can cash in 5 Ink for 15.',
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
  C.chain = 2;
  C.energy = 3;
  C.block = 8;
  C.might = 1;
  C.stance = 'gale';
  C.powers.plating = 3;
  setHand(S, ['storm-calligraphy', 'chain-letter', 'seal-breaker', 'held-letter', 'crane-dart']);
  C.hand[3].retained = true;
  C.selected = 2; // Seal Breaker lifted, aimed at the Exposed Owl
  C.aimIdx = 0;
  C.drawPile = C.drawPile.slice(0, 8);
  C.discard = S.deck.slice(0, 5).map((c) => ({ ...c }));
  C.exhaustPile = [{ id: 'tail-wind', up: false }];
  S.log = [
    'Ambush on floor 7: Censor Owl, Storm Kite, Ink Blot.',
    'You play Ink Splash. The Owl is dripping 4 Ink.',
    'Double Fold hits the Storm Kite for 14.',
    'Intents up: 11, 6×2 and 7 incoming. Spend 3 Energy well.',
  ];
  log(S, 'Your hand is fanned. The letter hums.');
  return S;
}
