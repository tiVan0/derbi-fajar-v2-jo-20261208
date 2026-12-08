// ai.js — team brains: pressing, support runs, marking and goalkeeping.
import { PITCH } from './pitch.js';
import { CONTROL_RADIUS } from './players.js';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function nearestTo(list, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const p of list) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return { player: best, dist: bestD };
}

function moveToward(p, x, y, speed) {
  const dx = x - p.x;
  const dy = y - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) return { x: 0, y: 0 };
  return { x: (dx / d) * speed, y: (dy / d) * speed };
}

// Goalkeeper: hold the line between the ball and the centre of the goal,
// step out when the ball is close, dive when a shot is flying at the goal.
export function goalkeeperMove(gk, ball, ownGoalX, dt, diff) {
  const d = diff || { aiSpeed: 1, gk: 1 };
  const goalY = (PITCH.top + PITCH.bottom) / 2;
  const ballDist = Math.hypot(ball.x - ownGoalX, ball.y - goalY);
  const lineX = ownGoalX + (ownGoalX < 640 ? 26 : -26);
  const t = clamp(ballDist / 520, 0, 1);
  const targetY = goalY + (ball.y - goalY) * (0.32 + 0.25 * (1 - t));
  const targetX = lineX + (640 - lineX) * 0.0 + (ball.x - lineX) * 0.06 * (1 - t);
  const shotIncoming =
    !ball.owner &&
    Math.hypot(ball.vx, ball.vy) > 260 &&
    ((ownGoalX < 640 && ball.vx < 0) || (ownGoalX > 640 && ball.vx > 0)) &&
    ballDist < 420;
  if (shotIncoming) {
    gk.dive = Math.min(1, gk.dive + dt * 5 * d.gk);
    const diveDir = ball.y >= gk.y ? 1 : -1;
    return { x: (ownGoalX < 640 ? -1 : 1) * 60, y: diveDir * 300 };
  }
  gk.dive = Math.max(0, gk.dive - dt * 2.5);
  const mv = moveToward(gk, targetX, targetY, 150 * d.aiSpeed);
  if (ballDist < 130 && !ball.owner) {
    const chase = moveToward(gk, ball.x, ball.y, 235 * d.aiSpeed);
    return { x: chase.x * 0.7 + mv.x * 0.3, y: chase.y * 0.7 + mv.y * 0.3 };
  }
  return mv;
}

// One AI step for every player the human does not control. `diff` is the
// picked difficulty level's multipliers (1.0 on Standar).
export function updateTeamAI(squad, foes, ball, controlled, dt, rng, diff) {
  const d = diff || { aiSpeed: 1, press: 1, gk: 1 };
  const myGoalX = squad[0].team === 'home' ? PITCH.left : PITCH.right;
  const attackDir = squad[0].team === 'home' ? 1 : -1;
  const ourBall = ball.owner && ball.owner.team === squad[0].team;
  const loose = !ball.owner;
  const { player: chaser, dist: chaseDist } = nearestTo(
    squad.filter((p) => p.role !== 'GK' && p !== controlled),
    ball.x,
    ball.y,
  );
  const { player: foeChaser } = nearestTo(
    foes.filter((p) => p.role !== 'GK'),
    ball.x,
    ball.y,
  );
  for (const p of squad) {
    if (p === controlled) continue;
    let move = { x: 0, y: 0 };
    if (p.role === 'GK') {
      move = goalkeeperMove(p, ball, myGoalX, dt, d);
    } else if (loose || !ourBall) {
      // Defending: the nearest outfielder presses, the rest hold a shifted shape.
      if (p === chaser && chaseDist < 460) {
        move = moveToward(p, ball.x, ball.y, 218 * d.aiSpeed * d.press);
      } else {
        const shift = clamp((ball.x - 640) / 640, -1, 1) * 60 * attackDir;
        const tx = clamp(p.home.x + shift, PITCH.left + 24, PITCH.right - 24);
        const ty = clamp(p.home.y + (ball.y - 360) * 0.22, PITCH.top + 24, PITCH.bottom - 24);
        move = moveToward(p, tx, ty, 120 * d.aiSpeed);
      }
    } else {
      // Attacking: support runs into space ahead of the ball.
      const carrier = ball.owner;
      if (p === carrier) {
        // The carrier dribbles: push toward the opponent goal, sidestepping
        // the nearest presser instead of standing still with the ball.
        const presser = foeChaser;
        const dy = presser ? (p.y <= presser.y ? -1 : 1) : 0;
        const dx = attackDir;
        const len = Math.hypot(dx, dy) || 1;
        move = { x: (dx / len) * 150 * d.aiSpeed, y: (dy / len) * 150 * d.aiSpeed };
      } else {
        const ahead = carrier.x + attackDir * 130;
        const lane = p.role === 'FW' ? ahead : carrier.x + attackDir * 60;
        const spreadY = p.home.y + (p.role === 'FW' ? (ball.y > 360 ? -70 : 70) * 0.4 : 0);
        const tx = clamp(lane + (rng() - 0.5) * 24, PITCH.left + 24, PITCH.right - 24);
        const ty = clamp(spreadY, PITCH.top + 24, PITCH.bottom - 24);
        move = moveToward(p, tx, ty, 132 * d.aiSpeed);
      }
    }
    const want = Math.hypot(move.x, move.y) > 10;
    const mx = want ? move.x / Math.hypot(move.x, move.y) : 0;
    const my = want ? move.y / Math.hypot(move.x, move.y) : 0;
    const speed = Math.hypot(move.x, move.y);
    const eff = Math.min(speed, 218 * d.aiSpeed);
    p.vx += (mx * eff - p.vx) * Math.min(1, dt * 8);
    p.vy += (my * eff - p.vy) * Math.min(1, dt * 8);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.stamina = Math.min(100, p.stamina + 8 * dt);
    if (p.x < PITCH.left + 14) p.x = PITCH.left + 14;
    if (p.x > PITCH.right - 14) p.x = PITCH.right - 14;
    if (p.y < PITCH.top + 14) p.y = PITCH.top + 14;
    if (p.y > PITCH.bottom - 14) p.y = PITCH.bottom - 14;
  }
  return { foeChaser };
}

// Pick who the human controls: nearest teammate to the ball, preferring the
// one already carrying it.
export function pickControlled(squad, ball) {
  if (ball.owner && ball.owner.team === squad[0].team) return ball.owner;
  return nearestTo(squad.filter((p) => p.role !== 'GK'), ball.x, ball.y).player;
}

export { CONTROL_RADIUS };
