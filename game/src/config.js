// Rung Runner — one-letter word-ladder climbing game.
// config.js: every number and string the other modules share. One job: constants.

/** Canvas size the game is drawn at (scaled by CSS to fit the window). */
export const VIEW_W = 1280;
export const VIEW_H = 720;

/** Seconds on the clock for each ladder. */
export const LADDER_SECONDS = 90;

/** Points for each rung climbed. */
export const POINTS_PER_RUNG = 100;
/** Bonus per second left when a ladder is finished. */
export const POINTS_PER_SECOND_LEFT = 2;
/** Bonus for finishing a ladder with no wrong guesses. */
export const PERFECT_LADDER_BONUS = 50;
/** Points lost on a wrong guess (score never goes below zero). */
export const WRONG_GUESS_COST = 10;
/** Points lost when the hint reveals a next word. */
export const HINT_COST = 25;
/** One hint per ladder. */
export const HINTS_PER_LADDER = 1;

/** localStorage key for the best score. */
export const BEST_KEY = 'rung-runner-best';

/** The three ladders of one game, in order. */
export const LADDERS = [
  { name: 'Ladder 1 — Three letters', start: 'CAT', target: 'DOG', seconds: LADDER_SECONDS },
  { name: 'Ladder 2 — Four letters', start: 'COLD', target: 'WARM', seconds: LADDER_SECONDS },
  { name: 'Ladder 3 — Five letters', start: 'PLANT', target: 'FRESH', seconds: LADDER_SECONDS },
];

/** Palette: deep indigo night, warm amber rungs, green for good, red for wrong. */
export const COLORS = {
  bgTop: '#1b1740',
  bgBottom: '#0d0b24',
  panel: '#262052',
  panelEdge: '#4a3f8f',
  ink: '#f4f1ff',
  dim: '#b7b0e0',
  gold: '#ffc53d',
  goldDark: '#e09e00',
  green: '#4ade80',
  greenDark: '#15803d',
  red: '#f87171',
  redDark: '#b91c1c',
  tile: '#2e2766',
  tileEdge: '#6b5fc7',
  tileFilled: '#3b2f7a',
  accent: '#7dd3fc',
};
