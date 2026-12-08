// stats.js — full-time match statistics for Derbi Fajar v2.
// Shots, completed passes and possession are counted live as the match runs,
// then shown on the full-time screen so the match can be read at a glance.
export function makeStats() {
  return {
    shots: { home: 0, away: 0 },
    passes: { home: 0, away: 0 },
    passesOk: { home: 0, away: 0 },
    possession: { home: 0, away: 0 },
    corners: { home: 0, away: 0 },
    throwIns: { home: 0, away: 0 },
  };
}

export function recordShot(stats, team) {
  stats.shots[team] += 1;
}

export function recordPass(stats, team) {
  stats.passes[team] += 1;
}

export function recordPassOk(stats, team) {
  stats.passesOk[team] += 1;
}

export function recordSetPiece(stats, type, team) {
  if (type === 'corner') stats.corners[team] += 1;
  if (type === 'throw-in') stats.throwIns[team] += 1;
}

export function updatePossession(stats, ownerTeam, dt) {
  if (ownerTeam === 'home' || ownerTeam === 'away') stats.possession[ownerTeam] += dt;
}

export function possessionPct(stats, team) {
  const total = stats.possession.home + stats.possession.away;
  if (total <= 0) return 50;
  return Math.round((stats.possession[team] / total) * 100);
}

export function passPct(stats, team) {
  if (stats.passes[team] <= 0) return 100;
  return Math.round((stats.passesOk[team] / stats.passes[team]) * 100);
}

// Rows for the full-time screen: [label, home value, away value].
export function statsRows(stats) {
  return [
    ['Tembakan', String(stats.shots.home), String(stats.shots.away)],
    ['Umpan sukses', `${stats.passesOk.home}/${stats.passes.home}`, `${stats.passesOk.away}/${stats.passes.away}`],
    ['Penguasaan bola', `${possessionPct(stats, 'home')}%`, `${possessionPct(stats, 'away')}%`],
    ['Tendangan sudut', String(stats.corners.home), String(stats.corners.away)],
    ['Lemparan ke dalam', String(stats.throwIns.home), String(stats.throwIns.away)],
  ];
}
