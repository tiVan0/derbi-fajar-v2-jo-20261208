// match.js — the match itself: clock, halves, goals, kickoff and full time.
export const HALF_SECONDS = 75;
export const TOTAL_SECONDS = HALF_SECONDS * 2;

export function makeMatch() {
  return {
    clock: 0,
    half: 1,
    scoreHome: 0,
    scoreAway: 0,
    phase: 'menu',
    phaseTimer: 0,
    lastScorer: null,
    goalFlash: 0,
    halftimeShown: false,
  };
}

export function matchClockText(m) {
  const total = Math.min(Math.floor(m.clock), TOTAL_SECONDS);
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function matchPhaseLabel(m) {
  if (m.phase === 'fulltime') return 'SELESAI';
  return m.half === 1 ? 'BABAK 1' : 'BABAK 2';
}

export function celebrateGoal(m, team) {
  if (team === 'home') m.scoreHome += 1;
  else m.scoreAway += 1;
  m.lastScorer = team;
  m.goalFlash = 1;
  m.phase = 'goal';
  m.phaseTimer = 0;
}

export function startKickoff(m) {
  m.phase = 'kickoff';
  m.phaseTimer = 0;
}

export function updateMatch(m, dt) {
  m.phaseTimer += dt;
  if (m.goalFlash > 0) m.goalFlash = Math.max(0, m.goalFlash - dt * 0.5);
  if (m.phase === 'kickoff' && m.phaseTimer > 1.2) {
    m.phase = 'play';
    m.phaseTimer = 0;
  } else if (m.phase === 'goal' && m.phaseTimer > 2.2) {
    m.phase = 'kickoff';
    m.phaseTimer = 0;
  } else if (m.phase === 'halftime' && m.phaseTimer > 2.5) {
    m.half = 2;
    m.phase = 'kickoff';
    m.phaseTimer = 0;
  } else if (m.phase === 'play') {
    m.clock += dt;
    if (m.clock >= HALF_SECONDS && m.half === 1 && !m.halftimeShown) {
      m.halftimeShown = true;
      m.phase = 'halftime';
      m.phaseTimer = 0;
    } else if (m.clock >= TOTAL_SECONDS) {
      m.clock = TOTAL_SECONDS;
      m.phase = 'fulltime';
      m.phaseTimer = 0;
    }
  }
}

export function resetMatch(m) {
  m.clock = 0;
  m.half = 1;
  m.scoreHome = 0;
  m.scoreAway = 0;
  m.phase = 'menu';
  m.phaseTimer = 0;
  m.lastScorer = null;
  m.goalFlash = 0;
  m.halftimeShown = false;
}
