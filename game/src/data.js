// Paper Crane Post — all content tables.
//
// You are Wren, last courier of the Paper Crane Post. The Storm Court has
// grounded every other crane and sealed the sky-roads; one sealed letter
// must reach the Dawn Roost before the ink dries. Letters you carry become
// cards you fold: every card below is a piece of mail — a cut, a guard, a
// gust, a confession — and the deck you build is the route you survived.
//
// Card fields: cost (Fold Energy), type, rarity, desc, fx (effects),
// up (the upgraded "+" version: overrides merged over the base card).
// fx keys: dmg, hits, aoe, block, draw, energy, ink (poison), weak,
// exposed (takes +50% damage), might (player strength), heal, gold,
// chainDraw (draw if this is the 3rd+ card this turn — the Chain combo),
// exposedBonus (extra damage vs Exposed targets),
// self (lose HP), exhaust, power {thorns, regen, wind, sun, plating}.

export const CARDS = [
  // ---- starter mail ------------------------------------------------------
  { id: 'paper-cut', name: 'Paper Cut', cost: 1, type: 'attack', rarity: 'starter', desc: 'Deal 6 damage.', fx: { dmg: 6 },
    up: { desc: 'Deal 9 damage.', fx: { dmg: 9 } } },
  { id: 'fold-guard', name: 'Fold Guard', cost: 1, type: 'skill', rarity: 'starter', desc: 'Gain 5 Block.', fx: { block: 5 },
    up: { desc: 'Gain 8 Block.', fx: { block: 8 } } },
  { id: 'crane-dart', name: 'Crane Dart', cost: 0, type: 'attack', rarity: 'starter', desc: 'Deal 4 damage. Draw 1 card.', fx: { dmg: 4, draw: 1 },
    up: { desc: 'Deal 6 damage. Draw 1 card.', fx: { dmg: 6, draw: 1 } } },

  // ---- common ------------------------------------------------------------
  { id: 'ink-splash', name: 'Ink Splash', cost: 1, type: 'attack', rarity: 'common', desc: 'Deal 4 damage. Apply 3 Ink.', fx: { dmg: 4, ink: 3 },
    up: { desc: 'Deal 6 damage. Apply 5 Ink.', fx: { dmg: 6, ink: 5 } } },
  { id: 'gust-wing', name: 'Gust Wing', cost: 1, type: 'attack', rarity: 'common', desc: 'Deal 7 damage. Apply 1 Weak.', fx: { dmg: 7, weak: 1 },
    up: { desc: 'Deal 10 damage. Apply 2 Weak.', fx: { dmg: 10, weak: 2 } } },
  { id: 'sealed-order', name: 'Sealed Order', cost: 1, type: 'skill', rarity: 'common', desc: 'Apply 2 Exposed. Draw 1 card.', fx: { exposed: 2, draw: 1 },
    up: { desc: 'Apply 3 Exposed. Draw 1 card.', fx: { exposed: 3, draw: 1 } } },
  { id: 'double-fold', name: 'Double Fold', cost: 1, type: 'attack', rarity: 'common', desc: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 },
    up: { desc: 'Deal 6 damage twice.', fx: { dmg: 6, hits: 2 } } },
  { id: 'tail-wind', name: 'Tail Wind', cost: 0, type: 'skill', rarity: 'common', desc: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: true },
    up: { desc: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: true } } },
  { id: 'paper-shield', name: 'Paper Shield', cost: 2, type: 'skill', rarity: 'common', desc: 'Gain 12 Block.', fx: { block: 12 },
    up: { desc: 'Gain 16 Block.', fx: { block: 16 } } },
  { id: 'quick-sort', name: 'Quick Sort', cost: 1, type: 'skill', rarity: 'common', desc: 'Draw 2 cards.', fx: { draw: 2 },
    up: { desc: 'Draw 3 cards.', fx: { draw: 3 } } },
  { id: 'stampede', name: 'Stampede', cost: 1, type: 'attack', rarity: 'common', desc: 'Deal 5 damage to ALL enemies.', fx: { dmg: 5, aoe: true },
    up: { desc: 'Deal 8 damage to ALL enemies.', fx: { dmg: 8, aoe: true } } },
  { id: 'warm-tea', name: 'Warm Tea', cost: 1, type: 'skill', rarity: 'common', desc: 'Heal 5 HP. Exhaust.', fx: { heal: 5, exhaust: true },
    up: { desc: 'Heal 8 HP. Exhaust.', fx: { heal: 8, exhaust: true } } },
  { id: 'heavy-parcel', name: 'Heavy Parcel', cost: 2, type: 'attack', rarity: 'common', desc: 'Deal 15 damage.', fx: { dmg: 15 },
    up: { desc: 'Deal 20 damage.', fx: { dmg: 20 } } },
  { id: 'feather-step', name: 'Feather Step', cost: 1, type: 'skill', rarity: 'common', desc: 'Gain 6 Block. Draw 1 card.', fx: { block: 6, draw: 1 },
    up: { desc: 'Gain 9 Block. Draw 1 card.', fx: { block: 9, draw: 1 } } },
  { id: 'red-string', name: 'Red String', cost: 1, type: 'skill', rarity: 'common', desc: 'Gain 2 Might. Exhaust.', fx: { might: 2, exhaust: true },
    up: { desc: 'Gain 3 Might. Exhaust.', fx: { might: 3, exhaust: true } } },

  // ---- uncommon ----------------------------------------------------------
  { id: 'ink-storm', name: 'Ink Storm', cost: 2, type: 'attack', rarity: 'uncommon', desc: 'Deal 6 damage to ALL. Apply 3 Ink to ALL.', fx: { dmg: 6, aoe: true, ink: 3 },
    up: { desc: 'Deal 9 damage to ALL. Apply 4 Ink to ALL.', fx: { dmg: 9, aoe: true, ink: 4 } } },
  { id: 'origami-armor', name: 'Origami Armor', cost: 2, type: 'power', rarity: 'uncommon', desc: 'Power: gain 3 Plating (Block every turn).', fx: { power: { plating: 3 } },
    up: { desc: 'Power: gain 5 Plating (Block every turn).', fx: { power: { plating: 5 } } } },
  { id: 'thorn-envelope', name: 'Thorn Envelope', cost: 1, type: 'power', rarity: 'uncommon', desc: 'Power: attackers take 3 Thorns damage.', fx: { power: { thorns: 3 } },
    up: { desc: 'Power: attackers take 5 Thorns damage.', fx: { power: { thorns: 5 } } } },
  { id: 'morning-route', name: 'Morning Route', cost: 1, type: 'power', rarity: 'uncommon', desc: 'Power: draw 1 extra card each turn.', fx: { power: { wind: 1 } },
    up: { cost: 0, desc: 'Power: draw 1 extra card each turn.', fx: { power: { wind: 1 } } } },
  { id: 'confession', name: 'Confession', cost: 1, type: 'skill', rarity: 'uncommon', desc: 'Lose 3 HP. Gain 2 Energy. Draw 2 cards.', fx: { self: 3, energy: 2, draw: 2 },
    up: { desc: 'Lose 2 HP. Gain 2 Energy. Draw 3 cards.', fx: { self: 2, energy: 2, draw: 3 } } },
  { id: 'sky-ledger', name: 'Sky Ledger', cost: 1, type: 'skill', rarity: 'uncommon', desc: 'Gain 4 Block per card in hand.', fx: { blockPerHand: 4 },
    up: { desc: 'Gain 6 Block per card in hand.', fx: { blockPerHand: 6 } } },
  { id: 'triple-post', name: 'Triple Post', cost: 2, type: 'attack', rarity: 'uncommon', desc: 'Deal 5 damage 3 times.', fx: { dmg: 5, hits: 3 },
    up: { desc: 'Deal 7 damage 3 times.', fx: { dmg: 7, hits: 3 } } },
  { id: 'glass-inkwell', name: 'Glass Inkwell', cost: 1, type: 'skill', rarity: 'uncommon', desc: 'Apply 6 Ink. Exhaust.', fx: { ink: 6, exhaust: true },
    up: { desc: 'Apply 9 Ink. Exhaust.', fx: { ink: 9, exhaust: true } } },
  { id: 'tailwind-formation', name: 'V Formation', cost: 2, type: 'skill', rarity: 'uncommon', desc: 'Gain 8 Block. Gain 1 Energy. Draw 1.', fx: { block: 8, energy: 1, draw: 1 },
    up: { desc: 'Gain 11 Block. Gain 1 Energy. Draw 2.', fx: { block: 11, energy: 1, draw: 2 } } },
  { id: 'bribe-the-wind', name: 'Bribe the Wind', cost: 0, type: 'skill', rarity: 'uncommon', desc: 'Gain 18 gold. Exhaust.', fx: { gold: 18, exhaust: true },
    up: { desc: 'Gain 30 gold. Exhaust.', fx: { gold: 30, exhaust: true } } },
  { id: 'second-signature', name: 'Second Signature', cost: 2, type: 'attack', rarity: 'uncommon', desc: 'Deal 10 damage. If it kills, gain 1 Energy and draw 2.', fx: { dmg: 10, onKill: { energy: 1, draw: 2 } },
    up: { desc: 'Deal 14 damage. If it kills, gain 1 Energy and draw 2.', fx: { dmg: 14, onKill: { energy: 1, draw: 2 } } } },
  { id: 'paper-moon', name: 'Paper Moon', cost: 1, type: 'power', rarity: 'uncommon', desc: 'Power: heal 2 HP at the start of each turn.', fx: { power: { regen: 2 } },
    up: { desc: 'Power: heal 3 HP at the start of each turn.', fx: { power: { regen: 3 } } } },

  { id: 'wax-seal-slam', name: 'Wax Seal Slam', cost: 1, type: 'attack', rarity: 'uncommon', desc: 'Deal 8 damage. Gain 6 Block.', fx: { dmg: 8, block: 6 },
    up: { desc: 'Deal 11 damage. Gain 9 Block.', fx: { dmg: 11, block: 9 } } },

  // ---- rare --------------------------------------------------------------
  { id: 'thousand-cranes', name: 'Thousand Cranes', cost: 3, type: 'attack', rarity: 'rare', desc: 'Deal 8 damage to ALL enemies twice.', fx: { dmg: 8, hits: 2, aoe: true },
    up: { desc: 'Deal 11 damage to ALL enemies twice.', fx: { dmg: 11, hits: 2, aoe: true } } },
  { id: 'dawn-seal', name: 'Dawn Seal', cost: 2, type: 'power', rarity: 'rare', desc: 'Power: gain 1 extra Energy every turn.', fx: { power: { sun: 1 } },
    up: { cost: 1, desc: 'Power: gain 1 extra Energy every turn.', fx: { power: { sun: 1 } } } },
  { id: 'unwritten-letter', name: 'The Unwritten Letter', cost: 2, type: 'skill', rarity: 'rare', desc: 'Draw 4 cards. Gain 1 Energy. Exhaust.', fx: { draw: 4, energy: 1, exhaust: true },
    up: { desc: 'Draw 5 cards. Gain 2 Energy. Exhaust.', fx: { draw: 5, energy: 2, exhaust: true } } },
  { id: 'final-delivery', name: 'Final Delivery', cost: 3, type: 'attack', rarity: 'rare', desc: 'Deal 32 damage. Exhaust.', fx: { dmg: 32, exhaust: true },
    up: { desc: 'Deal 42 damage. Exhaust.', fx: { dmg: 42, exhaust: true } } },
  { id: 'storm-calligraphy', name: 'Storm Calligraphy', cost: 2, type: 'attack', rarity: 'rare', desc: 'Deal 12 damage. Apply 4 Ink and 2 Exposed.', fx: { dmg: 12, ink: 4, exposed: 2 },
    up: { desc: 'Deal 16 damage. Apply 6 Ink and 3 Exposed.', fx: { dmg: 16, ink: 6, exposed: 3 } } },
  { id: 'heart-of-paper', name: 'Heart of Paper', cost: 2, type: 'power', rarity: 'rare', desc: 'Power: +2 Might and 2 Plating.', fx: { power: { plating: 2 }, might: 2 },
    up: { desc: 'Power: +3 Might and 3 Plating.', fx: { power: { plating: 3 }, might: 3 } } },
  { id: 'return-to-sender', name: 'Return to Sender', cost: 1, type: 'skill', rarity: 'rare', desc: 'Gain Block equal to the strongest enemy intent.', fx: { blockFromIntent: true },
    up: { desc: 'Gain Block equal to the strongest intent, +6.', fx: { blockFromIntent: true, block: 6 } } },
  { id: 'golden-postmark', name: 'Golden Postmark', cost: 1, type: 'attack', rarity: 'rare', desc: 'Deal 9 damage. Gain 12 gold.', fx: { dmg: 9, gold: 12 },
    up: { desc: 'Deal 13 damage. Gain 20 gold.', fx: { dmg: 13, gold: 20 } } },
  // ---- chain / synergy (the combo layer) ---------------------------------
  { id: 'chain-letter', name: 'Chain Letter', cost: 1, type: 'attack', rarity: 'common',
    desc: 'Deal 5 damage. Chain: if this is your 3rd+ card this turn, draw 2.',
    fx: { dmg: 5, chainDraw: 2 },
    up: { desc: 'Deal 7 damage. Chain: if this is your 3rd+ card this turn, draw 2.', fx: { dmg: 7, chainDraw: 2 } } },
  { id: 'seal-breaker', name: 'Seal Breaker', cost: 1, type: 'attack', rarity: 'uncommon',
    desc: 'Deal 7 damage. Deals +9 more to Exposed enemies.',
    fx: { dmg: 7, exposedBonus: 9 },
    up: { desc: 'Deal 9 damage. Deals +12 more to Exposed enemies.', fx: { dmg: 9, exposedBonus: 12 } } },
  { id: 'paper-wall', name: 'Paper Wall', cost: 1, type: 'skill', rarity: 'uncommon',
    desc: 'Gain 7 Block. Chain: if this is your 3rd+ card this turn, gain 7 more.',
    fx: { block: 7, chainBlock: 7 },
    up: { desc: 'Gain 10 Block. Chain: if this is your 3rd+ card this turn, gain 9 more.', fx: { block: 10, chainBlock: 9 } } },
  // ---- stances, Retain and ink payoffs (v3 depth layer) -------------------
  { id: 'open-wing', name: 'Open Wing', cost: 1, type: 'skill', rarity: 'uncommon',
    desc: 'Stance — Gale: your attacks deal +2 damage. (Stances replace each other.)',
    fx: { stance: 'gale' },
    up: { cost: 0, desc: 'Stance — Gale: your attacks deal +2 damage. Draw 1.', fx: { stance: 'gale', draw: 1 } } },
  { id: 'deep-ink-stance', name: 'Deep Ink', cost: 1, type: 'skill', rarity: 'uncommon',
    desc: 'Stance — Inkwell: Ink ticks +2 and applying Ink also Exposes.',
    fx: { stance: 'inkwell' },
    up: { cost: 0, desc: 'Stance — Inkwell: Ink ticks +2 and applying Ink also Exposes. Draw 1.', fx: { stance: 'inkwell', draw: 1 } } },
  { id: 'held-letter', name: 'Held Letter', cost: 1, type: 'skill', rarity: 'common',
    desc: 'Retain. Gain 9 Block.',
    fx: { block: 9, retain: true },
    up: { desc: 'Retain. Gain 13 Block.', fx: { block: 13, retain: true } } },
  { id: 'postponed-stamp', name: 'Postponed Stamp', cost: 2, type: 'attack', rarity: 'uncommon',
    desc: 'Retain. Deal 13 damage. +8 if held last turn.',
    fx: { dmg: 13, retain: true, retainedBonus: 8 },
    up: { desc: 'Retain. Deal 17 damage. If retained last turn, deal 10 more.', fx: { dmg: 17, retain: true, retainedBonus: 10 } } },
  { id: 'blot-the-page', name: 'Blot the Page', cost: 1, type: 'attack', rarity: 'uncommon',
    desc: 'Deal 3x the target Ink as damage, then remove it.',
    fx: { inkBurst: 3 },
    up: { desc: 'Deal 4x the target Ink as damage, then remove it.', fx: { inkBurst: 4 } } },
  { id: 'every-address', name: 'Every Address', cost: 1, type: 'attack', rarity: 'common',
    desc: 'Deal 5 damage. Chain: hit again for 5.',
    fx: { dmg: 5, chainRepeat: true },
    up: { desc: 'Deal 7 damage. Chain: hit again for 7.', fx: { dmg: 7, chainRepeat: true } } },
  { id: 'paper-tempest', name: 'Paper Tempest', cost: 2, type: 'attack', rarity: 'rare',
    desc: 'Deal 7 damage to ALL. Chain: apply 2 Exposed to ALL.',
    fx: { dmg: 7, aoe: true, chainExposed: 2 },
    up: { desc: 'Deal 10 damage to ALL. Chain: apply 3 Exposed to ALL.', fx: { dmg: 10, aoe: true, chainExposed: 3 } } },
  { id: 'last-post', name: 'The Last Post', cost: 0, type: 'skill', rarity: 'rare',
    desc: 'Retain. Exhaust. Gain 2 Energy. Draw 2.',
    fx: { energy: 2, draw: 2, retain: true, exhaust: true },
    up: { desc: 'Retain. Exhaust. Gain 2 Energy and draw 3.', fx: { energy: 2, draw: 3, retain: true, exhaust: true } } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'paper-cut', 'paper-cut', 'paper-cut', 'paper-cut', 'paper-cut',
  'fold-guard', 'fold-guard', 'fold-guard', 'fold-guard', 'crane-dart',
];

