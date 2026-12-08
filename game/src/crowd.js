// crowd.js — the stands: a crowd that reacts, and goal confetti.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCrowd() {
  const rng = mulberry32(20261207);
  const dots = [];
  const colors = ['#f5a623', '#2e86de', '#e8e8e8', '#ffd23e', '#ff8a5c', '#7fd4ff', '#c9ced6'];
  for (let i = 0; i < 420; i++) {
    const top = rng() < 0.5;
    dots.push({
      x: 24 + rng() * 1232,
      y: top ? 10 + rng() * 72 : 640 + rng() * 68,
      r: 3 + rng() * 2.4,
      color: colors[Math.floor(rng() * colors.length)],
      phase: rng() * Math.PI * 2,
      speed: 0.6 + rng() * 0.9,
    });
  }
  return { dots, excitement: 0, confetti: [] };
}

export function crowdCheer(crowd) {
  crowd.excitement = 1;
  const rng = mulberry32((Math.random() * 1e9) | 0);
  const colors = ['#f5a623', '#2e86de', '#ffffff', '#ffd23e', '#ff5a3c'];
  for (let i = 0; i < 130; i++) {
    crowd.confetti.push({
      x: 340 + rng() * 600,
      y: 120 + rng() * 120,
      vx: (rng() - 0.5) * 90,
      vy: 40 + rng() * 120,
      size: 4 + rng() * 5,
      color: colors[Math.floor(rng() * colors.length)],
      rot: rng() * Math.PI * 2,
      vr: (rng() - 0.5) * 8,
      life: 1,
    });
  }
}

export function updateCrowd(crowd, dt) {
  crowd.excitement = Math.max(0, crowd.excitement - dt * 0.35);
  for (const c of crowd.confetti) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vy += 60 * dt;
    c.rot += c.vr * dt;
    c.life -= dt * 0.45;
  }
  crowd.confetti = crowd.confetti.filter((c) => c.life > 0 && c.y < 740);
}

export function renderStandsLayer(crowd) {
  // The stands are static, so they are baked once into a transparent layer:
  // the dawn sky from the pitch layer glows through the top tier.
  const layer = document.createElement('canvas');
  layer.width = 1280;
  layer.height = 720;
  const ctx = layer.getContext('2d');
  ctx.fillStyle = 'rgba(20, 26, 46, 0.55)';
  ctx.fillRect(0, 0, 1280, 92);
  ctx.fillStyle = '#141a2e';
  ctx.fillRect(0, 628, 1280, 92);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, 88, 1280, 4);
  ctx.fillRect(0, 628, 1280, 4);
  for (const d of crowd.dots) {
    ctx.fillStyle = d.color;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Floodlight towers in the corners of the stands.
  for (const x of [60, 1220]) {
    ctx.fillStyle = '#2c3550';
    ctx.fillRect(x - 4, 18, 8, 60);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, 16, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 233, 168, 0.25)';
    ctx.beginPath();
    ctx.arc(x, 16, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stadium name banners on both stands, clear of the scoreboard and the
  // commentary bar, so the ground reads in a screenshot.
  ctx.fillStyle = 'rgba(8, 10, 24, 0.72)';
  ctx.beginPath();
  ctx.roundRect(100, 26, 250, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★ STADION FAJAR ★', 225, 47);
  ctx.fillStyle = 'rgba(8, 10, 24, 0.72)';
  ctx.beginPath();
  ctx.roundRect(36, 662, 240, 28, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(1004, 662, 240, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('DERBI FAJAR', 156, 677);
  ctx.fillText('FAJAR vs SAMUDRA', 1124, 677);
  return layer;
}

export function drawCrowdDynamic(ctx, crowd, time) {
  // When the crowd is excited, a spread of fans jumps; otherwise the baked
  // layer already shows them sitting still.
  if (crowd.excitement > 0.05) {
    for (let i = 0; i < crowd.dots.length; i += 3) {
      const d = crowd.dots[i];
      const bob = Math.sin(time / 140 + d.phase) * crowd.excitement * 7 * d.speed;
      if (bob < 1) continue;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y - bob, d.r + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Confetti over the pitch after a goal.
  for (const c of crowd.confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.globalAlpha = Math.max(0, c.life);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
