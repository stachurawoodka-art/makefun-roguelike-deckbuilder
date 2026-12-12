# makefun-roguelike-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/stachurawoodka-art/makefun-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/stachurawoodka-art/makefun-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**STARLIT ABYSS — Ledger of the Drowned Observatory** is an original roguelike deckbuilder set in a flooded star-chart observatory. Pick one of **3 divers** (Tide Cartographer, Ember Alchemist, Void Botanist), chart a branching path through **3 acts** of fights, elites, rest airlocks, a sunken bazaar, strange events and treasure, and build a deck from **44 named cards** (attacks, skills and powers, every one upgradeable), **18 relics** and **6 potions**. Every one of the **14 foes** — from Gloom Jellies to the Cathedral Crab to the Unlit Sun itself — telegraphs its intent above its head, so every turn is a readable puzzle of Energy, Block, Venom, Weak, Vulnerable, Strength, Thorns and Regen. Runs are seeded and replayable (`?seed=ABYSS-1234`), the whole game is hand-drawn canvas art with synthesized WebAudio sound, and it needs no network, no build step and no dependencies. A full run ends in a graded ledger report (score, grade S–D, final deck and relics).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. Controls: mouse for everything; keys `1–9` play cards, `←/→` choose target, `Enter` ends the turn, `D` opens the deck ledger, `H` help, `M` mute.

Verify the hand-in dossier and the game logic:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node test/engine.test.mjs
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
