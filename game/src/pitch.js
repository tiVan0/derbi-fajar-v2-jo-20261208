// pitch.js — draws the dawn pitch: stripes, markings, goals, floodlight glow.
// The whole pitch is rendered once into an offscreen layer (renderPitchLayer)
// so the game loop only blits it: redrawing gradients and lines every frame
// cost ~170 ms a frame under software rendering.
export const PITCH = {
  left: 90,
  top: 92,
  right: 1190,
  bottom: 628,
  goalTop: 288,
  goalBottom: 432,
  goalDepth: 34,
};

export function pitchWidth() {
  return PITCH.right - PITCH.left;
}

export function pitchHeight() {
  return PITCH.bottom - PITCH.top;
}

export function pitchCenter() {
  return { x: (PITCH.left + PITCH.right) / 2, y: (PITCH.top + PITCH.bottom) / 2 };
}

export function renderPitchLayer() {
  const layer = document.createElement('canvas');
  layer.width = 1280;
  layer.height = 720;
  const ctx = layer.getContext('2d');
  drawPitch(ctx);
  return layer;
}

function drawPitch(ctx) {
  const { left, top, right, bottom, goalTop, goalBottom, goalDepth } = PITCH;
  const w = right - left;
  const h = bottom - top;

  // Dawn sky glow above the stands.
  const sky = ctx.createLinearGradient(0, 0, 0, 92);
  sky.addColorStop(0, '#1c2340');
  sky.addColorStop(0.55, '#59353a');
  sky.addColorStop(1, '#c96a2e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 92);

  // Mowing stripes, alternating greens.
  const stripes = 11;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f9e4f' : '#2a8f47';
    ctx.fillRect(left + (w / stripes) * i, top, w / stripes + 1, h);
  }

  // Floodlight beams from the two towers, visible cones of light over the pitch.
  for (const [tx, dir] of [
    [60, 1],
    [1220, -1],
  ]) {
    const beam = ctx.createLinearGradient(tx, 16, 640, 360);
    beam.addColorStop(0, 'rgba(255, 240, 200, 0.20)');
    beam.addColorStop(1, 'rgba(255, 240, 200, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(tx - 14, 16);
    ctx.lineTo(tx + 14, 16);
    ctx.lineTo(640 + dir * 260, 360);
    ctx.lineTo(640 - dir * 260, 360);
    ctx.closePath();
    ctx.fill();
  }

  // Soft floodlight glow, fixed: it is baked into the static layer.
  const light = ctx.createRadialGradient(640, 360, 60, 640, 360, 720);
  light.addColorStop(0, 'rgba(255, 236, 180, 0.12)');
  light.addColorStop(1, 'rgba(255, 236, 180, 0)');
  ctx.fillStyle = light;
  ctx.fillRect(left, top, w, h);

  // Touchline.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(left, top, w, h);

  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo((left + right) / 2, top);
  ctx.lineTo((left + right) / 2, bottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc((left + right) / 2, (top + bottom) / 2, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc((left + right) / 2, (top + bottom) / 2, 5, 0, Math.PI * 2);
  ctx.fill();

  // Penalty areas, six-yard boxes, spots and arcs, both ends.
  for (const side of [1, -1]) {
    const gx = side === 1 ? left : right;
    const dir = side === 1 ? 1 : -1;
    ctx.strokeRect(Math.min(gx, gx + dir * 150), top + 108, 150, h - 216);
    ctx.strokeRect(Math.min(gx, gx + dir * 62), top + 178, 62, h - 356);
    ctx.beginPath();
    ctx.arc(gx + dir * 108, (top + bottom) / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(gx + dir * 150, (top + bottom) / 2, 88, side === 1 ? -0.93 : Math.PI - 0.93, side === 1 ? 0.93 : Math.PI + 0.93);
    ctx.stroke();
  }

  // Corner arcs.
  for (const [cx, cy, a0, a1] of [
    [left, top, 0, Math.PI / 2],
    [right, top, Math.PI / 2, Math.PI],
    [right, bottom, Math.PI, Math.PI * 1.5],
    [left, bottom, Math.PI * 1.5, Math.PI * 2],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 18, a0, a1);
    ctx.stroke();
  }

  // Goals: posts, net, and a lit mouth.
  for (const side of [1, -1]) {
    const gx = side === 1 ? left : right;
    const nx = side === 1 ? gx - goalDepth : gx;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.fillRect(nx, goalTop, goalDepth, goalBottom - goalTop);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    for (let x = nx + 6; x < nx + goalDepth; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, goalTop);
      ctx.lineTo(x, goalBottom);
      ctx.stroke();
    }
    for (let y = goalTop + 8; y < goalBottom; y += 9) {
      ctx.beginPath();
      ctx.moveTo(nx, y);
      ctx.lineTo(nx + goalDepth, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(gx, goalTop);
    ctx.lineTo(gx, goalBottom);
    ctx.stroke();
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath();
    ctx.arc(gx, goalTop, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(gx, goalBottom, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}
