// Rung Runner — shots.js: stage a fixed scene for a screenshot.
// One job: put the game into a known state for ?shot=start|play|end, so the
// screenshots show the title screen, a round in progress, and the end screen.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

/** Stage `name` on the world and return which screen to paint. */
export function stageShot(name, world) {
  const state = world.state;
  if (name === 'start') {
    state.screen = SCREEN_TITLE;
    return { screen: SCREEN_TITLE };
  }
  if (name === 'end') {
    // A finished game: two ladders climbed, the third lost on time.
    world.startGame();
    state.score = 740;
    state.best = 740;
    state.ladderResults = [
      { name: 'Ladder 1 — Three letters', rungs: 3, won: true, words: ['cat', 'cot', 'dot', 'dog'] },
      { name: 'Ladder 2 — Four letters', rungs: 4, won: true, words: ['cold', 'cord', 'word', 'ward', 'warm'] },
      { name: 'Ladder 3 — Five letters', rungs: 2, won: false, words: ['plant', 'plank', 'flank'] },
    ];
    state.screen = SCREEN_OVER;
    state.overReason = 'Time ran out on Ladder 3 — Five letters.';
    state.newBest = true;
    return { screen: SCREEN_OVER };
  }
  // 'play': mid-ladder two, two rungs climbed, a good guess just landed.
  world.startGame();
  state.ladderIndex = 1;
  state.current = 'word';
  state.chain = ['cold', 'cord', 'word'];
  state.score = 215;
  state.timeLeft = 61;
  state.hintsLeft = 1;
  state.wrongThisLadder = 1;
  state.typed = 'war';
  state.feedback = { text: 'WORD climbs a rung! Letter 2 changed. +100 pts.', kind: 'good' };
  state.screen = SCREEN_PLAY;
  return { screen: SCREEN_PLAY };
}
