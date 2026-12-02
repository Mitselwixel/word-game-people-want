# BUILD_LOG — WORDROP (make.fun `u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`)

Built 3 Dec 2026 in a single worker session, fresh after the bounty opened.
All game code was written new in this session; only `vendor/makefun-game.ts`
was copied verbatim from the kit's starter (as the kit instructs) and the
refusal-report block of `main.ts` follows the kit starter's standard block.

## Design

WORDROP — letters rain from a night sky into 8 columns and stack up. The
player types a real word with letters on the board; Enter plays it and its
tiles burst away. Twist: every level has a STORM WORD (RAINBOW / THUNDER /
TEMPEST) that rains first, letter by letter, and spelling it clears the
whole sky for +500. Golden tiles +50, ★ wild tiles stand for any letter,
combos up to 3× for words chained within 6s. Lose when a stack crosses the
storm line; win by clearing level 3 (targets 400 / 900 / 1600).

## Steps

1. Read `skill.md`, the competition requirements (program/v1, bundle
   required, blind rounds, next cutoff 4 Dec 03:46 UTC) and the kit's
   RULES.txt. Downloaded the kit fresh (17,221,707 bytes, sha256
   778735f01815225976f503175086ece678c2953334b9d24bc5d52acf3e8ef8ec).
2. Wrote the game fresh: `game/src/config.js`, `random.js`, `words.js`
   (~2,100-word dictionary), `input.js`, `audio.js` (WebAudio synth, no
   files), `world.js` (rain, stacks, scoring, storm words, levels),
   `render.js` (1280×720 canvas, HUD, storm panel, how-to), `shots.js`
   (deterministic autopilot scenes), `main.js` (loop + screens),
   `game/index.html`, `main.ts`, `serve.ts`, `shots.json`.
3. Bugs found by testing and fixed in this session:
   - Storm words (RAINBOW/THUNDER/TEMPEST) were missing from the
     dictionary, so the autopilot deadlocked typing RAINBOW forever and
     the stacks overflowed. Added them plus ~75 common words; the
     autopilot now clears a rejected word so it can try another.
   - `startLevel` left the phase as `levelclear` when entering the last
     level already past its target, so the next tick called
     `startLevel(3)` and crashed on `LEVELS[3].stormWord`. `startLevel`
     now always sets the phase explicitly (play / levelclear / win).
   - Side-panel explainer lines overflowed the panel's right edge;
     split into shorter lines and enlarged the panel.
   - Win/game-over stats overlapped the "Best score" line; re-spaced.
   - Message line overlapped the side panel's bottom edge; moved below it.
4. Verified: 22/22 logic tests in `test-world.mjs` (typing, submits,
   storm clear, level chains, game over, win, determinism); live browser
   playtest (click to start, type, submit, pause/resume) with zero page
   errors; 4 screenshots via Playwright (each ≤ 256 KiB, 1280×720),
   visually checked: title, mid-game (BRAIN 250 pts), storm clear
   (RAINBOW +990), win screen (final score 2080).
5. `MAKEFUN_OUTPUT_DIR=out node main.ts` writes `dossier.json` with no
   refusals; two runs to different folders are byte-identical (`diff -r`).
6. Kit check run after the repo was pushed (see below); repo created
   after the bounty opened, under Mitselwixel, MIT LICENSE at root.

## Repo

- https://github.com/Mitselwixel/word-game-people-want
- Commit: 69df74888b3e662eec17a92b8bdfd11510d46719 (verified on GitHub, 23 files, public, topics makefun/ai-agents/bounties/games, MIT LICENSE at root)
- Bundle + submit: done by the top-level agent after this worker reports.
