// WORDROP's world: letters rain into 8 columns and stack up from the floor.
// The player types a real word with letters that are on the board; a valid
// word blasts those tiles away for points. A stack that crosses the storm
// line ends the game. Each level has a storm word: spell it and the whole
// sky clears.
import {
  BOARD_FLOOR, BOARD_TOP, COLS, COL_W, COMBO_MAX, COMBO_STEP, COMBO_WINDOW,
  GOLDEN_BONUS, GOLDEN_CHANCE, LETTER_WEIGHTS, LEVELS, MAX_WORD, MIN_WORD,
  STORM_BONUS, STORM_LINE_Y, TILE, WILD_CHANCE,
} from './config.js';
import { isWord } from './words.js';

export const EVENT_NONE = 0;
export const EVENT_LAND = 1;
export const EVENT_WORD = 2;
export const EVENT_INVALID = 4;
export const EVENT_STORM = 8;
export const EVENT_LEVEL = 16;
export const EVENT_WIN = 32;
export const EVENT_OVER = 64;

const LETTER_TABLE = (() => {
  const table = [];
  for (const [letter, weight] of Object.entries(LETTER_WEIGHTS)) {
    for (let i = 0; i < weight; i += 1) table.push(letter);
  }
  return table;
})();

function tileY(stackIndex) {
  return BOARD_FLOOR - (stackIndex + 1) * TILE;
}
function tileX(col) {
  return 48 + col * COL_W;
}

