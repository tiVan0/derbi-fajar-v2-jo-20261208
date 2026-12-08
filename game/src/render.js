// render.js — the broadcast layer: scoreboard, clock, banners and hints.
import { TEAMS } from './teams.js';
import { matchClockText, matchPhaseLabel } from './match.js';
import { statsRows } from './stats.js';

export function drawScoreboard(ctx, match, levelLabel) {
  const w = 560;
  const x = (1280 - w) / 2;
  const y = 8;
  ctx.fillStyle = 'rgba(8, 10, 24, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 76, 10);
  ctx.fill();
  ctx.strokeStyle = match.goalFlash > 0 ? '#ffd23e' : 'rgba(255,255,255,0.3)';
  ctx.lineWidth = match.goalFlash > 0 ? 2.5 : 1;
  ctx.stroke();
  // Home block.
  ctx.fillStyle = TEAMS.home.shirt;
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 8, 140, 36, 5);
  ctx.fill();
  ctx.fillStyle = TEAMS.home.text;
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FAJAR', x + 78, y + 27);
  // Score, big enough to read when the screenshot is shrunk.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${match.scoreHome} - ${match.scoreAway}`, x + 280, y + 26);
  // Away block.
  ctx.fillStyle = TEAMS.away.shirt;
  ctx.beginPath();
  ctx.roundRect(x + 412, y + 8, 140, 36, 5);
  ctx.fill();
  ctx.fillStyle = TEAMS.away.text;
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SAMUDRA', x + 482, y + 27);
  // Clock + half, under the score.
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${matchClockText(match)}  ·  ${matchPhaseLabel(match)}`, x + 280, y + 52);
  // Difficulty chip, under the clock line.
  if (levelLabel) {
    ctx.fillStyle = '#9fb4d8';
    ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`DERBI FAJAR v2 · Level ${levelLabel}`, x + 280, y + 69);
  }
}

// Start screen: pick one of three difficulties (keys 1 / 2 / 3 or a click).
// MENU_CARDS holds the three card rects in canvas space for click picks.
export const MENU_CARDS = [
  { x: 190, y: 296, w: 260, h: 132, index: 0 },
  { x: 510, y: 296, w: 260, h: 132, index: 1 },
  { x: 830, y: 296, w: 260, h: 132, index: 2 },
];

export function menuCardAt(x, y) {
  for (const card of MENU_CARDS) {
    if (x >= card.x && x <= card.x + card.w && y >= card.y && y <= card.y + card.h) return card.index;
  }
  return -1;
}

export function drawMenu(ctx, levels) {
  ctx.fillStyle = 'rgba(8, 10, 24, 0.82)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 72px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('DERBI FAJAR', 640, 130);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Fajar United vs Samudra FC — 5v5, 2 × 75 detik', 640, 186);
  ctx.fillStyle = '#e8e8e8';
  ctx.font = '18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Pilih kesulitan untuk memulai — tekan 1, 2, 3 atau klik kartunya:', 640, 248);
  levels.forEach((level, i) => {
    const card = MENU_CARDS[i];
    ctx.fillStyle = i === 1 ? 'rgba(245, 166, 35, 0.92)' : 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.roundRect(card.x, card.y, card.w, card.h, 10);
    ctx.fill();
    ctx.strokeStyle = i === 1 ? '#ffd23e' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = i === 1 ? '#2b1c05' : '#ffd23e';
    ctx.font = 'bold 26px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`${i + 1} · ${level.label}`, 640 + (i - 1) * 320, card.y + 30);
    ctx.fillStyle = i === 1 ? '#2b1c05' : '#ffffff';
    ctx.font = '16px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(level.title, 640 + (i - 1) * 320, card.y + 62);
    ctx.font = '13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = i === 1 ? '#3a2a08' : '#c9ced6';
    wrapText(ctx, level.desc, 640 + (i - 1) * 320, card.y + 92, 230, 17);
  });
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Lemparan ke dalam · Tendangan sudut · Tendangan gawang · Statistik full-time · Komentator', 640, 480);
  ctx.fillStyle = '#ffffff';
  ctx.font = '15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('WASD: gerak · J: umpan · K (tahan): tembak · Shift: lari · Klik: umpan terobosan · H: panduan', 640, 520);
}

function wrapText(ctx, text, cx, y, maxW, lineH) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, cx, y + i * lineH - ((lines.length - 1) * lineH) / 2));
}

// Help overlay (H): controls plus the feature list, readable in a screenshot.
export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(8, 10, 24, 0.88)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 44px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('PANDUAN — DERBI FAJAR v2', 640, 120);
  ctx.fillStyle = '#ffffff';
  ctx.font = '21px "Segoe UI", system-ui, sans-serif';
  const rows = [
    'WASD / panah: gerak pemain yang dikontrol',
    'J: umpan ke rekan · Klik mouse: umpan terobosan ke titik itu',
    'K (tahan lalu lepas): tembak — makin lama ditahan makin keras + melambung',
    'Shift: lari cepat (pakai stamina) · P: jeda · M: suara · R: main lagi',
    '',
    'Fitur v2: lemparan ke dalam, tendangan sudut, tendangan gawang,',
    '3 level kesulitan (Santai / Standar / Derbi), statistik full-time, komentator.',
    'Game sepak bola 5v5 lengkap: 2 babak, peluit akhir, layar full-time.',
  ];
  rows.forEach((row, i) => ctx.fillText(row, 640, 190 + i * 38));
  ctx.fillStyle = '#ffd23e';
  ctx.font = '18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Tekan H lagi untuk menutup panduan', 640, 560);
}

export function drawBanner(ctx, title, sub, color = '#ffd23e') {
  ctx.fillStyle = 'rgba(8, 10, 24, 0.72)';
  ctx.fillRect(0, 268, 1280, 132);
  ctx.fillStyle = color;
  ctx.font = 'bold 64px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 640, 318);
  if (sub) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(sub, 640, 366);
  }
}

export function drawChargeMeter(ctx, charge) {
  const w = 220;
  const x = (1280 - w) / 2;
  const y = 668;
  ctx.fillStyle = 'rgba(8, 10, 24, 0.8)';
  ctx.beginPath();
  ctx.roundRect(x - 8, y - 8, w + 16, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#333';
  ctx.fillRect(x, y, w, 14);
  const fill = charge >= 0.66 ? '#ff5a3c' : charge >= 0.33 ? '#ffd23e' : '#7dd87d';
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w * Math.min(1, charge), 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TEMBAKAN — lepas untuk menendang', 640, y + 30);
}

export function drawHints(ctx, muted) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    'WASD / panah: gerak   ·   J: umpan   ·   K (tahan): tembak   ·   Shift: lari   ·   Klik: umpan terobosan   ·   H: bantuan   ·   P: jeda   ·   M: suara ' + (muted ? 'mati' : 'hidup'),
    640,
    700,
  );
}

export function drawFullTime(ctx, match, stats) {
  ctx.fillStyle = 'rgba(8, 10, 24, 0.82)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 52px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PERTANDINGAN SELESAI', 640, 168);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`FAJAR  ${match.scoreHome}  —  ${match.scoreAway}  SAMUDRA`, 640, 238);
  const winner =
    match.scoreHome > match.scoreAway
      ? 'Fajar United memenangkan Derbi Fajar!'
      : match.scoreAway > match.scoreHome
        ? 'Samudra FC memenangkan Derbi Fajar!'
        : 'Derbi Fajar berakhir imbang — kedua tim berbagi poin.';
  ctx.font = '22px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#e8e8e8';
  ctx.fillText(winner, 640, 292);
  // Full-time statistics table: label left, FAJAR value mid, SAMUDRA right.
  if (stats) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STATISTIK PERTANDINGAN', 640, 348);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(440, 366, 400, 2);
    ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#f5a623';
    ctx.fillText('FAJAR', 610, 392);
    ctx.fillStyle = '#7fb4ff';
    ctx.fillText('SAMUDRA', 730, 392);
    ctx.font = '19px "Segoe UI", system-ui, sans-serif';
    const rows = statsRows(stats);
    rows.forEach((row, i) => {
      const y = 424 + i * 32;
      ctx.fillStyle = '#c9ced6';
      ctx.textAlign = 'right';
      ctx.fillText(row[0], 560, y);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(row[1], 610, y);
      ctx.fillText(row[2], 730, y);
    });
  }
  ctx.font = '18px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('Tekan R untuk main lagi', 640, 590);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(8, 10, 24, 0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JEDA', 640, 340);
  ctx.font = '20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Tekan P untuk lanjut', 640, 392);
}
