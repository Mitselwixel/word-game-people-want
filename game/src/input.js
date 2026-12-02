// Keyboard + mouse input. Keyboard types letters into the current word;
// a mouse click on a tile appends that tile's letter instead.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_RESTART = 8;

export function createInput(canvas) {
  let actions = 0;
  const typed = []; // letters typed since last read, in order
  let backspaces = 0;
  let submits = 0;
  let click = null; // {x, y} in canvas pixels, consumed by main.js

  function keyDown(event) {
    const key = event.key;
    if (key >= 'a' && key <= 'z' || key >= 'A' && key <= 'Z') {
      typed.push(key.toUpperCase());
      event.preventDefault();
    } else if (key === 'Backspace') {
      backspaces += 1;
      event.preventDefault();
    } else if (key === 'Enter') {
      submits += 1;
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (key === ' ' ) {
      submits += 1;
      event.preventDefault();
    } else if (key === 'Escape' || key === 'p' || key === 'P') {
      actions |= ACTION_PAUSE;
    } else if (key === 'm' || key === 'M') {
      actions |= ACTION_MUTE;
    } else if (key === 'r' || key === 'R') {
      actions |= ACTION_RESTART;
    }
  }

  function mouseDown(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    click = {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  window.addEventListener('keydown', keyDown);
  canvas.addEventListener('mousedown', mouseDown);

  return {
    takeTyped() {
      const out = typed.splice(0, typed.length);
      return out;
    },
    takeBackspaces() {
      const n = backspaces;
      backspaces = 0;
      return n;
    },
    takeSubmits() {
      const n = submits;
      submits = 0;
      return n;
    },
    takeClick() {
      const out = click;
      click = null;
      return out;
    },
    takeActions() {
      const out = actions;
      actions = 0;
      return out;
    },
  };
}
