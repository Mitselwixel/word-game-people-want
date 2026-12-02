// WORDROP's painter: one canvas, 1280x720. Night-storm sky, warm paper
// tiles, a big readable HUD, and full-screen overlays for title, level
// clear, win and game over. Every important number is large enough to read
// in a 1280-wide screenshot.
import {
  BOARD_FLOOR, BOARD_TOP, BOARD_X, BOARD_W, COLS, COL_W, COLORS, H, LEVELS,
  STORM_LINE_Y, TILE, W,
} from './config.js';
import { isWord } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';
export const SCREEN_LEVEL = 'levelclear';

const TITLE_FONT = '900 84px "Arial Black", "Segoe UI", system-ui, sans-serif';
const BIG_FONT = '900 44px "Arial Black", "Segoe UI", system-ui, sans-serif';
const MED_FONT = '700 26px "Segoe UI", system-ui, sans-serif';
const SMALL_FONT = '600 16px "Segoe UI", system-ui, sans-serif';
const TINY_FONT = '600 13px "Segoe UI", system-ui, sans-serif';
const MONO_FONT = '700 15px ui-monospace, "Cascadia Mono", monospace';
const TILE_FONT = '900 44px "Arial Black", "Segoe UI", system-ui, sans-serif';
const WORD_FONT = '900 40px "Arial Black", "Segoe UI", system-ui, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'left', shadow = true) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (shadow) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillText(str, x + 2, y + 2);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawSky(time) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, COLORS.skyTop);
    grad.addColorStop(1, COLORS.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Moon.
    ctx.fillStyle = '#f5f0d8';
    ctx.beginPath();
    ctx.arc(1150, 62, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(245, 240, 216, 0.25)';
    ctx.beginPath();
    ctx.arc(1150, 62, 46, 0, Math.PI * 2);
    ctx.fill();
    // Rain streaks, drifting with time.
    ctx.strokeStyle = 'rgba(140, 180, 255, 0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 46; i += 1) {
      const x = ((i * 173 + time * 90) % (W + 60)) - 30;
      const y = ((i * 97 + time * 420) % (H + 40)) - 20;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 8, y + 26);
      ctx.stroke();
    }
  }

  function drawTile(ctx2, x, y, tile) {
    const golden = tile.golden;
    const wild = tile.wild;
    ctx2.fillStyle = wild ? COLORS.wild : golden ? COLORS.golden : COLORS.tile;
    roundRect(ctx2, x + 2, y + 2, TILE - 4, TILE - 4, 12);
    ctx2.fill();
    ctx2.strokeStyle = wild ? COLORS.wildEdge : golden ? COLORS.goldenEdge : COLORS.tileEdge;
    ctx2.lineWidth = 3;
    ctx2.stroke();
    ctx2.font = TILE_FONT;
    ctx2.textAlign = 'center';
    ctx2.textBaseline = 'middle';
    ctx2.fillStyle = wild ? '#ffffff' : COLORS.tileText;
    ctx2.fillText(wild ? '★' : tile.letter, x + TILE / 2, y + TILE / 2 + 2);
    if (golden && !wild) {
      ctx2.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx2.fillStyle = '#7c5a00';
      ctx2.fillText('+50', x + TILE / 2, y + TILE - 12);
    }
  }

  function drawBoard(world) {
    const s = world.state;
    panel(ctx, 32, BOARD_TOP - 16, BOARD_W + 32, BOARD_FLOOR - BOARD_TOP + 52);
    // Storm line: the stack must stay below it.
    ctx.strokeStyle = COLORS.danger;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(BOARD_X, STORM_LINE_Y);
    ctx.lineTo(BOARD_X + BOARD_W, STORM_LINE_Y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255, 84, 112, 0.9)';
    ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚠ STORM LINE — the stack must stay below it', BOARD_X + 6, STORM_LINE_Y - 12);
    // Column guides.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1;
    for (let c = 1; c < COLS; c += 1) {
      const x = BOARD_X + c * COL_W - 4;
      ctx.beginPath();
      ctx.moveTo(x, BOARD_TOP);
      ctx.lineTo(x, BOARD_FLOOR);
      ctx.stroke();
    }
    // Settled tiles.
    for (let c = 0; c < COLS; c += 1) {
      const col = s.columns[c];
      for (let i = 0; i < col.length; i += 1) {
        drawTile(ctx, world.tileX(c), world.tileY(i), col[i]);
      }
    }
    // Falling tiles.
    for (const f of s.falling) {
      ctx.globalAlpha = 0.95;
      drawTile(ctx, world.tileX(f.col), f.y, f);
      ctx.globalAlpha = 1;
    }
    // Particles and score popups.
    for (const p of s.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    for (const p of s.popups) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      text(ctx, p.text, p.x, p.y, BIG_FONT, p.color, 'center');
    }
    ctx.globalAlpha = 1;
  }

  function drawHud(world) {
    const s = world.state;
    const def = LEVELS[s.level];
    text(ctx, 'WORDROP', 48, 52, '900 34px "Arial Black", "Segoe UI", system-ui, sans-serif', COLORS.text);
    text(ctx, 'Catch the rain. Spell the storm.', 48, 80, SMALL_FONT, COLORS.muted, 'left', false);

    // Score, centre top.
    text(ctx, 'SCORE', 430, 34, SMALL_FONT, COLORS.muted, 'left', false);
    text(ctx, String(s.score), 430, 74, BIG_FONT, COLORS.text);
    // Level + target progress.
    text(ctx, `LEVEL ${s.level + 1} / ${LEVELS.length}`, 640, 34, SMALL_FONT, COLORS.muted, 'left', false);
    const prog = Math.min(1, s.score / def.target);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    roundRect(ctx, 640, 44, 220, 16, 8);
    ctx.fill();
    ctx.fillStyle = prog >= 1 ? COLORS.ok : COLORS.accent;
    if (prog > 0) {
      roundRect(ctx, 640, 44, Math.max(16, 220 * prog), 16, 8);
      ctx.fill();
    }
    text(ctx, `${Math.min(s.score, def.target)} / ${def.target} to clear the level`, 640, 84, TINY_FONT, COLORS.muted, 'left', false);
    // Words + combo.
    text(ctx, `WORDS ${s.wordsFormed}`, 920, 40, MED_FONT, COLORS.text);
    if (s.combo > 1) {
      const mult = (1 + (s.combo - 1) * 0.25).toFixed(2).replace(/\.?0+$/, '');
      ctx.fillStyle = '#7c2d12';
      roundRect(ctx, 920, 52, 150, 34, 10);
      ctx.fill();
      text(ctx, `COMBO x${mult}`, 995, 76, MED_FONT, '#fdba74', 'center', false);
    }
  }

  function drawSidePanel(world) {
    const s = world.state;
    const x = 816;
    const w = 432;
    panel(ctx, x, 100, w, 320);
    text(ctx, 'STORM WORD', x + 20, 132, SMALL_FONT, COLORS.storm, 'left', false);
    text(ctx, 'Spell it to clear the whole sky!', x + 20, 154, TINY_FONT, COLORS.muted, 'left', false);
    // Storm word letters, lit when the letter is on the board.
    const { counts } = world.boardCounts();
    const need = {};
    let wx = x + 20;
    const wy = 200;
    const box = 44;
    for (const letter of s.stormWord) {
      const lit = (counts[letter] ?? 0) > (need[letter] ?? 0);
      need[letter] = (need[letter] ?? 0) + 1;
      ctx.fillStyle = s.stormDone ? COLORS.ok : lit ? '#2f6b3a' : 'rgba(255,255,255,0.10)';
      roundRect(ctx, wx, wy - 32, box, box, 8);
      ctx.fill();
      ctx.strokeStyle = s.stormDone ? COLORS.ok : lit ? COLORS.ok : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
      text(ctx, letter, wx + box / 2, wy + 2, '900 26px "Arial Black", "Segoe UI", system-ui, sans-serif', s.stormDone || lit ? '#ffffff' : '#8b96c4', 'center', false);
      wx += box + 8;
    }
    text(ctx, s.stormDone ? 'STORM CLEARED! +500' : `Bonus +${500} when you spell it`, x + 20, 232, SMALL_FONT, s.stormDone ? COLORS.ok : COLORS.muted, 'left', false);
    // Best word + stats.
    text(ctx, 'BEST WORD', x + 20, 272, SMALL_FONT, COLORS.muted, 'left', false);
    text(ctx, s.bestWord ? `${s.bestWord} — ${s.bestWordPoints} pts` : '—', x + 20, 300, MED_FONT, COLORS.text, 'left', false);
    text(ctx, `Golden tiles are worth +${50} each.`, x + 20, 336, TINY_FONT, COLORS.muted, 'left', false);
    text(ctx, '★ is a wild letter — any letter you like.', x + 20, 356, TINY_FONT, COLORS.muted, 'left', false);
    text(ctx, 'Longer words score L×L×10. Chain words', x + 20, 376, TINY_FONT, COLORS.muted, 'left', false);
    text(ctx, 'within 6s for a combo. Click a tile to add', x + 20, 392, TINY_FONT, COLORS.muted, 'left', false);
    text(ctx, 'its letter, or just type.', x + 20, 408, TINY_FONT, COLORS.muted, 'left', false);

    panel(ctx, x, 436, w, 220);
    text(ctx, 'HOW TO PLAY', x + 20, 468, SMALL_FONT, COLORS.accent, 'left', false);
    const rules = [
      '1  Letters rain down and stack up.',
      '2  Type a real word with letters',
      '     that are on the board.',
      '3  Enter plays the word — its tiles',
      '     burst away for points.',
      '4  Don\'t let any stack cross the',
      '     STORM LINE at the top.',
      '5  Spell the STORM WORD to clear',
      '     the whole sky at once!',
    ];
    rules.forEach((line, i) => text(ctx, line, x + 20, 498 + i * 21, '600 15px "Segoe UI", system-ui, sans-serif', COLORS.text, 'left', false));
  }

  function drawWordBar(world) {
    const s = world.state;
    const y = 668;
    // Current word in letter boxes.
    const word = s.current;
    const boxW = 46;
    const totalW = Math.max(8, word.length) * (boxW + 6);
    let x = 48;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    roundRect(ctx, 32, y - 34, 700, 52, 12);
    ctx.fill();
    if (word.length === 0) {
      text(ctx, 'Type a word…  (or click its letters on the board)', 48, y, '600 20px "Segoe UI", system-ui, sans-serif', COLORS.muted, 'left', false);
    } else {
      for (let i = 0; i < word.length; i += 1) {
        ctx.fillStyle = '#24306b';
        roundRect(ctx, x, y - 30, boxW, 42, 8);
        ctx.fill();
        ctx.strokeStyle = COLORS.accent;
        ctx.lineWidth = 2;
        ctx.stroke();
        text(ctx, word[i], x + boxW / 2, y + 2, WORD_FONT, '#ffffff', 'center', false);
        x += boxW + 6;
      }
      // Dictionary + board feedback, right of the word.
      const inDict = word.length >= 3 && isWord(word.toLowerCase());
      const onBoard = word.length > 0 && world.lettersAvailable(word);
      const verdict = word.length < 3
        ? '…keep typing'
        : inDict && onBoard
          ? '✓ real word, letters on the board — press Enter!'
          : !inDict
            ? '✗ not a word'
            : '…letters not on the board yet';
      text(ctx, verdict, 48 + totalW + 16, y, '700 18px "Segoe UI", system-ui, sans-serif', inDict && onBoard ? COLORS.ok : !inDict && word.length >= 3 ? COLORS.danger : COLORS.muted, 'left', false);
    }
    // Message line, bottom right (below the side panel).
    if (s.messageTimer > 0 && s.message) {
      ctx.globalAlpha = Math.min(1, s.messageTimer);
      text(ctx, s.message, 1232, 700, '700 18px "Segoe UI", system-ui, sans-serif', s.messageKind === 'bad' ? COLORS.danger : s.messageKind === 'good' ? COLORS.ok : COLORS.muted, 'right');
      ctx.globalAlpha = 1;
    }
  }

  function dim() {
    ctx.fillStyle = 'rgba(4, 6, 20, 0.78)';
    ctx.fillRect(0, 0, W, H);
  }

  function drawTitle(world, best) {
    dim();
    text(ctx, 'WORDROP', 640, 190, TITLE_FONT, '#ffffff', 'center');
    text(ctx, 'Catch the rain. Spell the storm.', 640, 238, '700 26px "Segoe UI", system-ui, sans-serif', COLORS.accent, 'center');
    panel(ctx, 340, 270, 600, 210);
    const rules = [
      'Letters rain from the sky and stack up in 8 columns.',
      'Type a REAL WORD using letters on the board, press Enter.',
      'Its tiles burst away — longer words score much more.',
      'If a stack crosses the STORM LINE, the storm wins.',
      'Spell the STORM WORD (right panel) to clear the whole sky!',
    ];
    rules.forEach((line, i) => text(ctx, line, 640, 306 + i * 32, '600 19px "Segoe UI", system-ui, sans-serif', COLORS.text, 'center', false));
    text(ctx, 'Type letters  ·  Enter to play a word  ·  Backspace to fix it', 640, 520, MED_FONT, COLORS.muted, 'center');
    text(ctx, 'Click a tile to add its letter  ·  P pause  ·  M mute', 640, 552, MED_FONT, COLORS.muted, 'center');
    const blink = Math.floor(world.state.time * 2) % 2 === 0;
    if (blink) text(ctx, 'PRESS ENTER OR CLICK TO PLAY', 640, 612, '900 30px "Arial Black", "Segoe UI", system-ui, sans-serif', COLORS.golden, 'center');
    if (best > 0) text(ctx, `Best score: ${best}`, 640, 660, MED_FONT, COLORS.muted, 'center');
  }

  function drawStats(world) {
    const s = world.state;
    const acc = s.totalSubmits > 0 ? Math.round((s.validSubmits / s.totalSubmits) * 100) : 100;
    text(ctx, `Words spelled: ${s.wordsFormed}    Best word: ${s.bestWord || '—'} (${s.bestWordPoints} pts)`, 640, 400, MED_FONT, COLORS.text, 'center');
    text(ctx, `Words tried: ${s.totalSubmits}    Accuracy: ${acc}%`, 640, 436, MED_FONT, COLORS.text, 'center');
  }

  function drawOver(world, best) {
    dim();
    text(ctx, 'THE STORM WON', 640, 190, TITLE_FONT, COLORS.danger, 'center');
    text(ctx, 'A stack crossed the storm line.', 640, 238, MED_FONT, COLORS.muted, 'center');
    text(ctx, `SCORE  ${world.state.score}`, 640, 316, BIG_FONT, '#ffffff', 'center');
    text(ctx, `Best score: ${best}`, 640, 356, MED_FONT, COLORS.muted, 'center');
    drawStats(world);
    text(ctx, 'PRESS R TO TRY AGAIN', 640, 500, '900 28px "Arial Black", "Segoe UI", system-ui, sans-serif', COLORS.golden, 'center');
  }

  function drawWin(world, best) {
    dim();
    text(ctx, 'YOU BEAT THE STORM!', 640, 190, TITLE_FONT, COLORS.golden, 'center');
    text(ctx, 'All three levels cleared — every storm word spelled or outscored.', 640, 238, MED_FONT, COLORS.text, 'center');
    text(ctx, `FINAL SCORE  ${world.state.score}`, 640, 316, BIG_FONT, '#ffffff', 'center');
    text(ctx, `Best score: ${best}`, 640, 356, MED_FONT, COLORS.muted, 'center');
    drawStats(world);
    text(ctx, 'PRESS R TO PLAY AGAIN', 640, 500, '900 28px "Arial Black", "Segoe UI", system-ui, sans-serif', COLORS.golden, 'center');
  }

  function drawLevelClear(world) {
    dim();
    text(ctx, `LEVEL ${world.state.level + 1} CLEAR!`, 640, 300, TITLE_FONT, COLORS.ok, 'center');
    text(ctx, `Score ${world.state.score} — the rain falls faster now.`, 640, 360, MED_FONT, COLORS.text, 'center');
    text(ctx, `Next storm word: ${LEVELS[world.state.level + 1].stormWord}`, 640, 400, MED_FONT, COLORS.storm, 'center');
  }

  function drawPaused() {
    dim();
    text(ctx, 'PAUSED', 640, 330, TITLE_FONT, '#ffffff', 'center');
    text(ctx, 'Press P or Enter to keep playing', 640, 390, MED_FONT, COLORS.muted, 'center');
  }

  function draw(state, world, screen, best) {
    ctx.clearRect(0, 0, W, H);
    drawSky(state.time);
    drawBoard(world);
    drawHud(world);
    drawSidePanel(world);
    drawWordBar(world);
    if (screen === SCREEN_TITLE) drawTitle(world, best);
    else if (screen === SCREEN_OVER) drawOver(world, best);
    else if (screen === SCREEN_WIN) drawWin(world, best);
    else if (screen === SCREEN_LEVEL) drawLevelClear(world);
    else if (screen === SCREEN_PAUSED) drawPaused();
  }

  return { draw };
}
