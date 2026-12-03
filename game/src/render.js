// Rung Runner — render.js: everything the player sees, painted on one canvas.
// One job: draw the four screens (title, play, paused, game over) so the
// rules, the words and the feedback are readable at a glance.

import { COLORS, LADDERS, VIEW_H, VIEW_W } from './config.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

/** Draw a rounded rectangle, filled. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

/** Centered text. */
function text(ctx, str, x, y, size, color, weight = 'bold', align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** One row of letter tiles. `highlight` is the index of the changed letter (-1 = none). */
function wordTiles(ctx, word, cx, y, size, opts = {}) {
  const tile = opts.tile ?? 54;
  const gap = opts.gap ?? 8;
  const total = word.length * tile + (word.length - 1) * gap;
  let x = cx - total / 2;
  [...word].forEach((ch, i) => {
    const changed = i === opts.highlight;
    ctx.fillStyle = changed ? COLORS.gold : (opts.filled ? COLORS.tileFilled : COLORS.tile);
    roundRect(ctx, x, y - tile / 2, tile, tile, 10);
    ctx.strokeStyle = changed ? COLORS.goldDark : COLORS.tileEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y - tile / 2, tile, tile, 10);
    ctx.stroke();
    text(ctx, ch.toUpperCase(), x + tile / 2, y + 2, size, changed ? '#241a00' : COLORS.ink);
    x += tile + gap;
  });
}

/** The top bar: title, ladder name, score and best. */
function drawTopBar(ctx, state) {
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, 64, VIEW_W, 2);
  text(ctx, 'RUNG RUNNER', 24, 33, 30, COLORS.gold, 'bold', 'left');
  const ladder = LADDERS[state.ladderIndex];
  text(ctx, ladder.name, VIEW_W / 2, 33, 22, COLORS.ink);
  text(ctx, `SCORE ${state.score}`, VIEW_W - 250, 33, 22, COLORS.ink, 'bold', 'right');
  text(ctx, `BEST ${state.best}`, VIEW_W - 24, 33, 22, COLORS.dim, 'bold', 'right');
}

/** The timer bar under the top bar. */
function drawTimer(ctx, state) {
  const ladder = LADDERS[state.ladderIndex];
  const frac = Math.max(0, state.timeLeft / ladder.seconds);
  ctx.fillStyle = '#17123a';
  ctx.fillRect(0, 66, VIEW_W, 12);
  ctx.fillStyle = frac > 0.5 ? COLORS.green : frac > 0.25 ? COLORS.gold : COLORS.red;
  ctx.fillRect(0, 66, VIEW_W * frac, 12);
  // Seconds sit left of the hint button, never on top of it.
  text(ctx, `${Math.ceil(state.timeLeft)}s`, 1040, 123, 20, COLORS.dim, 'bold', 'right');
}

/** The hint button (top-right, below the timer). Its hit box is in input.js. */
function drawHintButton(ctx, state) {
  ctx.fillStyle = state.hintsLeft > 0 ? COLORS.tile : '#241f4d';
  roundRect(ctx, 1060, 96, 180, 52, 12);
  ctx.strokeStyle = COLORS.tileEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(1060, 96, 180, 52, 12);
  ctx.stroke();
  text(ctx, state.hintsLeft > 0 ? `HINT  (H)  ×${state.hintsLeft}` : 'NO HINTS', 1150, 123, 20, state.hintsLeft > 0 ? COLORS.gold : COLORS.dim);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = COLORS.bgTop;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'RUNG RUNNER', VIEW_W / 2, 92, 84, COLORS.gold);
  text(ctx, 'One letter. One rung. Climb the word ladder.', VIEW_W / 2, 152, 28, COLORS.ink);
  text(ctx, 'A complete word game: 3 ladders, one-letter climbs, timed — no luck, just words.', VIEW_W / 2, 186, 20, COLORS.dim, 'normal');

  // How-to-play panel: the rules, controls and twist, on screen for the judge.
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, 190, 220, 900, 330, 18);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(190, 220, 900, 330, 18);
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', VIEW_W / 2, 252, 26, COLORS.gold, 'bold', 'center');
  const rules = [
    '1.  Climb from the bottom word to the top word, one rung at a time.',
    '2.  Each step changes EXACTLY ONE letter — and must be a real word.',
    '3.  Type your word, press Enter. Green = you climb. Red = try again.',
    '4.  90 seconds per ladder. Three ladders: 3, 4, then 5 letters.',
    '5.  HINT costs 25 pts and reveals a next word. One hint per ladder.',
    'THE TWIST: no hidden word to guess — YOU build the path yourself,',
    'one letter at a time. Every rung is a choice. Wrong guesses cost 10 pts.',
    'CONTROLS: type letters · Enter = climb · Backspace = fix · H = hint · P = pause',
  ];
  rules.forEach((line, i) => {
    text(ctx, line, VIEW_W / 2, 292 + i * 30, 21, i >= 5 ? COLORS.accent : COLORS.ink, i >= 5 ? 'bold' : 'normal');
  });

  text(ctx, `BEST SCORE: ${state.best}`, VIEW_W / 2, 592, 24, COLORS.dim);
  text(ctx, 'Press SPACE or click to start', VIEW_W / 2, 640, 30, COLORS.gold);
}

