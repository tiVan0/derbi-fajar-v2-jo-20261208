// teams.js — the two clubs of Derbi Fajar: names, kits and 5v5 shapes.
export const TEAMS = {
  home: {
    id: 'home',
    name: 'FAJAR',
    fullName: 'Fajar United',
    short: 'FJR',
    shirt: '#f5a623',
    shirtDark: '#c47f10',
    shorts: '#232a3d',
    socks: '#f5a623',
    text: '#2b1c05',
    attackDir: 1,
  },
  away: {
    id: 'away',
    name: 'SAMUDRA',
    fullName: 'Samudra FC',
    short: 'SMD',
    shirt: '#2e86de',
    shirtDark: '#1c5da8',
    shorts: '#f2f2f2',
    socks: '#2e86de',
    text: '#ffffff',
    attackDir: -1,
  },
};

// 5v5 shape: goalkeeper, two defenders, two forwards. x is 0..1 across the pitch
// from the team's own goal, y is 0..1 down the pitch.
export const FORMATION = [
  { role: 'GK', x: 0.045, y: 0.5 },
  { role: 'DF', x: 0.22, y: 0.28 },
  { role: 'DF', x: 0.22, y: 0.72 },
  { role: 'FW', x: 0.42, y: 0.32 },
  { role: 'FW', x: 0.42, y: 0.68 },
];

export function makeSquad(team, pitch) {
  const dir = team.attackDir;
  const cx = (pitch.left + pitch.right) / 2;
  const cy = (pitch.top + pitch.bottom) / 2;
  const hw = (pitch.right - pitch.left) / 2;
  const hh = (pitch.bottom - pitch.top) / 2;
  return FORMATION.map((slot, i) => {
    const fx = dir === 1 ? slot.x : 1 - slot.x;
    return {
      id: `${team.id}-${i}`,
      team: team.id,
      role: slot.role,
      number: i + 1,
      home: { x: cx + (fx - 0.5) * 2 * hw * 0.92, y: cy + (slot.y - 0.5) * 2 * hh * 0.92 },
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      stamina: 100,
      sprinting: false,
      hasBall: false,
      dive: 0,
    };
  });
}
