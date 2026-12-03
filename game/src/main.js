// Rung Runner — main.js: boot and the one loop.
// One job: read input every frame, advance the clock in fixed 1/60 s steps,
// and paint what is there. The game moves between title, play, paused and
// game over. ?seed=N fixes the hint tie-breaks. ?shot=start|play|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.

import { createRandom } from './random.js';
import { createWorld, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { ACTION_BACKSPACE, ACTION_CONFIRM, ACTION_HINT, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function syncScreen() {
    screen = world.state.screen;
  }

  function handleActions() {
    const actions = input.takeActions();
    const typed = input.takeTyped();
    if (typed.length > 0) world.typeLetters(typed);
    if (actions & ACTION_BACKSPACE) world.backspace();
    if (actions & ACTION_HINT) world.useHint();
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) world.pause();
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        world.startGame();
        announce('Playing. Climb from CAT to DOG.');
      } else if (screen === SCREEN_PLAY) {
        world.submitGuess();
      }
    }
    syncScreen();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      if (world.state.screen === SCREEN_PLAY) world.tick(STEP);
      accumulator -= STEP;
    }
    renderer.draw(world.state, world.state.screen);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && world.state.screen === SCREEN_PLAY) world.pause();
  });

  announce('Rung Runner. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
