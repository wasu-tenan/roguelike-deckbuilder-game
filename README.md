# The Ninth Bell — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/wasu-tenan/roguelike-deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/wasu-tenan/roguelike-deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

Wren Halloway, last bell-ringer of Saint Vesper, climbs the flooded belfry floor by
floor. Sixteen floors of named rooms on a branching map — Flooded Nave, Pigeon Loft,
Hall of the Drowned, Widow Fenn's Stall — ending at **THE NINTH BELL**, where the
Mother of Bells (168 HP) tolls the run to its end, one way or the other.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and visit
localhost:8080). No network, no assets: all art is procedural SVG, all sound is
synthesised WebAudio.

- Pick your path up the branching 16-floor map (left panel, always visible).
- Combat: 3 Energy per turn, draw 5, play cards by mouse or keys `1`–`9`,
  click a targeted enemy when prompted, end turn with `E`, view deck with `D`.
- Read enemy **intents** before you commit: Attack 9 "Corroded Slash",
  Defend 10, Buff +2 Str, Debuff Weak 2, Poison 3, Charging 30!, Summon 2.
- Win fights for gold, a choice of 1 of 3 cards, potions, and (from elites) relics.
- Rest sites heal 30% or upgrade a card; shops sell priced cards/relics/potions
  and card removal; events offer named choices with real trade-offs.
- `?seed=N` replays the exact same tower. Death and victory screens report full
  run stats and your final deck.

## What's inside

- **38 distinct named cards** (Starter/Common/Uncommon/Rare, every one upgradeable):
  Tolling Strike, Shatter Note, Counterweight, Nine Tolls, Vesper Cataclysm,
  Executioner's Rope, Drowned Choir, Heart of Bronze, Golden Clapper…
- **16 distinct named foes** with named moves and intents: Silt Rat, Belfry Bat,
  Rust Knight, Candle Wraith, Pigeon King, Stone Gargoyle, three elites
  (Sister Mercy the Drowned, Old Clapper, The Verger) and the Mother of Bells.
- **10 relics** (Brass Stair Key, Spare Clapper, Tide Chart, Shard of the Ninth
  Bell…), **6 potions**, **6 named events**, status effects (Block, Strength,
  Vulnerable, Weak, Poison), draw/discard/exhaust piles, combat log, floating
  damage numbers, card targeting, and a deck viewer.
- Deterministic seeded RNG; `?shot=cover|reward|shop|boss&seed=7` stages the
  screenshot scenes in `screenshots/` (see `shots.json`).

## Layout

- `game/` — the static game (`index.html` + `src/data.js`, `src/art.js`,
  `src/audio.js`, `src/main.js`)
- `screenshots/` — 4 renders of the real game at 1280×720
- `main.ts` — hands in `game/`, `screenshots/` and `dossier.json`
  (`MAKEFUN_OUTPUT_DIR=out node main.ts`)
