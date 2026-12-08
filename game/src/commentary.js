// commentary.js — a short text commentator for Derbi Fajar v2.
// One line at a time, above the pitch: kick-off, chances, set pieces and
// goals, so the match reads like a broadcast even in a still screenshot.
export function makeCommentary() {
  return { lines: [], lastAt: -99 };
}

export function sayCommentary(c, text, now) {
  c.lines.push({ text, at: now });
  if (c.lines.length > 3) c.lines.shift();
  c.lastAt = now;
}

export function latestCommentary(c) {
  if (c.lines.length === 0) return null;
  return c.lines[c.lines.length - 1];
}

export function drawCommentary(ctx, c, now) {
  const line = latestCommentary(c);
  if (!line) return;
  const age = now / 1000 - line.at;
  const alpha = age > 6 ? 0.55 : 0.92;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(8, 10, 24, 0.82)';
  ctx.beginPath();
  ctx.roundRect(280, 630, 720, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('KOMENTATOR', 294, 646);
  ctx.fillStyle = '#ffffff';
  ctx.font = '15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(line.text, 398, 646);
  ctx.globalAlpha = 1;
}
