// setpieces.js — throw-ins, corners and goal kicks for Derbi Fajar v2.
// When the loose ball leaves the pitch, play stops for a set piece instead
// of bouncing off an invisible board: the taker walks to the spot, a banner
// names the restart, and the ball is played back in — by the player (J or a
// click) or on its own after a short wait.
import { PITCH } from './pitch.js';

export function makeSetPieces() {
  return {
    active: false,
    type: null, // 'throw-in' | 'corner' | 'goal-kick'
    team: null, // 'home' | 'away' — the team taking it
    timer: 0,
    spot: { x: 640, y: 360 },
    taker: null,
    done: false,
  };
}

export function setPieceLabel(type) {
  if (type === 'corner') return 'TENDANGAN SUDUT';
  if (type === 'goal-kick') return 'TENDANGAN GAWANG';
  return 'LEMPARAN KE DALAM';
}

// Where the ball is restarted, and who takes it, for each kind of restart.
export function setPieceSpot(type, team, ball, squads) {
  const attackDir = team === 'home' ? 1 : -1;
  const ownGoalX = team === 'home' ? PITCH.left : PITCH.right;
  const foeGoalX = team === 'home' ? PITCH.right : PITCH.left;
  if (type === 'corner') {
    // The corner nearest to where the ball went out, on the attacking end.
    const cornerX = foeGoalX;
    const cornerY = ball.y < (PITCH.top + PITCH.bottom) / 2 ? PITCH.top : PITCH.bottom;
    const taker = squads[team].find((p) => p.role === 'FW');
    return { x: cornerX, y: cornerY, taker, aim: { x: foeGoalX - attackDir * 190, y: 360 } };
  }
  if (type === 'goal-kick') {
    const gk = squads[team].find((p) => p.role === 'GK');
    const x = ownGoalX + attackDir * 70;
    return { x, y: 360, taker: gk, aim: { x: ownGoalX + attackDir * 520, y: 360 } };
  }
  // Throw-in: at the touchline where the ball left, taker beside the ball.
  const x = Math.max(PITCH.left + 30, Math.min(PITCH.right - 30, ball.x));
  const y = ball.y < (PITCH.top + PITCH.bottom) / 2 ? PITCH.top : PITCH.bottom;
  const taker = squads[team].find((p) => p.role === 'DF');
  return { x, y, taker, aim: { x: x + attackDir * 260, y: 360 } };
}

export function startSetPiece(sp, type, team, ball, squads) {
  const spot = setPieceSpot(type, team, ball, squads);
  sp.active = true;
  sp.type = type;
  sp.team = team;
  sp.timer = 0;
  sp.done = false;
  sp.spot = { x: spot.x, y: spot.y };
  sp.taker = spot.taker;
  sp.aim = spot.aim;
  // Freeze the ball at the spot, in the taker's feet.
  ball.owner = null;
  ball.x = spot.x;
  ball.y = spot.y;
  ball.vx = 0;
  ball.vy = 0;
  ball.loft = 0;
  ball.loftV = 0;
  ball.trail.length = 0;
  if (spot.taker) {
    spot.taker.x = type === 'goal-kick' ? spot.x : spot.x + (team === 'home' ? -22 : 22);
    spot.taker.y = spot.y;
    spot.taker.vx = 0;
    spot.taker.vy = 0;
  }
  return sp;
}

export function clearSetPiece(sp) {
  sp.active = false;
  sp.type = null;
  sp.team = null;
  sp.timer = 0;
  sp.taker = null;
  sp.done = false;
}
