// Paper Crane Post — Vesskar, the Storm Registrar: a three-phase boss.
//
// Phase I (above 66% HP): the stamp cycle — heavy hits, curses, block.
// Phase II (66%): "The Seal Cracks" — Vesskar gains Block and Might,
// summons an Ink Blot clerk, and starts sealing your hand (random card
// costs +1 next turn) between stamp barrages.
// Phase III (33%): "RETURN TO SENDER" — a telegraphed 26-damage charge
// joins the cycle; kill him before it lands or block for your life.
// engine.js calls bossPhaseFor() after every damage event and applies
// the transition once, so the phases are real rules, not screenshot paint.

export const BOSS_PHASES = [
  { phase: 1, name: 'Phase I — The Stamp', until: 0.66 },
  { phase: 2, name: 'Phase II — The Seal Cracks', until: 0.33 },
  { phase: 3, name: 'Phase III — RETURN TO SENDER', until: 0 },
];

export function bossPhaseFor(hp, maxHp) {
  const frac = maxHp > 0 ? hp / maxHp : 0;
  if (frac > 0.66) return 1;
  if (frac > 0.33) return 2;
  return 3;
}

export function bossPhaseName(phase) {
  return (BOSS_PHASES.find((p) => p.phase === phase) || BOSS_PHASES[0]).name;
}

// Move cycles per phase. Kinds: attack, block, buff, debuff, ink,
// summon (call an Ink Blot), seal (a random hand card costs +1),
// charge (telegraphed: the NEXT move is the huge stamp).
export const BOSS_MOVES = {
  1: [
    { kind: 'attack', dmg: 15 }, { kind: 'debuff', weak: 2 },
    { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'buff', value: 3 },
    { kind: 'attack', dmg: 20 }, { kind: 'block', value: 20 },
  ],
  2: [
    { kind: 'seal', value: 1 }, { kind: 'attack', dmg: 9, hits: 3 },
    { kind: 'summon', value: 1 }, { kind: 'attack', dmg: 22 },
    { kind: 'buff', value: 2 }, { kind: 'block', value: 18 },
  ],
  3: [
    { kind: 'charge', dmg: 26 }, { kind: 'attack', dmg: 10, hits: 3 },
    { kind: 'seal', value: 1 }, { kind: 'attack', dmg: 24 },
    { kind: 'debuff', weak: 2, exposed: 1 },
  ],
};

// One-time transition effects when a phase begins.
export const BOSS_TRANSITIONS = {
  2: { block: 18, might: 2, summon: 'ink-blot', banner: 'The Seal Cracks! Vesskar summons a clerk and seals your hand.' },
  3: { block: 12, might: 3, summon: null, banner: 'RETURN TO SENDER! A 26-damage stamp is being wound up.' },
};