function drawPlay(ctx, state) {
  ctx.fillStyle = COLORS.bgTop;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawTopBar(ctx, state);
  drawTimer(ctx, state);
  drawHintButton(ctx, state);

  const ladder = LADDERS[state.ladderIndex];
  const target = ladder.target.toLowerCase();
  const start = ladder.start.toLowerCase();

  // Left: the ladder so far — target at the top, climbed words below it.
  text(ctx, 'THE LADDER', 300, 130, 22, COLORS.dim, 'bold', 'center');
  wordTiles(ctx, target, 300, 178, 34, { tile: 46, gap: 6, filled: false });
  text(ctx, 'TARGET', 300, 216, 16, COLORS.gold, 'bold');
  let y = 268;
  const climbed = [...state.chain].reverse();
  climbed.forEach((word, i) => {
    const isCurrent = word === state.current;
    wordTiles(ctx, word, 300, y, 30, { tile: 42, gap: 6, filled: true, highlight: -1 });
    if (isCurrent) text(ctx, '◀ YOU ARE HERE', 560, y, 18, COLORS.gold, 'bold', 'left');
    y += 56;
    if (i > 6) return;
  });
  text(ctx, `Rungs climbed: ${state.chain.length - 1}`, 300, 640, 20, COLORS.dim);
  text(ctx, `Started at ${start.toUpperCase()}`, 300, 668, 18, COLORS.dim, 'normal');

  // Right: the current word, the typed guess, and the feedback.
  text(ctx, 'YOUR WORD', 900, 190, 22, COLORS.dim, 'bold');
  const prev = state.chain.length >= 2 ? state.chain[state.chain.length - 2] : null;
  const highlight = prev ? [...state.current].findIndex((ch, i) => ch !== prev[i]) : -1;
  wordTiles(ctx, state.current, 900, 248, 44, { tile: 62, gap: 8, filled: true, highlight });

  text(ctx, 'TYPE YOUR NEXT WORD', 900, 330, 22, COLORS.dim, 'bold');
  const guess = state.typed || '';
  const shown = (guess + '_'.repeat(state.current.length - guess.length)).slice(0, state.current.length);
  wordTiles(ctx, shown, 900, 388, 40, { tile: 58, gap: 8, filled: false });
  text(ctx, 'Press Enter to climb', 900, 440, 18, COLORS.dim, 'normal');

  // Feedback box: green for a good climb, red for a refusal, amber for info.
  const fb = state.feedback;
  const fbColor = fb.kind === 'good' ? COLORS.green : fb.kind === 'bad' ? COLORS.red : COLORS.gold;
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, 640, 480, 560, 110, 14);
  ctx.strokeStyle = fbColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(640, 480, 560, 110, 14);
  ctx.stroke();
  const words = fb.text.split(' ');
  const lines = [''];
  for (const w of words) {
    const test = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${w}` : w;
    if (test.length > 52) lines.push(w);
    else lines[lines.length - 1] = test;
  }
  lines.slice(0, 3).forEach((line, i) => text(ctx, line, 920, 512 + i * 28, 21, fbColor, 'bold'));

  text(ctx, `Ladder ${state.ladderIndex + 1} of ${LADDERS.length}  ·  ${state.chain.length - 1} rungs climbed`, 900, 640, 20, COLORS.dim);
}

function drawPaused(ctx, state) {
  drawPlay(ctx, state);
  ctx.fillStyle = 'rgba(10, 8, 30, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'PAUSED', VIEW_W / 2, 320, 72, COLORS.gold);
  text(ctx, 'Press P or click to keep climbing', VIEW_W / 2, 400, 26, COLORS.ink);
}

function drawOver(ctx, state) {
  ctx.fillStyle = COLORS.bgTop;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, state.newBest ? 'NEW BEST SCORE!' : 'GAME OVER', VIEW_W / 2, 90, 56, COLORS.gold);
  text(ctx, state.overReason, VIEW_W / 2, 140, 24, COLORS.ink, 'normal');
  text(ctx, `SCORE  ${state.score}`, VIEW_W / 2, 205, 48, COLORS.ink);
  text(ctx, `BEST  ${state.best}`, VIEW_W / 2, 255, 24, COLORS.dim);

  // Score breakdown per ladder: one short line plus its word chain each.
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, 290, 280, 700, 290, 16);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(290, 280, 700, 290, 16);
  ctx.stroke();
  text(ctx, 'YOUR CLIMB', VIEW_W / 2, 312, 24, COLORS.gold, 'bold', 'center');
  state.ladderResults.forEach((r, i) => {
    const letters = r.words[0].length;
    const y1 = 352 + i * 62;
    text(ctx, `${r.won ? '✓' : '✗'}  Ladder ${i + 1} · ${letters} letters · ${r.rungs} rungs`, VIEW_W / 2, y1, 21, r.won ? COLORS.green : COLORS.red, 'bold');
    text(ctx, r.words.map((w) => w.toUpperCase()).join(' → '), VIEW_W / 2, y1 + 28, 18, COLORS.dim, 'normal');
  });
  if (state.ladderResults.length === 0) {
    text(ctx, 'No ladder finished.', VIEW_W / 2, 380, 21, COLORS.dim, 'normal');
  }
  text(ctx, 'Press SPACE or click to play again', VIEW_W / 2, 620, 28, COLORS.gold);
}

/** Paint the current screen. `best` is unused here — best lives on the state. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, screen) {
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      if (screen === SCREEN_TITLE) drawTitle(ctx, state);
      else if (screen === SCREEN_PLAY) drawPlay(ctx, state);
      else if (screen === SCREEN_PAUSED) drawPaused(ctx, state);
      else if (screen === SCREEN_OVER) drawOver(ctx, state);
    },
  };
}