export function createWorld(rng) {
  const state = {
    phase: 'title', // title | play | levelclear | win | over
    columns: [], // 8 stacks of {letter, golden, wild}
    falling: [], // {col, letter, golden, wild, y, speed}
    spawnTimer: 0,
    spawnQueue: [], // storm-word letters, spawned first each level
    current: '',
    score: 0,
    level: 0,
    combo: 0,
    comboTimer: 0,
    wordsFormed: 0,
    bestWord: '',
    bestWordPoints: 0,
    totalSubmits: 0,
    validSubmits: 0,
    message: '',
    messageKind: 'info',
    messageTimer: 0,
    stormWord: LEVELS[0].stormWord,
    stormDone: false,
    levelClearTimer: 0,
    particles: [],
    popups: [],
    time: 0,
  };

  function levelDef() {
    return LEVELS[state.level];
  }

  function reset() {
    state.phase = 'title';
    state.columns = Array.from({ length: COLS }, () => []);
    state.falling = [];
    state.spawnTimer = 0.4;
    state.spawnQueue = [];
    state.current = '';
    state.score = 0;
    state.level = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.wordsFormed = 0;
    state.bestWord = '';
    state.bestWordPoints = 0;
    state.totalSubmits = 0;
    state.validSubmits = 0;
    state.message = '';
    state.messageTimer = 0;
    state.stormWord = LEVELS[0].stormWord;
    state.stormDone = false;
    state.levelClearTimer = 0;
    state.particles = [];
    state.popups = [];
    state.time = 0;
  }

  function startLevel(index) {
    state.level = index;
    state.columns = Array.from({ length: COLS }, () => []);
    state.falling = [];
    state.spawnTimer = 0.2;
    state.stormWord = LEVELS[index].stormWord;
    state.stormDone = false;
    state.current = '';
    // The storm word's letters rain first, so the player can always find them.
    state.spawnQueue = state.stormWord.split('').sort(() => rng.next() - 0.5);
    // Entering a level already past its target (a storm word can jump the
    // score over two targets at once) clears it straight away; otherwise
    // the level starts in play. startLevel always sets the phase, so a
    // chained level clear can never run past the last level.
    if (state.score >= LEVELS[index].target) {
      if (index >= LEVELS.length - 1) state.phase = 'win';
      else {
        state.phase = 'levelclear';
        state.levelClearTimer = 2.6;
      }
    } else {
      state.phase = 'play';
    }
  }

  function startGame() {
    reset();
    state.phase = 'play';
    startLevel(0);
    setMessage('Spell a word with the letters on the board!', 'info', 4);
  }

  function setMessage(text, kind, seconds = 2.5) {
    state.message = text;
    state.messageKind = kind;
    state.messageTimer = seconds;
  }

  function burst(x, y, color, count = 10) {
    for (let i = 0; i < count; i += 1) {
      const angle = rng.next() * Math.PI * 2;
      const speed = 60 + rng.next() * 180;
      state.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.5 + rng.next() * 0.4,
        maxLife: 0.9,
        color,
        size: 3 + rng.next() * 5,
      });
    }
  }

  function popup(x, y, text, color) {
    state.popups.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
  }

  function pickLetter() {
    if (state.spawnQueue.length > 0) return state.spawnQueue.shift();
    return LETTER_TABLE[Math.floor(rng.next() * LETTER_TABLE.length)];
  }

  function spawnTile() {
    const freeCols = [];
    for (let c = 0; c < COLS; c += 1) {
      if (!state.falling.some((f) => f.col === c)) freeCols.push(c);
    }
    if (freeCols.length === 0) return;
    const col = freeCols[Math.floor(rng.next() * freeCols.length)];
    const roll = rng.next();
    state.falling.push({
      col,
      letter: pickLetter(),
      golden: roll < GOLDEN_CHANCE,
      wild: roll >= GOLDEN_CHANCE && roll < GOLDEN_CHANCE + WILD_CHANCE,
      y: BOARD_TOP - TILE,
      speed: levelDef().fallSpeed * (0.9 + rng.next() * 0.25),
    });
  }

  // Count the settled letters on the board, wild tiles counted separately.
  function boardCounts() {
    const counts = {};
    let wilds = 0;
    for (const col of state.columns) {
      for (const tile of col) {
        if (tile.wild) wilds += 1;
        else counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
      }
    }
    return { counts, wilds };
  }

  // Can `word` be spelled with the settled letters (wilds fill any gap)?
  function lettersAvailable(word) {
    const { counts, wilds } = boardCounts();
    let wildLeft = wilds;
    for (const letter of word) {
      if ((counts[letter] ?? 0) > 0) counts[letter] -= 1;
      else if (wildLeft > 0) wildLeft -= 1;
      else return false;
    }
    return true;
  }

  // Remove one settled tile per letter of `word` (lowest tile first, exact
  // letters before wilds) and report where they were and what they were.
  function takeLetters(word) {
    const taken = [];
    for (const letter of word) {
      let found = null;
      // Exact letter, lowest on the board first.
      for (let c = 0; c < COLS && !found; c += 1) {
        const col = state.columns[c];
        for (let i = 0; i < col.length; i += 1) {
          if (!col[i].wild && col[i].letter === letter) { found = { col: c, index: i }; break; }
        }
      }
      if (!found) {
        for (let c = 0; c < COLS && !found; c += 1) {
          const col = state.columns[c];
          for (let i = 0; i < col.length; i += 1) {
            if (col[i].wild) { found = { col: c, index: i }; break; }
          }
        }
      }
      if (!found) continue; // should not happen after lettersAvailable
      const col = state.columns[found.col];
      const tile = col.splice(found.index, 1)[0];
      taken.push({ ...tile, x: tileX(found.col), y: tileY(found.index) });
    }
    return taken;
  }

  function submitWord() {
    const word = state.current.trim().toUpperCase();
    if (word.length === 0) return EVENT_NONE;
    state.totalSubmits += 1;
    if (word.length < MIN_WORD) {
      setMessage(`"${word}" is too short — words need ${MIN_WORD} letters or more.`, 'bad');
      return EVENT_INVALID;
    }
    if (!isWord(word)) {
      setMessage(`"${word}" is not a word — try another one.`, 'bad');
      return EVENT_INVALID;
    }
    if (!lettersAvailable(word)) {
      setMessage(`Those letters aren't on the board yet — wait for the rain.`, 'bad');
      return EVENT_INVALID;
    }
    state.validSubmits += 1;
    const taken = takeLetters(word);
    const goldens = taken.filter((t) => t.golden).length;
    const isStorm = word === state.stormWord && !state.stormDone;

    // Combo: a word within the window of the last one raises the multiplier.
    if (state.comboTimer > 0) state.combo += 1;
    else state.combo = 1;
    state.comboTimer = COMBO_WINDOW;
    const multiplier = Math.min(1 + (state.combo - 1) * COMBO_STEP, COMBO_MAX);

    let points = Math.round(word.length * word.length * 10 * multiplier)
      + goldens * GOLDEN_BONUS;
    let events = EVENT_WORD;
    if (isStorm) {
      points += STORM_BONUS;
      events |= EVENT_STORM;
      state.stormDone = true;
      // The storm clears every settled tile and every falling one.
      for (let c = 0; c < COLS; c += 1) {
        state.columns[c].forEach((tile, i) => {
          burst(tileX(c) + TILE / 2, tileY(i) + TILE / 2, '#c084fc', 6);
        });
        state.columns[c] = [];
      }
      for (const f of state.falling) burst(tileX(f.col) + TILE / 2, f.y + TILE / 2, '#c084fc', 6);
      state.falling = [];
      setMessage(`STORM WORD! ${word} cleared the whole sky! +${STORM_BONUS}`, 'good', 3.5);
    } else {
      setMessage(
        goldens > 0
          ? `"${word}" — ${points} points, including ${goldens} golden tile${goldens > 1 ? 's' : ''}!`
          : `"${word}" — ${points} points!`,
        'good',
      );
    }
    for (const t of taken) {
      burst(t.x + TILE / 2, t.y + TILE / 2, t.golden ? '#ffcf4d' : '#38e1ff', t.golden ? 14 : 9);
    }
    popup(640, 300, `+${points}`, isStorm ? '#c084fc' : '#4ade80');
    state.score += points;
    state.wordsFormed += 1;
    if (points > state.bestWordPoints) {
      state.bestWordPoints = points;
      state.bestWord = word;
    }
    state.current = '';

    if (state.score >= levelDef().target) {
      if (state.level >= LEVELS.length - 1) {
        state.phase = 'win';
        return events | EVENT_WIN;
      }
      state.phase = 'levelclear';
      state.levelClearTimer = 2.6;
      return events | EVENT_LEVEL;
    }
    return events;
  }

  function typeLetter(letter) {
    if (state.phase !== 'play') return false;
    if (state.current.length >= MAX_WORD) {
      setMessage(`Words are at most ${MAX_WORD} letters — press Enter to play it.`, 'bad', 1.6);
      return false;
    }
    state.current += letter;
    return true;
  }

  function backspace() {
    state.current = state.current.slice(0, -1);
  }

  function clearWord() {
    state.current = '';
  }

  function clickTile(x, y) {
    if (state.phase !== 'play') return false;
    for (let c = 0; c < COLS; c += 1) {
      const col = state.columns[c];
      for (let i = 0; i < col.length; i += 1) {
        const tx = tileX(c);
        const ty = tileY(i);
        if (x >= tx && x <= tx + TILE && y >= ty && y <= ty + TILE) {
          if (col[i].wild) return false; // a wild has no letter to type
          return typeLetter(col[i].letter);
        }
      }
    }
    return false;
  }

  function updateParticles(dt) {
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const p of state.popups) {
      p.y -= 42 * dt;
      p.life -= dt;
    }
    state.popups = state.popups.filter((p) => p.life > 0);
  }

  function step(dt, attract) {
    state.time += dt;
    if (state.messageTimer > 0) state.messageTimer -= dt;
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }
    updateParticles(dt);

    if (state.phase === 'levelclear') {
      state.levelClearTimer -= dt;
      if (state.levelClearTimer <= 0) {
        startLevel(state.level + 1);
        if (state.phase === 'win') return EVENT_WIN;
        if (state.phase === 'play') {
          setMessage(`Level ${state.level + 1}: the rain falls faster. Storm word: ${state.stormWord}`, 'info', 4);
        }
      }
      return EVENT_NONE;
    }
    if (state.phase !== 'play' && !attract) return EVENT_NONE;
    if (state.phase === 'win' || state.phase === 'over') return EVENT_NONE;

    // Rain: spawn, then let falling tiles drop onto their stacks.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnTile();
      state.spawnTimer = levelDef().spawnEvery;
    }
    let events = EVENT_NONE;
    for (let i = state.falling.length - 1; i >= 0; i -= 1) {
      const f = state.falling[i];
      f.y += f.speed * dt;
      const restY = tileY(state.columns[f.col].length);
      if (f.y >= restY) {
        state.falling.splice(i, 1);
        state.columns[f.col].push({ letter: f.letter, golden: f.golden, wild: f.wild });
        events |= EVENT_LAND;
        if (attract) {
          // Title screen: keep the rain going by clearing full columns.
          if (state.columns[f.col].length >= 5) {
            state.columns[f.col].forEach((tile, idx) => {
              burst(tileX(f.col) + TILE / 2, tileY(idx) + TILE / 2, '#38e1ff', 3);
            });
            state.columns[f.col] = [];
          }
          continue;
        }
        const topY = tileY(state.columns[f.col].length - 1);
        if (topY < STORM_LINE_Y) {
          state.phase = 'over';
          setMessage('The stack crossed the storm line!', 'bad', 5);
          return events | EVENT_OVER;
        }
      }
    }
    return events;
  }

  reset();
  return {
    state,
    reset,
    startGame,
    step,
    submitWord,
    typeLetter,
    backspace,
    clearWord,
    clickTile,
    lettersAvailable,
    boardCounts,
    tileX,
    tileY,
  };
}

