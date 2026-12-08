// scenes.js — staged states for screenshots: real game states, set up by ?scene=.
// Every scene is a genuine state of the v2 engine (difficulty picked, stats
// counted, commentary line set) so the screenshots show the finished game.
import { crowdCheer } from './crowd.js';
import { DIFFICULTY_LEVELS } from './difficulty.js';
import { startSetPiece } from './setpieces.js';
import { sayCommentary } from './commentary.js';

function place(squad, spots) {
  squad.forEach((p, i) => {
    p.x = spots[i][0];
    p.y = spots[i][1];
    p.vx = 0;
    p.vy = 0;
    p.stamina = 100;
    p.dive = 0;
  });
}

// Spots are [x, y] per squad member: GK, DF, DF, FW, FW.
const SPOTS = {
  playHome: [
    [128, 360],
    [330, 210],
    [330, 510],
    [560, 300],
    [700, 420],
  ],
  playAway: [
    [1152, 360],
    [950, 210],
    [950, 510],
    [760, 250],
    [820, 480],
  ],
  attackHome: [
    [128, 360],
    [480, 200],
    [470, 520],
    [880, 300],
    [985, 385],
  ],
  attackAway: [
    [1140, 360],
    [1020, 300],
    [1010, 470],
    [860, 250],
    [900, 520],
  ],
  cornerHome: [
    [128, 360],
    [640, 200],
    [640, 520],
    [1010, 300],
    [1080, 420],
  ],
  cornerAway: [
    [1130, 360],
    [1020, 300],
    [1010, 470],
    [880, 250],
    [920, 520],
  ],
};

function setLevel(game, index) {
  game.difficulty.level = DIFFICULTY_LEVELS[index];
  game.difficulty.picked = true;
}

export function applyScene(game, name) {
  const { match, home, away, ball, crowd, stats } = game;
  if (name === 'menu') {
    match.clock = 0;
    match.half = 1;
    match.scoreHome = 0;
    match.scoreAway = 0;
    match.phase = 'menu';
    match.phaseTimer = 0;
    match.halftimeShown = false;
    game.resetPositions('home');
    return;
  }
  if (name === 'play') {
    setLevel(game, 2);
    match.scoreHome = 1;
    match.scoreAway = 0;
    match.clock = 72;
    match.half = 1;
    match.phase = 'play';
    match.phaseTimer = 0;
    match.halftimeShown = false;
    place(home, SPOTS.playHome);
    place(away, SPOTS.playAway);
    ball.owner = home[4];
    ball.x = home[4].x + 16;
    ball.y = home[4].y + 6;
    ball.vx = 0;
    ball.vy = 0;
    ball.loft = 0;
    ball.trail.length = 0;
    stats.shots = { home: 3, away: 1 };
    stats.passes = { home: 11, away: 8 };
    stats.passesOk = { home: 9, away: 6 };
    stats.possession = { home: 52, away: 38 };
    sayCommentary(game.commentary, 'Fajar United menyerang dari sisi kiri!', 0);
  } else if (name === 'corner') {
    // A corner for Fajar: the taker at the arc, the box crowded, the
    // banner naming the restart and the commentator calling it.
    setLevel(game, 1);
    match.scoreHome = 1;
    match.scoreAway = 0;
    match.clock = 108;
    match.half = 2;
    match.phase = 'setpiece';
    match.phaseTimer = 0.6;
    match.halftimeShown = true;
    place(home, SPOTS.cornerHome);
    place(away, SPOTS.cornerAway);
    home[4].x = 1168;
    home[4].y = 118;
    away[0].x = 1130;
    away[0].y = 352;
    startSetPiece(game.setpieces, 'corner', 'home', ball, { home, away });
    stats.shots = { home: 4, away: 2 };
    stats.passes = { home: 16, away: 12 };
    stats.passesOk = { home: 13, away: 9 };
    stats.possession = { home: 74, away: 56 };
    stats.corners = { home: 1, away: 0 };
    sayCommentary(game.commentary, 'Tendangan sudut untuk Fajar United!', 0);
  } else if (name === 'goal') {
    setLevel(game, 2);
    match.scoreHome = 2;
    match.scoreAway = 0;
    match.clock = 126;
    match.half = 2;
    match.phase = 'goal';
    match.phaseTimer = 0.7;
    match.halftimeShown = true;
    match.lastScorer = 'home';
    match.goalFlash = 1;
    place(home, SPOTS.attackHome);
    place(away, SPOTS.attackAway);
    home[4].x = 1010;
    home[4].y = 400;
    home[3].x = 900;
    home[3].y = 330;
    away[0].x = 1150;
    away[0].y = 410;
    away[0].dive = 1;
    // The ball is in the net; the crowd is already on its feet.
    ball.owner = null;
    ball.x = 1206;
    ball.y = 360;
    ball.vx = 0;
    ball.vy = 0;
    ball.loft = 0;
    ball.trail.length = 0;
    stats.shots = { home: 5, away: 2 };
    stats.passes = { home: 19, away: 14 };
    stats.passesOk = { home: 16, away: 10 };
    stats.possession = { home: 88, away: 62 };
    stats.corners = { home: 2, away: 1 };
    sayCommentary(game.commentary, 'GOOOL! Fajar United menambah keunggulan!', 0);
    crowdCheer(crowd);
    crowd.excitement = 1;
  } else if (name === 'fulltime') {
    setLevel(game, 1);
    match.scoreHome = 2;
    match.scoreAway = 1;
    match.clock = 150;
    match.half = 2;
    match.phase = 'fulltime';
    match.phaseTimer = 0;
    match.halftimeShown = true;
    place(home, SPOTS.playHome);
    place(away, SPOTS.playAway);
    ball.owner = null;
    ball.x = 640;
    ball.y = 360;
    ball.vx = 0;
    ball.vy = 0;
    ball.loft = 0;
    ball.trail.length = 0;
    stats.shots = { home: 6, away: 4 };
    stats.passes = { home: 24, away: 19 };
    stats.passesOk = { home: 19, away: 13 };
    stats.possession = { home: 87, away: 63 };
    stats.corners = { home: 3, away: 2 };
    stats.throwIns = { home: 5, away: 4 };
    sayCommentary(game.commentary, 'Peluit akhir — Fajar United memenangkan Derbi Fajar!', 0);
  } else {
    // kickoff: a fresh match, Fajar to start.
    match.clock = 0;
    match.half = 1;
    match.scoreHome = 0;
    match.scoreAway = 0;
    match.phase = 'kickoff';
    match.phaseTimer = 0;
    match.halftimeShown = false;
    game.resetPositions('home');
  }
}
