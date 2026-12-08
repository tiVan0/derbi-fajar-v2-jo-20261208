// input.js — keyboard and mouse: move, pass, charged shot, sprint, pause.
export function makeInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouse: { x: 640, y: 360, clicked: false, clickX: 0, clickY: 0 },
    shootHeld: 0,
    shootCharging: false,
  };
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) input.pressed.add(e.code);
    input.keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
  });
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1280;
    const y = ((e.clientY - rect.top) / rect.height) * 720;
    input.mouse.x = x;
    input.mouse.y = y;
    input.mouse.clicked = true;
    input.mouse.clickX = x;
    input.mouse.clickY = y;
  });
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = ((e.clientX - rect.left) / rect.width) * 1280;
    input.mouse.y = ((e.clientY - rect.top) / rect.height) * 720;
  });
  return input;
}

export function moveVector(input) {
  let x = 0;
  let y = 0;
  if (input.keys.has('KeyA') || input.keys.has('ArrowLeft')) x -= 1;
  if (input.keys.has('KeyD') || input.keys.has('ArrowRight')) x += 1;
  if (input.keys.has('KeyW') || input.keys.has('ArrowUp')) y -= 1;
  if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) y += 1;
  return { x, y };
}

export function wantSprint(input) {
  return input.keys.has('ShiftLeft') || input.keys.has('ShiftRight');
}

export function wantPass(input) {
  return input.pressed.has('KeyJ') || input.pressed.has('KeyZ');
}

export function shootKeyDown(input) {
  return input.keys.has('KeyK') || input.keys.has('KeyX') || input.keys.has('Space');
}

export function shootReleased(input) {
  return input.pressed.has('KeyK') || input.pressed.has('KeyX') || input.pressed.has('Space');
}

export function wantPause(input) {
  return input.pressed.has('KeyP') || input.pressed.has('Escape');
}

export function wantRestart(input) {
  return input.pressed.has('KeyR') || input.pressed.has('Enter');
}

export function wantMute(input) {
  return input.pressed.has('KeyM');
}

export function wantHelp(input) {
  return input.pressed.has('KeyH');
}

// Difficulty pick on the start screen: Digit1 / Digit2 / Digit3, or -1.
export function wantDifficulty(input) {
  if (input.pressed.has('Digit1') || input.pressed.has('Numpad1')) return 0;
  if (input.pressed.has('Digit2') || input.pressed.has('Numpad2')) return 1;
  if (input.pressed.has('Digit3') || input.pressed.has('Numpad3')) return 2;
  return -1;
}

export function endFrame(input) {
  input.pressed.clear();
  input.mouse.clicked = false;
}