// Resolve a deck entry {id, up} into the effective card definition.
export function cardDef(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.up) return { ...base, up: false };
  const u = base.up || {};
  return { ...base, ...u, fx: u.fx || base.fx, up: true, name: `${base.name}+` };
}

// ---- enemies -------------------------------------------------------------
// moves cycle in order; intent shown is the next move. kind: attack (dmg x
// hits), block, buff (might), debuff (weak/exposed on the player), ink.
export const ENEMIES = [
  { id: 'ink-blot', name: 'Ink Blot', hp: [20, 26], tier: 1,
    moves: [{ kind: 'attack', dmg: 7 }, { kind: 'attack', dmg: 5, hits: 2 }, { kind: 'ink', value: 2 }] },
  { id: 'storm-kite', name: 'Storm Kite', hp: [22, 29], tier: 1,
    moves: [{ kind: 'attack', dmg: 8 }, { kind: 'buff', value: 2 }, { kind: 'attack', dmg: 6, hits: 2 }] },
  { id: 'wax-golem', name: 'Wax Golem', hp: [32, 40], tier: 1,
    moves: [{ kind: 'block', value: 10 }, { kind: 'attack', dmg: 10 }, { kind: 'attack', dmg: 8 }] },
  { id: 'post-bat', name: 'Post Bat', hp: [16, 22], tier: 1,
    moves: [{ kind: 'attack', dmg: 4, hits: 3 }, { kind: 'debuff', weak: 1 }, { kind: 'attack', dmg: 8 }] },
  { id: 'censor-owl', name: 'Censor Owl', hp: [28, 36], tier: 2,
    moves: [{ kind: 'seal', value: 1 }, { kind: 'attack', dmg: 11 }, { kind: 'attack', dmg: 7, hits: 2 }, { kind: 'buff', value: 2 }] },
  { id: 'ribbon-serpent', name: 'Ribbon Serpent', hp: [34, 43], tier: 2,
    moves: [{ kind: 'ink', value: 3 }, { kind: 'attack', dmg: 12 }, { kind: 'attack', dmg: 6, hits: 2 }] },
  { id: 'hail-imp', name: 'Hail Imp', hp: [25, 32], tier: 2,
    moves: [{ kind: 'attack', dmg: 5, hits: 3 }, { kind: 'block', value: 8 }, { kind: 'attack', dmg: 13 }] },
  { id: 'tornado-herald', name: 'Tornado Herald', hp: [40, 50], tier: 2,
    moves: [{ kind: 'summon', value: 1 }, { kind: 'attack', dmg: 12 }, { kind: 'debuff', exposed: 1 }, { kind: 'attack', dmg: 9, hits: 2 }] },
  { id: 'elite-postmaster', name: 'The Black Postmaster', hp: [66, 76], tier: 3, elite: true,
    moves: [{ kind: 'charge', dmg: 24 }, { kind: 'attack', dmg: 14 }, { kind: 'debuff', weak: 2, exposed: 1 }, { kind: 'attack', dmg: 7, hits: 3 }, { kind: 'buff', value: 3 }] },
  { id: 'elite-thunder', name: 'Thunder Abacus', hp: [60, 70], tier: 3, elite: true,
    moves: [{ kind: 'block', value: 16 }, { kind: 'seal', value: 1 }, { kind: 'attack', dmg: 15 }, { kind: 'attack', dmg: 6, hits: 3 }, { kind: 'ink', value: 4 }] },
  { id: 'boss-storm', name: 'Vesskar, the Storm Registrar', hp: [138, 138], tier: 4, boss: true,
    moves: [
      { kind: 'attack', dmg: 15 }, { kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 8, hits: 3 },
      { kind: 'buff', value: 3 }, { kind: 'attack', dmg: 20 }, { kind: 'block', value: 20 },
    ] },
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// ---- relics & potions ------------------------------------------------------
export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', art: 'compass', desc: 'Start each combat with 6 Block.' },
  { id: 'spare-stamp', name: 'Spare Stamp', art: 'stamp', desc: 'Gain 1 extra Energy on turn 1 of each combat.' },
  { id: 'cedar-box', name: 'Cedar Letterbox', art: 'box', desc: 'Heal 6 HP after every combat.' },
  { id: 'iron-feather', name: 'Iron Feather', art: 'feather', desc: 'Start each combat with 1 Might.' },
  { id: 'wide-satchel', name: 'Wide Satchel', art: 'satchel', desc: 'Draw 1 extra card on turn 1.' },
  { id: 'gilded-ribbon', name: 'Gilded Ribbon', art: 'ribbon', desc: 'Earn 40% more gold from combat.' },
  { id: 'moon-ink', name: 'Moon Ink', art: 'moon', desc: 'Your Ink deals +1 damage per tick.' },
  { id: 'paper-heart', name: 'Paper Heart', art: 'heart', desc: '+12 Max HP. Heal 12 now.' },
  { id: 'chain-knot', name: 'Chain Knot', art: 'ribbon', desc: 'Your 3rd card each turn also draws 1.' },
  { id: 'ash-tray', name: 'Ash Tray', art: 'fire', desc: 'Whenever a card Exhausts, gain 4 Block.' },
  { id: 'second-postmark', name: 'Second Postmark', art: 'stamp', desc: 'Retain cards cost 0 the turn after they are retained.' },
  { id: 'storm-bell', name: 'Storm Bell', art: 'blast', desc: 'Elites and the Boss start Exposed 2. You start those fights with 8 Block.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'swift-ink', name: 'Swift Ink', art: 'flask', desc: 'Gain 2 Energy.' },
  { id: 'mending-tea', name: 'Mending Tea', art: 'tea', desc: 'Heal 14 HP.' },
  { id: 'blast-seal', name: 'Blast Seal', art: 'blast', desc: 'Deal 16 damage to ALL enemies.' },
  { id: 'stone-fold', name: 'Stone Fold', art: 'stone', desc: 'Gain 14 Block.' },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// ---- map rooms -------------------------------------------------------------
export const ROOM_TYPES = {
  battle: { art: 'sword', label: 'Battle', hint: 'Gold + draft a card.' },
  elite: { art: 'skull', label: 'Elite', hint: 'Hard fight. Win a relic.' },
  shop: { art: 'shop', label: 'Sky Market', hint: 'Cards, relics, removal.' },
  rest: { art: 'fire', label: 'Hearth Roost', hint: 'Heal, upgrade, or remove.' },
  event: { art: 'question', label: 'Strange Letter', hint: 'Anything could happen.' },
  treasure: { art: 'gift', label: 'Lost Parcel', hint: 'Gold, maybe a potion.' },
  boss: { art: 'boss', label: 'The Storm Registrar', hint: 'End the run.' },
};

export const EVENTS = [
  { id: 'unsigned', title: 'The Unsigned Letter', art: 'envelope', text: 'An envelope with no name hums in your satchel. It is addressed, impossibly, to you — dated tomorrow.',
    choices: [
      { label: 'Open it now', hint: 'Lose 6 HP. Gain a rare card.', fx: { self: 6, rareCard: true } },
      { label: 'Sell it unopened', hint: 'Gain 55 gold.', fx: { gold: 55 } },
      { label: 'Burn it', hint: 'Heal 10 HP.', fx: { heal: 10 } },
    ] },
  { id: 'old-crane', title: 'The Retired Crane', art: 'feather', text: 'An old courier with one bent wing offers to teach you the fold that got her home in the great storm of ’09.',
    choices: [
      { label: 'Learn the fold', hint: 'Upgrade a random card.', fx: { upgradeRandom: true } },
      { label: 'Share your tea', hint: 'Heal 14 HP, gain a potion.', fx: { heal: 14, potion: true } },
      { label: 'Ask for her map', hint: 'Gain 35 gold.', fx: { gold: 35 } },
    ] },
  { id: 'ink-well', title: 'The Bottomless Inkwell', art: 'ink', text: 'A well of ink that reflects a sky you do not recognise. Your reflection is already flying the route ahead.',
    choices: [
      { label: 'Dip your quill', hint: 'Gain a relic. Lose 8 HP.', fx: { relic: true, self: 8 } },
      { label: 'Fill a vial', hint: 'Gain 2 potions.', fx: { potion: true, potion2: true } },
      { label: 'Walk away', hint: 'Nothing happens.', fx: {} },
    ] },
  { id: 'toll-bridge', title: 'The Toll of Feathers', art: 'feather', text: 'A rope bridge of red string. The toll-keeper will take gold, blood, or a letter you will never get back.',
    choices: [
      { label: 'Pay 60 gold', hint: 'Gain a relic.', fx: { gold: -60, relic: true } },
      { label: 'Pay in blood', hint: 'Lose 9 HP. Upgrade 2 random cards.', fx: { self: 9, upgradeRandom: true, upgradeRandom2: true } },
      { label: 'Fly the long way', hint: 'Heal 6 HP, gain 25 gold.', fx: { heal: 6, gold: 25 } },
    ] },
  { id: 'mirror-post', title: 'The Mirror Postbox', art: 'moon', text: 'Post a letter to yourself yesterday. Yesterday-you has already answered — in your handwriting, angrier.',
    choices: [
      { label: 'Read the reply', hint: 'Gain a rare card. Lose 5 HP.', fx: { rareCard: true, self: 5 } },
      { label: 'Post gold to yesterday', hint: 'Lose 40 gold. Heal 18 HP.', fx: { gold: -40, heal: 18 } },
      { label: 'Smash the mirror', hint: 'Gain 45 gold and a potion.', fx: { gold: 45, potion: true } },
    ] },
];
