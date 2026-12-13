// Paper Crane Post — keyword rules: Stances, Retain, Exhaust, Chain.
//
// The build-around layer. A stance is a commitment: Gale pays attacks,
// Inkwell pays Ink, and switching costs a card play — so a deck leans
// into one road or pays to change lanes mid-fight. Retain cards are
// timing decisions held across turns; Exhaust cards are one-shot power.
// render.js reads the labels from here so the words on screen and the
// rules in engine.js can never drift apart.

export const STANCES = {
  none: { id: 'none', name: 'No Stance', short: '—', desc: 'Play Open Wing or Deep Ink to take a stance.' },
  gale: { id: 'gale', name: 'Gale Stance', short: 'GALE +2 ATK', desc: 'Your attacks deal +2 damage.' },
  inkwell: { id: 'inkwell', name: 'Inkwell Stance', short: 'INKWELL', desc: 'Ink ticks +2; applying Ink also Exposes.' },
};

export const KEYWORDS = {
  retain: 'Retain — stays in hand at end of turn',
  exhaust: 'Exhaust — removed for this combat',
  chain: 'Chain — your 3rd+ card this turn pays out',
  stance: 'Stance — replaces your current stance',
};

// Keyword badges printed on a card face, in reading order.
export function cardKeywords(def) {
  const fx = def.fx || {};
  const out = [];
  if (fx.stance) out.push(STANCES[fx.stance].short);
  if (fx.retain) out.push('RETAIN');
  if (fx.exhaust) out.push('EXHAUST');
  if (fx.chainDraw || fx.chainBlock || fx.chainRepeat || fx.chainExposed) out.push('CHAIN');
  return out;
}

// Damage bonus a stance grants one attack hit.
export function stanceAttackBonus(stance) {
  return stance === 'gale' ? 2 : 0;
}

// Extra damage each Ink tick deals under a stance / relic set.
export function inkTickBonus(stance, relics) {
  return (stance === 'inkwell' ? 2 : 0) + (relics.includes('moon-ink') ? 1 : 0);
}
