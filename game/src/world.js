// Rung Runner — world.js: the game state and its rules.
// One job: hold the ladders, the clock, the score, and judge every guess.

import {
  BEST_KEY,
  HINTS_PER_LADDER,
  HINT_COST,
  LADDERS,
  PERFECT_LADDER_BONUS,
  POINTS_PER_RUNG,
  POINTS_PER_SECOND_LEFT,
  WRONG_GUESS_COST,
} from './config.js';
import { hintWord, isValidClimb, refusalReason } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** A fresh game state. `random` is only used for hint tie-breaks. */
export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    ladderIndex: 0,
    current: LADDERS[0].start.toLowerCase(),
    chain: [LADDERS[0].start.toLowerCase()],
    typed: '',
    score: 0,
    best: readBest(),
    timeLeft: LADDERS[0].seconds,
    hintsLeft: HINTS_PER_LADDER,
    wrongThisLadder: 0,
    feedback: { text: 'Type a word that changes ONE letter, then press Enter.', kind: 'info' },
    ladderResults: [],
    newBest: false,
    overReason: '',
  };

  function readBest() {
    try {
      return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
    } catch {
      return 0;
    }
  }

  function saveBest(value) {
    try {
      window.localStorage.setItem(BEST_KEY, String(value));
    } catch {
      // Storage can be off: the best score then lasts this visit only.
    }
  }

  function ladder() {
    return LADDERS[state.ladderIndex];
  }

  function target() {
    return ladder().target.toLowerCase();
  }

  function beginLadder(index) {
    state.ladderIndex = index;
    state.current = LADDERS[index].start.toLowerCase();
    state.chain = [state.current];
    state.typed = '';
    state.timeLeft = LADDERS[index].seconds;
    state.hintsLeft = HINTS_PER_LADDER;
    state.wrongThisLadder = 0;
    state.feedback = {
      text: `Climb from ${state.current.toUpperCase()} to ${target().toUpperCase()} — change one letter at a time.`,
      kind: 'info',
    };
  }

  function finishLadder(won) {
    const secondsLeft = Math.max(0, Math.ceil(state.timeLeft));
    let gained = 0;
    let note = '';
    if (won) {
      gained = secondsLeft * POINTS_PER_SECOND_LEFT;
      if (state.wrongThisLadder === 0) {
        gained += PERFECT_LADDER_BONUS;
        note = ` Perfect ladder! +${PERFECT_LADDER_BONUS}.`;
      }
      state.score += gained;
      note = `Ladder done! Time bonus +${gained}.` + note;
    } else {
      note = `Time ran out on ${ladder().name}.`;
    }
    state.ladderResults.push({
      name: ladder().name,
      rungs: state.chain.length - 1,
      won,
      words: [...state.chain],
    });
    if (state.ladderIndex + 1 < LADDERS.length) {
      beginLadder(state.ladderIndex + 1);
      state.feedback = { text: note, kind: won ? 'good' : 'bad' };
    } else {
      endGame(won ? 'You climbed all three ladders!' : note);
    }
  }

  function endGame(reason) {
    state.screen = SCREEN_OVER;
    state.overReason = reason;
    if (state.score > state.best) {
      state.best = state.score;
      state.newBest = true;
      saveBest(state.best);
    }
  }

  return {
    state,

    /** Start (or restart) a whole game from the title / game-over screen. */
    startGame() {
      state.score = 0;
      state.ladderResults = [];
      state.newBest = false;
      state.screen = SCREEN_PLAY;
      beginLadder(0);
    },

    /** One second-step of the clock, only while playing. */
    tick(dt) {
      if (state.screen !== SCREEN_PLAY) return;
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        finishLadder(false);
      }
    },

    /** Append typed letters to the current guess (capped at the word length). */
    typeLetters(letters) {
      if (state.screen !== SCREEN_PLAY) return;
      const len = state.current.length;
      for (const ch of letters) {
        if (state.typed.length < len) state.typed += ch;
      }
    },

    backspace() {
      if (state.screen !== SCREEN_PLAY) return;
      state.typed = state.typed.slice(0, -1);
    },

    /** Submit the typed word as the next rung. */
    submitGuess() {
      if (state.screen !== SCREEN_PLAY) return;
      const guess = state.typed.toLowerCase();
      state.typed = '';
      if (!guess) return;
      if (!isValidClimb(guess, state.current)) {
        state.wrongThisLadder += 1;
        state.score = Math.max(0, state.score - WRONG_GUESS_COST);
        state.feedback = { text: `${refusalReason(guess, state.current)} (−${WRONG_GUESS_COST} pts)`, kind: 'bad' };
        return;
      }
      state.current = guess;
      state.chain.push(guess);
      state.score += POINTS_PER_RUNG;
      if (guess === target()) {
        state.feedback = { text: `You reached ${target().toUpperCase()}! +${POINTS_PER_RUNG} pts.`, kind: 'good' };
        finishLadder(true);
        return;
      }
      const changed = [...guess].findIndex((ch, i) => ch !== state.chain[state.chain.length - 2][i]);
      state.feedback = {
        text: `${guess.toUpperCase()} climbs a rung! Letter ${changed + 1} changed. +${POINTS_PER_RUNG} pts.`,
        kind: 'good',
      };
    },

    /** Spend a hint: reveal one valid next word that gets closer to the top. */
    useHint() {
      if (state.screen !== SCREEN_PLAY) return;
      if (state.hintsLeft <= 0) {
        state.feedback = { text: 'No hints left on this ladder.', kind: 'bad' };
        return;
      }
      const word = hintWord(state.current, target());
      if (!word) {
        state.feedback = { text: 'No hint found — you are on your own!', kind: 'bad' };
        return;
      }
      state.hintsLeft -= 1;
      state.score = Math.max(0, state.score - HINT_COST);
      state.feedback = { text: `Hint: try ${word.toUpperCase()} (−${HINT_COST} pts).`, kind: 'info' };
    },

    pause() {
      if (state.screen === SCREEN_PLAY) state.screen = SCREEN_PAUSED;
      else if (state.screen === SCREEN_PAUSED) state.screen = SCREEN_PLAY;
    },
  };
}
