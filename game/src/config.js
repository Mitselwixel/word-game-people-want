// WORDROP — tuning in one place. Canvas is 1280x720: the board sits left,
// the storm panel sits right, and the word bar sits along the bottom.
export const W = 1280;
export const H = 720;
export const STEP = 1 / 60;
export const BEST_KEY = 'wordrop-best-score';

// Board: 8 columns of square tiles. Tiles fall from the top and stack up
// from the floor; when a stack crosses the storm line the game is over.
export const COLS = 8;
export const TILE = 78;
export const TILE_GAP = 8;
export const COL_W = TILE + TILE_GAP;
export const BOARD_X = 48;
export const BOARD_TOP = 118;
export const BOARD_FLOOR = 640;
export const STORM_LINE_Y = 196; // stacks may not rise above this line
export const BOARD_W = COLS * COL_W - TILE_GAP;

// Scoring: a word of length L is worth L*L*10, times the combo multiplier.
export const MIN_WORD = 3;
export const MAX_WORD = 8;
export const GOLDEN_BONUS = 50; // extra points per golden tile used in a word
export const STORM_BONUS = 500; // spelling the storm word clears the sky
export const COMBO_WINDOW = 6; // seconds between words to keep the combo alive
export const COMBO_STEP = 0.25; // +25% per combo step
export const COMBO_MAX = 3; // multiplier caps at 3x

// Levels: each level has a score target, a faster rain and its own storm word.
// Spelling the storm word clears every tile on the board.
export const LEVELS = [
  { target: 400, spawnEvery: 0.95, fallSpeed: 150, stormWord: 'RAINBOW' },
  { target: 900, spawnEvery: 0.8, fallSpeed: 185, stormWord: 'THUNDER' },
  { target: 1600, spawnEvery: 0.65, fallSpeed: 225, stormWord: 'TEMPEST' },
];

// Tile odds. A golden tile is worth +50 when used in a word; a wild tile
// (drawn as a star) stands for any letter the player types.
export const GOLDEN_CHANCE = 0.08;
export const WILD_CHANCE = 0.03;

// English letter frequencies, used to pick the next falling letter.
export const LETTER_WEIGHTS = {
  A: 82, B: 15, C: 28, D: 43, E: 127, F: 22, G: 20, H: 61, I: 70, J: 2,
  K: 8, L: 40, M: 24, N: 68, O: 75, P: 19, Q: 1, R: 60, S: 63, T: 91,
  U: 28, V: 10, W: 24, X: 2, Y: 20, Z: 1,
};

// Colours: a night storm sky, warm paper tiles, amber gold, storm purple.
export const COLORS = {
  skyTop: '#0a0e2e',
  skyBottom: '#1c2a5e',
  panel: 'rgba(8, 12, 34, 0.72)',
  panelEdge: '#3b4a8f',
  tile: '#f4ead8',
  tileEdge: '#c9b48c',
  tileText: '#23203a',
  golden: '#ffcf4d',
  goldenEdge: '#b8860b',
  wild: '#b78cff',
  wildEdge: '#6d28d9',
  danger: '#ff5470',
  ok: '#4ade80',
  warn: '#fbbf24',
  text: '#f2f5ff',
  muted: '#9aa7d6',
  accent: '#38e1ff',
  storm: '#c084fc',
};
