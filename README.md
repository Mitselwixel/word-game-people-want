# word-game-people-want

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Mitselwixel/word-game-people-want/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Mitselwixel/word-game-people-want/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

WORDROP is a complete, original word game that runs offline in a desktop browser from static files — no network requests, no libraries, just a canvas and vanilla JS. Letters rain from a night sky and stack up in 8 columns. Type a real word with letters that are on the board and press Enter: its tiles burst away for points. Longer words score much more (L×L×10), words chained within 6 seconds build a combo multiplier up to 3×, golden tiles are worth +50 each, and a ★ wild tile stands for any letter. If any stack crosses the STORM LINE at the top, the storm wins. Each of the 3 levels has its own STORM WORD (RAINBOW, THUNDER, TEMPEST): spell it and the whole sky clears for +500. Clear all three levels to beat the storm.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 (or just open `game/index.html` in desktop Chrome).

- **Type letters** — build the word you want to play (up to 8 letters)
- **Enter / Space** — play the word (it must be a real word, and its letters must be on the board)
- **Backspace** — fix the word
- **Click a tile** — add that tile's letter to your word
- **P / Esc** — pause, **M** — mute, **R** — restart (on the end screens)

The word bar tells you live whether your word is a real word and whether its letters are on the board yet, so every guess gets readable feedback before you press Enter.

## The wordplay

- **The rain** — a new letter falls every ~0.9s (faster each level) into a random column; common letters fall more often, following English letter frequencies.
- **Scoring** — a word of length L scores L×L×10, times the combo multiplier (up to 3×), plus +50 per golden tile used. The best word is tracked and shown in the side panel.
- **The storm word** — each level's storm word rains first, letter by letter, so it is always findable; its letters light up green in the side panel as they land on the board. Spelling it clears every tile on the board for +500.
- **Win / lose** — reach the level target (400 / 900 / 1600 points) to clear a level; clear level 3 to win. Lose the moment any column's stack crosses the storm line. Stats at the end: words spelled, best word, words tried, accuracy. The best score is kept in `localStorage`.

## Screenshots

Real renders of the game's own code, staged with `?shot=title|play|storm|finish` (see `shots.json` and `game/src/shots.js` — each scene plays the real rules forward from a fresh world with a deterministic autopilot):

1. `1-title.jpg` — title screen with the how-to-play panel over the falling rain
2. `2-play.jpg` — mid-game, level 1: BRAIN played for 250 points, storm word RAINBOW two letters lit
3. `3-storm.jpg` — the storm word RAINBOW spelled: +990, the whole sky cleared, "STORM CLEARED! +500"
4. `4-finish.jpg` — "YOU BEAT THE STORM!" — final score 2080, 2 words spelled, 100% accuracy

## Layout

- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` (deterministic: two runs are byte-identical). Run locally with `MAKEFUN_OUTPUT_DIR=out node main.ts`.
- `game/` — the playable game: `index.html` + ES modules under `game/src/` (`world.js` simulation + scoring + storm words, `render.js` canvas + HUD + side panel, `words.js` ~2,100-word dictionary, `input.js`, `audio.js` WebAudio synth, `shots.js` screenshot scenes and autopilot).
- `vendor/makefun-game.ts` — copied from the kit, unchanged.
- `screenshots/` — the four JPEGs above (each ≤ 256 KiB, 1280×720).
- `serve.ts` — a tiny static server for local play-testing.
- `test-world.mjs` — logic tests for the world (22 checks: typing, submitting, storm words, level chains, game over, win, determinism). Run with `node test-world.mjs`.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=gtfg5ct9&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
