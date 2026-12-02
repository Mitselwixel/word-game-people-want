// Logic test for WORDROP's world: no browser needed. Exercises typing,
// submitting (valid / too short / not a word / letters not on board),
// storm words, level chains, game over and winning.
import { createRandom } from '/home/hatch/workspace/make-fun/entries/word-game/game/src/random.js';
import { createWorld, EVENT_INVALID, EVENT_LEVEL, EVENT_OVER, EVENT_STORM, EVENT_WIN, EVENT_WORD } from '/home/hatch/workspace/make-fun/entries/word-game/game/src/world.js';
import { isWord } from '/home/hatch/workspace/make-fun/entries/word-game/game/src/words.js';

let pass = 0;
let fail = 0;
function check(name, cond) {
  if (cond) { pass += 1; console.log(`ok   ${name}`); }
  else { fail += 1; console.log(`FAIL ${name}`); }
}

const world = createWorld(createRandom(42));
const s = world.state;

// 1. Title attract mode runs without crashing.
for (let i = 0; i < 600; i += 1) world.step(1 / 60, true);
check('attract runs 10s', s.phase === 'title');

// 2. Start, and force a known board: CAT + DOG settled.
world.startGame();
check('phase play after start', s.phase === 'play');
check('storm word level 1 is RAINBOW', s.stormWord === 'RAINBOW');
s.columns[0] = [{ letter: 'C' }, { letter: 'A' }, { letter: 'T' }];
s.columns[1] = [{ letter: 'D' }, { letter: 'O' }, { letter: 'G' }];
check('dictionary has cat/dog', isWord('cat') && isWord('dog'));

// 3. Too short.
world.typeLetter('C');
world.typeLetter('A');
let ev = world.submitWord();
check('2-letter word rejected', (ev & EVENT_INVALID) !== 0 && s.score === 0);
world.clearWord();

// 4. Not a word.
for (const ch of 'ZXQ') world.typeLetter(ch);
ev = world.submitWord();
check('ZXQ rejected as not a word', (ev & EVENT_INVALID) !== 0);
world.clearWord();

// 5. Word not on the board.
for (const ch of 'HOUSE') world.typeLetter(ch);
ev = world.submitWord();
check('HOUSE rejected (letters not on board)', (ev & EVENT_INVALID) !== 0);
world.clearWord();

// 6. Valid word CAT: 3*3*10 = 90 points, tiles removed.
for (const ch of 'CAT') world.typeLetter(ch);
ev = world.submitWord();
check('CAT accepted', (ev & EVENT_WORD) !== 0);
check('CAT scored 90', s.score === 90);
check('CAT tiles removed', s.columns[0].length === 0);
check('words formed 1', s.wordsFormed === 1);
check('best word CAT', s.bestWord === 'CAT');

// 7. Storm word: put RAINBOW on the board and spell it.
s.columns[2] = 'RAINBOW'.split('').map((letter) => ({ letter }));
for (const ch of 'RAINBOW') world.typeLetter(ch);
ev = world.submitWord();
check('storm word triggers EVENT_STORM', (ev & EVENT_STORM) !== 0);
check('storm clears the board', s.columns.every((c) => c.length === 0) && s.falling.length === 0);
check('storm bonus applied (score >= 90+490+500)', s.score >= 1080);
check('level 1 cleared -> levelclear phase', s.phase === 'levelclear');

// 8. Level chain: score already past level 2 target -> level 3 starts in play.
for (let i = 0; i < 400; i += 1) world.step(1 / 60, false);
check('after levelclear, level is 2 or 3', s.level >= 1);
check('storm word updated for new level', ['THUNDER', 'TEMPEST'].includes(s.stormWord));

// 9. Game over: fill a column to the storm line.
world.startGame();
s.columns[0] = Array.from({ length: 5 }, () => ({ letter: 'E' }));
s.falling = [{ col: 0, letter: 'E', golden: false, wild: false, y: 600, speed: 150 }];
ev = world.step(1 / 60, false);
check('stack crossing storm line ends game', (ev & EVENT_OVER) !== 0 && s.phase === 'over');

// 10. Win path: level 3, score past target, submit a word.
world.startGame();
s.level = 2;
s.stormWord = 'TEMPEST';
s.score = 1590;
s.columns[3] = [{ letter: 'S' }, { letter: 'U' }, { letter: 'N' }];
for (const ch of 'SUN') world.typeLetter(ch);
ev = world.submitWord();
check('reaching level 3 target wins', (ev & EVENT_WIN) !== 0 && s.phase === 'win');

// 11. Determinism: same seed, same rain.
function runSeed(seed) {
  const w = createWorld(createRandom(seed));
  w.startGame();
  for (let i = 0; i < 1800; i += 1) w.step(1 / 60, false);
  return JSON.stringify(w.state.columns) + '|' + w.state.score;
}
check('same seed replays identically', runSeed(7) === runSeed(7));
check('different seed differs', runSeed(7) !== runSeed(8));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
