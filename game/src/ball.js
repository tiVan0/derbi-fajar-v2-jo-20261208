// ball.js — ball physics: roll, friction, lofted shots and goal-line checks.
import { PITCH } from './pitch.js';

export function makeBall(pitch) {
  return {
    x: (pitch.left + pitch.right) / 2,
    y: (pitch.top + pitch.bottom) / 2,
    vx: 0,
    vy: 0,
    loft: 0,
    loftV: 0,
    owner: null,
    lastTouch: null,
    trail: [],
  };
}

export function resetBall(ball, pitch) {
  ball.x = (pitch.left + pitch.right) / 2;
  ball.y = (pitch.top + pitch.bottom) / 2;
  ball.vx = 0;
  ball.vy = 0;
  ball.loft = 0;
  ball.loftV = 0;
  ball.owner = null;
  ball.trail.length = 0;
}

export function kickBall(ball, dx, dy, power, loftPower = 0) {
  const len = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / len) * power;
  ball.vy = (dy / len) * power;
  ball.loftV = loftPower;
  ball.owner = null;
}

export function updateBall(ball, pitch, dt) {
  if (ball.owner) return;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.vx *= Math.pow(0.42, dt);
  ball.vy *= Math.pow(0.42, dt);
  if (Math.hypot(ball.vx, ball.vy) < 4) {
    ball.vx = 0;
    ball.vy = 0;
  }
  // Loft: a charged shot rises, then drops back to the grass.
  if (ball.loft > 0 || ball.loftV > 0) {
    ball.loft += ball.loftV * dt;
    ball.loftV -= 260 * dt;
    if (ball.loft <= 0) {
      ball.loft = 0;
      ball.loftV = 0;
    }
  }
  // Top and bottom are open: a loose ball that crosses the touchline leaves
  // the pitch for a throw-in (main.js restarts it), it never bounces back.
  if (ball.y < pitch.top - 16) {
    ball.y = pitch.top - 16;
    ball.vy = 0;
    ball.vx *= 0.5;
  }
  if (ball.y > pitch.bottom + 16) {
    ball.y = pitch.bottom + 16;
    ball.vy = 0;
    ball.vx *= 0.5;
  }
  ball.trail.push({ x: ball.x, y: ball.y, loft: ball.loft });
  if (ball.trail.length > 14) ball.trail.shift();
}

export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}

export function crossedGoalLine(ball) {
  // Returns 'home' when the ball enters the away goal (home scores), and
  // 'away' when it enters the home goal. Only counts inside the mouth.
  if (ball.loft > 26) return null;
  const inMouth = ball.y > PITCH.goalTop + 4 && ball.y < PITCH.goalBottom - 4;
  if (!inMouth) return null;
  if (ball.x > PITCH.right + 6) return 'home';
  if (ball.x < PITCH.left - 6) return 'away';
  return null;
}

export function drawBall(ctx, ball) {
  // Motion trail: a pass that travels, a shot that streaks.
  for (let i = 0; i < ball.trail.length; i++) {
    const t = ball.trail[i];
    const a = (i / ball.trail.length) * 0.28;
    ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y - t.loft, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Shadow stays on the grass while the ball itself rises.
  const shadowR = 9 - Math.min(4, ball.loft * 0.06);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 8, shadowR + 2, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // The ball: white with black patches, readable at speed — a faint halo
  // keeps it visible against either kit at a glance.
  const r = 9 + Math.min(4, ball.loft * 0.08);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y - ball.loft, r + 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y - ball.loft, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1c1c';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(ball.x - 3, ball.y - ball.loft - 2, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x + 3.5, ball.y - ball.loft + 3, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x + 1, ball.y - ball.loft - 5, 1.8, 0, Math.PI * 2);
  ctx.fill();
}
