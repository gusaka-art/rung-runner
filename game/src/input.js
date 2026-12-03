// Rung Runner — input.js: keyboard and mouse, turned into actions.
// One job: read what the player does; the world decides what it means.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_HINT = 4;
export const ACTION_BACKSPACE = 8;

/** Creates input on the canvas. Letters are queued as typed characters;
 *  actions are queued as bit flags and taken once per frame. */
export function createInput(canvas) {
  let actions = 0;
  const typed = [];

  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key === ' ' || key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (key === 'p' || key === 'P' || key === 'Escape') {
      actions |= ACTION_PAUSE;
    } else if (key === 'h' || key === 'H') {
      actions |= ACTION_HINT;
    } else if (key === 'Backspace') {
      actions |= ACTION_BACKSPACE;
      event.preventDefault();
    } else if (/^[a-zA-Z]$/.test(key)) {
      typed.push(key.toLowerCase());
    }
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    // The hint button lives in the top-right of the play screen.
    if (x >= 1060 && x <= 1240 && y >= 96 && y <= 148) actions |= ACTION_HINT;
    else actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeTyped() {
      return typed.splice(0, typed.length);
    },
  };
}
