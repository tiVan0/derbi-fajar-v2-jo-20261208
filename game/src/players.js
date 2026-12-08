// players.js — player movement, stamina and how each player is drawn.
import { TEAMS } from './teams.js';

export const BASE_SPEED = 165;
export const SPRINT_SPEED = 245;
export const SPRINT_DRAIN = 26;
export const STAMINA_REGEN = 13;
export const CONTROL_RADIUS = 26;

export function updatePlayer(p, move, wantSprint, dt) {
  const want = wantSprint && p.stamina > 8 && (move.x !== 0 || move.y !== 0);
  p.sprinting = want;
  if (want) p.stamina = Math.max(0, p.stamina - SPRINT_DRAIN * dt);
  else p.stamina = Math.min(100, p.stamina + STAMINA_REGEN * dt);
  const speed = want ? SPRINT_SPEED : BASE_SPEED;
  const tired = p.stamina < 25 ? 0.82 : 1;
  const len = Math.hypot(move.x, move.y) || 1;
  const tx = (move.x / len) * speed * tired;
  const ty = (move.y / len) * speed * tired;
  // Ease toward the wanted velocity so runs feel weighty, not twitchy.
  p.vx += (tx - p.vx) * Math.min(1, dt * 10);
  p.vy += (ty - p.vy) * Math.min(1, dt * 10);
  p.x += p.vx * dt;
  p.y += p.vy * dt;
}

export function clampToPitch(p, pitch, margin = 16) {
  p.x = Math.max(pitch.left + margin, Math.min(pitch.right - margin, p.x));
  p.y = Math.max(pitch.top + margin, Math.min(pitch.bottom - margin, p.y));
}

export function separatePlayers(all, pitch) {
  // Soft push-apart so players never stack on one spot.
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const a = all[i];
      const b = all[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.01 && d < 26) {
        const push = (26 - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
        clampToPitch(a, pitch);
        clampToPitch(b, pitch);
      }
    }
  }
}

export function drawPlayer(ctx, p, isControlled, time) {
  const team = TEAMS[p.team];
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 13, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Controlled-player ring, gently pulsing.
  if (isControlled) {
    const pulse = 15 + 2 * Math.sin(time / 180);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 26);
    ctx.lineTo(p.x - 6, p.y - 34);
    ctx.lineTo(p.x + 6, p.y - 34);
    ctx.closePath();
    ctx.fill();
  }
  // Dive stretch for a goalkeeper in flight.
  const stretch = p.dive > 0 ? 1 + p.dive * 0.35 : 1;
  // Kit: shirt circle, shorts band, number.
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(stretch, 1);
  ctx.fillStyle = team.shirt;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = team.shirtDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = team.shorts;
  ctx.fillRect(-7, 7, 14, 6);
  ctx.fillStyle = team.text;
  ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.number), 0, -0.5);
  ctx.restore();
  // Stamina bar under a tired player.
  if (p.stamina < 45) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(p.x - 12, p.y + 18, 24, 4);
    ctx.fillStyle = p.stamina < 20 ? '#ff5a3c' : '#ffd23e';
    ctx.fillRect(p.x - 12, p.y + 18, 24 * (p.stamina / 100), 4);
  }
}
