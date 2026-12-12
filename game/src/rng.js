// Seeded randomness: every run is reproducible from its seed word, so a
// courier can replay a route, race a friend on the same sky, or share a
// seed that produced a legendary deck.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// mulberry32 — small, fast, good enough for shuffling a paper deck.
export function makeRng(seedText) {
  let a = hashSeed(seedText) || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle(arr) {
      const a2 = [...arr];
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    },
    // Weighted pick from [{w, ...}] entries.
    weighted(entries) {
      const total = entries.reduce((s, e) => s + e.w, 0);
      let roll = next() * total;
      for (const e of entries) {
        roll -= e.w;
        if (roll <= 0) return e;
      }
      return entries[entries.length - 1];
    },
  };
}

const SEED_WORDS = [
  'ember', 'willow', 'harbor', 'velvet', 'copper', 'meadow', 'saffron',
  'tidal', 'juniper', 'lantern', 'mosaic', 'quiver', 'sycamore', 'amber',
  'bramble', 'cinder', 'dapple', 'estuary', 'fable', 'garnet', 'hollow',
];

export function randomSeed() {
  const a = SEED_WORDS[Math.floor(Math.random() * SEED_WORDS.length)];
  const b = SEED_WORDS[Math.floor(Math.random() * SEED_WORDS.length)];
  return `${a}-${b}-${Math.floor(Math.random() * 900 + 100)}`;
}
