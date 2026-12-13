# Paper Crane Post

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sunxi123987/makefun-roguelike-1212/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sunxi123987/makefun-roguelike-1212/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

**Fold letters into cards. Chart the sky. Outfly the Storm Court.**

A complete, original roguelike deckbuilder that plays offline in a desktop
browser from its own static files — no build step, no network requests, no
libraries. Every enemy, card illustration and icon is hand-drawn inline SVG
(origami facets, ink and vermillion seals); sound is synthesised WebAudio;
runs are seeded. The first screen is the fight itself: hand, Energy, piles,
enemy intents and the 13-floor route rail all live in one frame.

## The run

You are **Wren**, last courier of the Paper Crane Post, carrying one sealed
letter to the Dawn Roost. The Storm Court has grounded every other crane;
the sky-roads are yours alone.

- **A branching map of 13 floors** — battles, elites, sky markets, hearth
  roosts, strange letters and lost parcels, every road climbing to
  **Vesskar, the Storm Registrar**. Your travelled route inks itself in
  vermillion; reachable roosts glow gold; a route rail keeps the whole
  climb visible even mid-combat.
- **Build the deck as you fly** — 47 original cards (attacks, skills,
  powers; starter to rare; every one upgradeable), drafted 1-of-3 after
  battle, bought at markets, retired when the deck gets fat. The deck
  viewer is one click — or one `D` — away, always showing its count.
- **Energy, hand, intents** — 3 Energy a turn, a fanned hand of five,
  draw/discard piles in the open, and the pill above every enemy shows
  exactly what it will do next: attack 11, attack 6x2, block, buff,
  curse or ink, each with its own icon and colour.
- **Chain combos** — your 3rd+ card each turn is Chained: +2 damage,
  +2 Block, and Chain cards (Chain Letter, Paper Wall) pay out extra.
  Sequence cheap cards first; the chain meter tracks it live, and cards
  badge their synergy (e.g. +50% vs Exposed) right in your hand.
- **Stances & Retain** — Open Wing (Gale: attacks +2) and Deep Ink
  (Inkwell: Ink ticks +2 and Exposes) replace each other, so a deck
  commits to a road or pays to change lanes. Retain cards stay in hand
  at end of turn — hold the Postponed Stamp until it lands for +8 —
  and Blot the Page cashes a target's Ink in for triple damage.
- **Status play** — Ink ticks every turn, Weak blunts attacks,
  Exposed takes +50%, Might feeds every hit, Block expires.
  Powers stack: plating, thorns, regen, extra draw, extra Energy.
- **Relics & potions** — 12 relics from elites and markets (Chain Knot
  draws on your 3rd card, Ash Tray blocks when a card Exhausts, Storm
  Bell Exposes elites and the boss), 3 named potion slots, free-action
  potions in the top bar.
- **11 origami enemies** with readable move cycles — ATTACK, BLOCK,
  CURSE, SUMMON a clerk, SEAL a card in your next hand (+1 cost),
  CHARGE a huge stamp that lands next turn — 2 elites, and
  **Vesskar in three phases**: at 66% HP the seal cracks and he summons
  a clerk and seals your hand; at 33% he winds up RETURN TO SENDER, a
  telegraphed 26-damage stamp. Kill him first, or block for your life.
- **Choices with prices** — skip a draft to stay lean and pocket 15
  gold; hearths heal, upgrade, *or* burn a card (one only); events
  take gold, blood, or a letter you never get back.
- **Seeded skies** — the same seed is the same map, drafts and enemies.
  Race a friend, or rerun the route that killed you.
- **Keyboard + mouse** — `1`–`9` play/select cards, click an enemy to
  target, `E` end turn, `D` deck, `H` help, `M` mute, `Esc` cancel.

A full run takes about 15 minutes. Death is permanent; the seed is not.

## Run it

Serve `game/` with any static server, or from this repo:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in check (writes `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot scenes are staged by the game's own engine:
`?shot=combat|map|reward|boss&seed=ember-willow-412` (see `shots.json`
and `game/src/shots.js`).

## Layout

- `game/index.html` — the page; everything it loads lives under `game/`
- `game/src/data.js` — 47 cards, 11 enemies, 12 relics, potions, events
- `game/src/keywords.js` — Stances, Retain, Exhaust, Chain: labels + rules
- `game/src/boss.js` — Vesskar's three phases, move cycles, transitions
- `game/src/engine.js` — map generation, combat, Chain, rewards, shops (DOM-free)
- `test-engine.mjs` — mechanism tests + greedy-bot full runs (`node test-engine.mjs`)
- `game/src/art.js` — all original SVG art: enemies, card motifs, icons
- `game/src/render.js` — every screen as DOM: combat stage, map, market, ending
- `game/src/main.js` — input routing, keyboard, paper-petal canvas
- `game/src/audio.js` — synthesised paper, wind and koto plucks
- `game/src/shots.js` — screenshot scenes staged through the real engine
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — kit library, unchanged

## License

MIT (see `LICENSE`). All names, art, text and sounds are original to this
game; any resemblance to other couriers, cranes or storm registrars is
purely postal.