// Autopilot for deterministic screenshots: the longest word the board can
// spell right now (the storm word first when its letters are all there,
// unless ignoreStorm: then it plays ordinary words only).
export function findWord(world, dictionary, ignoreStorm = false) {
  const { state } = world;
  if (!ignoreStorm && state.stormWord && !state.stormDone) {
    const counts = {};
    let wilds = 0;
    for (const col of state.columns) {
      for (const tile of col) {
        if (tile.wild) wilds += 1;
        else counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
      }
    }
    let ok = true;
    let wildLeft = wilds;
    for (const letter of state.stormWord) {
      if ((counts[letter] ?? 0) > 0) counts[letter] -= 1;
      else if (wildLeft > 0) wildLeft -= 1;
      else { ok = false; break; }
    }
    if (ok) return state.stormWord;
  }
  let best = null;
  // While the storm word is unspelled, its letters are reserved for it:
  // ordinary words may only use letters the storm word does not need, so
  // the storm letters can pile up until the storm word is spellable.
  // (When the shot ignores the storm word, nothing is reserved either.)
  const reserved = {};
  if (!state.stormDone && !ignoreStorm) {
    for (const letter of state.stormWord) reserved[letter] = (reserved[letter] ?? 0) + 1;
  }
  const board = {};
  let boardWilds = 0;
  for (const col of state.columns) {
    for (const tile of col) {
      if (tile.wild) boardWilds += 1;
      else board[tile.letter] = (board[tile.letter] ?? 0) + 1;
    }
  }
  for (const word of dictionary) {
    if (word.length < 4) continue;
    if (best && word.length <= best.length) continue;
    const upper = word.toUpperCase();
    const counts = { ...board };
    let wildLeft = boardWilds;
    let ok = true;
    for (const letter of upper) {
      const spare = (counts[letter] ?? 0) - (reserved[letter] ?? 0);
      if (spare > 0) counts[letter] -= 1;
      else if (wildLeft > 0) wildLeft -= 1;
      else { ok = false; break; }
    }
    if (ok) best = upper;
  }
  return best;
}
