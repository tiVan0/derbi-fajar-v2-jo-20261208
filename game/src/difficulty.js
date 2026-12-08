// difficulty.js — three difficulty levels for Derbi Fajar v2.
// The level is picked on the start screen (keys 1 / 2 / 3 or a mouse click)
// and changes how the away team plays for real: press speed, steal rate and
// goalkeeper reactions. Santai is a gentle game, Derbi is a real fight.
export const DIFFICULTY_LEVELS = [
  {
    id: 'santai',
    label: 'SANTAI',
    title: 'Santai',
    desc: 'Lawan main pelan, kiper lambat — buat pemanasan.',
    aiSpeed: 0.82,
    press: 0.8,
    steal: 0.55,
    gk: 0.85,
  },
  {
    id: 'standar',
    label: 'STANDAR',
    title: 'Standar',
    desc: 'Derbi seimbang, seperti tiket 1.',
    aiSpeed: 1.0,
    press: 1.0,
    steal: 1.0,
    gk: 1.0,
  },
  {
    id: 'derbi',
    label: 'DERBI',
    title: 'Derbi',
    desc: 'Lawan menekan cepat, kiper sigap — buat yang berani.',
    aiSpeed: 1.18,
    press: 1.28,
    steal: 1.45,
    gk: 1.2,
  },
];

export function makeDifficulty() {
  return { level: DIFFICULTY_LEVELS[1], picked: false };
}

export function pickDifficulty(difficulty, index) {
  difficulty.level = DIFFICULTY_LEVELS[index] || DIFFICULTY_LEVELS[1];
  difficulty.picked = true;
  return difficulty.level;
}

export function difficultyLabel(difficulty) {
  return difficulty.level.label;
}
