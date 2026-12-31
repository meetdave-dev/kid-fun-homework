// Draws the dives: rock walls, spikes, jaws, fire, spiked balls and bats.
import { DW, DH, jawGap, fireOn, fireSoon, swing } from './dive.js';
import { CAMP } from './tower.js';
const ink = '#2b0d16';
export function drawDive(g, t, { X, Y, k, now, width, height, calm, stone, edge }) {
  const line = (w = 3) => { g.strokeStyle = ink; g.lineWidth = w * k; }, poly = (...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
  for (const s of [-1, 1]) { // rock walls with a ragged edge
    const wall = s < 0 ? 0 : DW, far = s < 0 ? Math.min(0, X(0)) - 60 : Math.max(width, X(DW)) + 60; line(4); g.fillStyle = stone; g.beginPath(); g.moveTo(far, -20);
    const top = Math.floor((t.y - 700) / 70) * 70; g.lineTo(far, Y(top)); for (let y = top; y < t.y + 700; y += 70) g.lineTo(X(wall + s * (6 + (Math.abs(y) * 13 % 34))), Y(y)); g.lineTo(far, -20); g.closePath(); g.fill(); g.stroke();
  }
  for (const h of t.map.hazards) {
    const y = Y(h.y); if (y < -120 || y > height + 120) continue;
    if (h.type === 'spikes') for (const s of [-1, 1]) {
      const tip = X(h.x + s * h.gap / 2), wall = X(s < 0 ? -40 : DW + 40), n = Math.max(1, Math.round(Math.abs(tip - wall) / (34 * k))), w = (wall - tip) / n;
      line(2.5); g.fillStyle = '#fff1dc'; for (let i = 0; i < n; i++) { poly(tip + w * i, y - 8 * k, tip + w * (i + .5), y - 38 * k, tip + w * (i + 1), y - 8 * k); g.fill(); g.stroke(); poly(tip + w * i, y + 8 * k, tip + w * (i + .5), y + 32 * k, tip + w * (i + 1), y + 8 * k); g.fill(); g.stroke(); }
      poly(tip, y - 12 * k, wall, y - 12 * k, wall, y + 12 * k, tip, y + 12 * k); g.fillStyle = edge; g.fill(); g.stroke();
    }
    if (h.type === 'jaws') { const gap = jawGap(h, t.time); for (const s of [-1, 1]) { // a beast in each wall, snapping at the middle
      const m = X(h.x + s * gap), wall = X(s < 0 ? -40 : DW + 40), q = s * k; line(3);
      g.fillStyle = '#fff1dc'; for (let i = -2; i < 2; i++) { poly(m + 16 * q, y + i * 23 * k, m - 14 * q, y + (i * 23 + 11.5) * k, m + 16 * q, y + (i + 1) * 23 * k); g.fill(); g.stroke(); }
      g.fillStyle = '#8a3fae'; g.beginPath(); g.moveTo(wall, y - 34 * k); g.lineTo(m + 90 * q, y - 40 * k); g.quadraticCurveTo(m + 30 * q, y - 84 * k, m + 10 * q, y - 50 * k); g.lineTo(m + 14 * q, y + 50 * k); g.quadraticCurveTo(m + 60 * q, y + 62 * k, m + 100 * q, y + 36 * k); g.lineTo(wall, y + 34 * k); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffe14d'; g.beginPath(); g.ellipse(m + 42 * q, y - 34 * k, 13 * k, 10 * k, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(m + 38 * q, y - 33 * k, 4.5 * k, 0, 7); g.fill(); g.lineWidth = 5 * k; g.beginPath(); g.moveTo(m + 24 * q, y - 38 * k); g.lineTo(m + 60 * q, y - 52 * k); g.stroke();
    } }
    if (h.type === 'fire') {
      const s = -h.side, wall = X(h.side < 0 ? 0 : DW), q = s * k, on = fireOn(h, t.time), len = h.reach;
      if (on) for (const [c, m, a] of [['#e8452f', 1, 40], ['#ff9d35', .9, 28], ['#ffe14d', .74, 15]]) { const wob = i => calm ? 0 : Math.sin(now * 22 + i * 2) * 6; g.fillStyle = c; g.beginPath(); g.moveTo(wall + 50 * q, y - 8 * k); for (let i = 1; i < 7; i++) g.lineTo(wall + (50 + (len - 50) * m * i / 7) * q, y - (a + wob(i)) * k); g.lineTo(wall + len * m * q, y); for (let i = 6; i > 0; i--) g.lineTo(wall + (50 + (len - 50) * m * i / 7) * q, y + (a + wob(i + 3)) * k); g.lineTo(wall + 50 * q, y + 8 * k); g.closePath(); g.fill(); }
      else { g.fillStyle = '#ff9d35'; for (let i = 0; i < (fireSoon(h, t.time) ? 9 : 3); i++) { g.globalAlpha = .9; g.beginPath(); g.arc(wall + (64 + (i * 37 + now * 90) % 110) * q, y + Math.sin(i * 5 + now * 9) * 13 * k, (fireSoon(h, t.time) ? 6 : 3.5) * k, 0, 7); g.fill(); } g.globalAlpha = 1; }
      line(3); g.fillStyle = '#5c2230'; g.beginPath(); g.moveTo(wall - 40 * q, y - 48 * k); g.lineTo(wall + 26 * q, y - 46 * k); g.lineTo(wall + 72 * q, y - 18 * k); g.lineTo(wall + 48 * q, y - 6 * k); g.lineTo(wall + 48 * q, y + 8 * k); g.lineTo(wall + 66 * q, y + 20 * k); g.lineTo(wall + 20 * q, y + 42 * k); g.lineTo(wall - 40 * q, y + 42 * k); g.closePath(); g.fill(); g.stroke(); g.fillStyle = on ? '#ffe14d' : '#ff6a2a'; g.beginPath(); g.arc(wall + 24 * q, y - 24 * k, 7 * k, 0, 7); g.fill(); g.stroke();
    }
    if (h.type === 'ball') { const x = X(swing(h, t.time)), r = 38 * k; line(3); g.beginPath(); g.setLineDash([9 * k, 6 * k]); g.moveTo(X(h.x), y - 210 * k); g.lineTo(x, y); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff1dc'; for (let i = 0; i < 10; i++) { const a = i * .628 + now * .8; poly(x + Math.cos(a - .22) * r, y + Math.sin(a - .22) * r, x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5, x + Math.cos(a + .22) * r, y + Math.sin(a + .22) * r); g.fill(); g.stroke(); } g.fillStyle = '#4a4460'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#8f89ad'; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .22, 0, 7); g.fill(); }
    if (h.type === 'bat' && !t.popped.has(h.id)) { const x = X(swing(h, t.time)), f = calm ? 0 : Math.sin(now * 14) * 16 * k, r = 20 * k; line(2.5); g.fillStyle = '#c03f7c'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * r * .6, y - 4 * k); g.lineTo(x + s * 58 * k, y - 22 * k - f); g.lineTo(x + s * 48 * k, y + 4 * k - f * .4); g.lineTo(x + s * 34 * k, y - 2 * k); g.lineTo(x + s * r * .7, y + 14 * k); g.closePath(); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(x - r * .8, y - r * .5); g.lineTo(x - r * .7, y - r * 1.6); g.lineTo(x - r * .1, y - r * .9); g.lineTo(x + r * .1, y - r * .9); g.lineTo(x + r * .7, y - r * 1.6); g.lineTo(x + r * .8, y - r * .5); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(x - 7 * k, y - 3 * k, 5 * k, 0, 7); g.arc(x + 7 * k, y - 3 * k, 5 * k, 0, 7); g.fill(); g.fillStyle = ink; g.beginPath(); g.arc(x - 6 * k, y - 2 * k, 2 * k, 0, 7); g.arc(x + 6 * k, y - 2 * k, 2 * k, 0, 7); g.fill(); g.fillStyle = '#fff'; poly(x - 6 * k, y + 7 * k, x - 3 * k, y + 14 * k, x, y + 7 * k); g.fill(); poly(x, y + 7 * k, x + 3 * k, y + 14 * k, x + 6 * k, y + 7 * k); g.fill(); }
  }
  for (let f = t.map.start; f <= t.lock; f += CAMP) { // ledges to rest on, and the boss's floor
    const y = Y(t.campY(f)); if (y > height + 60 || y < -80) continue; const all = f === t.lock, x = all ? -60 : X(DW / 2 - 150), w = all ? width + 120 : 300 * k; line(3); g.fillStyle = stone;
    if (all) { g.fillRect(x, y, w, height); } else { poly(x, y, x + w, y, x + w * .86, y + 30 * k, x + w * .55, y + 62 * k, x + w * .16, y + 34 * k); g.fill(); g.stroke(); }
    g.fillStyle = edge; g.beginPath(); g.roundRect(x - 3 * k, y - 2 * k, w + 6 * k, 12 * k, 6 * k); g.fill(); g.stroke();
    const sx = X(DW / 2 - 112); g.fillStyle = ink; g.fillRect(sx - 3 * k, y - 66 * k, 6 * k, 66 * k); g.fillStyle = f <= t.s.camp ? '#35d6c0' : '#fff1dc'; line(2.5); g.beginPath(); g.roundRect(sx - 24 * k, y - 82 * k, 48 * k, 30 * k, 5 * k); g.fill(); g.stroke(); g.fillStyle = ink; g.font = `800 ${17 * k}px Lexend,sans-serif`; g.textAlign = 'center'; g.fillText(f, sx, y - 61 * k);
    if (!all) { g.fillStyle = '#fff1dc'; for (const s of [-1, 1]) { const ax = X(DW / 2 + s * 215), ay = y + 6 * k + (calm ? 0 : Math.sin(now * 5) * 6 * k); poly(ax - 16 * k, ay, ax + 16 * k, ay, ax, ay + 24 * k); g.fill(); g.stroke(); } }
  }
}
// Wings held open overhead like a parachute
export function canopy(g, k, wing, dark, sway, size = 1) { // size grows from 0, so it pops out
  g.save(); g.translate(0, -48 * k); g.rotate(sway); g.scale(size, size); g.translate(0, 48 * k); g.strokeStyle = ink; g.lineWidth = 2.5 * k; g.lineJoin = 'round';
  g.beginPath(); for (const x of [-74, -30, 30, 74]) { g.moveTo(x * k, -112 * k); g.lineTo(0, -48 * k); } g.stroke();
  g.fillStyle = wing; g.beginPath(); g.moveTo(-86 * k, -104 * k); g.quadraticCurveTo(-78 * k, -178 * k, 0, -182 * k); g.quadraticCurveTo(78 * k, -178 * k, 86 * k, -104 * k); g.quadraticCurveTo(62 * k, -128 * k, 32 * k, -110 * k); g.quadraticCurveTo(0, -134 * k, -32 * k, -110 * k); g.quadraticCurveTo(-62 * k, -128 * k, -86 * k, -104 * k); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = dark; g.lineWidth = 5 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -180 * k); g.quadraticCurveTo(-34 * k, -160 * k, -32 * k, -114 * k); g.moveTo(0, -180 * k); g.quadraticCurveTo(34 * k, -160 * k, 32 * k, -114 * k); g.stroke(); g.restore();
}
