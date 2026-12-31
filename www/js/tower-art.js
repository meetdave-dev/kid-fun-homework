// Draws the tower on a canvas, plus the original boss art.
import { W, FH, STAGE, platform, PLACES } from './tower.js';
const ink = '#2b0d16';
export const THEMES = [['#ffc56e', '#f4683f', '#c43a35', '#7a1b2c', '#ff9d55'], ['#dff4ff', '#7fc4ea', '#5a9cc9', '#2f5f8f', '#ffffff'], ['#9ff0d8', '#149a9e', '#0f7580', '#0b4c5c', '#ffd98a'], ['#aab6e8', '#4a5ba6', '#34427f', '#232c5c', '#ffe14d'], ['#5b2a63', '#25102f', '#8c3f78', '#4d1f55', '#ffd34d']]; // sky top, sky low, far wall, stone, edge
export const placeOf = f => Math.floor(Math.max(0, f - 1) / STAGE) % PLACES.length;

const eyes = (y, gap, c) => `<path d="M${150 - gap - 22} ${y - 12}L${150 - gap + 16} ${y + 4}L${150 - gap - 16} ${y + 12}Z M${150 + gap + 22} ${y - 12}L${150 + gap - 16} ${y + 4}L${150 + gap + 16} ${y + 12}Z" fill="${c}"/>`;
const teeth = (x, y, n, w, h) => Array.from({ length: n }, (_, i) => `<path d="M${x + i * w} ${y}h${w}l${-w / 2} ${h}Z"/>`).join('');
const ART = [
  `<path d="M30 270L18 170L58 96L110 40L190 34L246 92L284 168L270 270Z" fill="#5c2230"/><path d="M190 34L246 92L284 168L270 270H200Q250 150 190 34Z" fill="#3a1220"/><path d="M58 96L110 40L122 74L84 120ZM190 34L246 92L214 112L176 72Z" fill="#7a3040"/><path d="M70 160L104 196L92 236M226 150L200 186L222 240M146 60L156 88L142 104" stroke="#ff9d35" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${eyes(130, 36, '#ffd34d')}<path d="M82 176H218L204 232H96Z" fill="#ff6a2a"/><path d="M100 214H200L196 232H104Z" fill="#ffd34d"/><g fill="#3a1220">${teeth(84, 176, 6, 22, 22)}</g>`,
  `<path d="M40 272Q10 150 70 90Q100 40 150 40T230 90Q290 150 260 272L236 250L212 274L182 250L150 276L118 250L88 274L64 250Z" fill="#e6f6ff"/><path d="M200 60Q290 130 260 272L236 250L212 274Q250 160 200 60Z" fill="#a5d3ec"/><path d="M82 92Q40 70 34 14Q74 40 108 60ZM218 92Q260 70 266 14Q226 40 192 60Z" fill="#4d8fbd"/><path d="M92 120Q150 86 208 120Q222 190 150 208Q78 190 92 120Z" fill="#5a9cc9"/>${eyes(136, 30, '#fff')}<path d="M112 168H188Q180 194 150 194T112 168Z" fill="#17344f"/><g fill="#fff">${teeth(114, 168, 6, 12, 13)}</g>`,
  `<g fill="none" stroke="#5c2a78" stroke-width="26" stroke-linecap="round"><path d="M96 190Q40 200 36 250Q34 276 12 262"/><path d="M204 190Q260 200 264 250Q266 276 288 262"/><path d="M120 210Q104 250 70 272"/><path d="M180 210Q196 250 230 272"/><path d="M150 210V268"/></g><path d="M150 18C236 18 250 110 232 168Q214 222 150 222T68 168C50 110 64 18 150 18Z" fill="#8a3fae"/><path d="M168 20C240 34 250 110 232 168Q214 222 150 222Q236 160 168 20Z" fill="#6b2c8c"/><circle cx="108" cy="62" r="10" fill="#b36bd4"/><circle cx="136" cy="44" r="6" fill="#b36bd4"/><circle cx="196" cy="70" r="8" fill="#b36bd4"/>${eyes(122, 36, '#9ff0d8')}<path d="M104 164Q150 146 196 164Q186 204 150 204T104 164Z" fill="${ink}"/><g fill="#fff1dc">${teeth(114, 159, 6, 12, 14)}</g>`,
  `<path d="M60 200Q6 190 22 140Q30 104 72 108Q78 46 142 44Q196 30 220 84Q282 82 284 138Q290 196 232 200Z" fill="#4b5688"/><path d="M220 84Q282 82 284 138Q290 196 232 200H150Q250 180 220 84Z" fill="#323b66"/><path d="M96 196L64 240H92L70 284L128 226H102L122 196ZM206 196L184 232H206L196 276L246 222H222L236 196Z" fill="#ffe14d"/>${eyes(122, 38, '#ffe14d')}<path d="M98 158Q150 138 202 158Q190 190 150 184T98 158Z" fill="#161b38"/><g fill="#fff1dc">${teeth(112, 153, 7, 11, 13)}</g>`,
  `<path d="M52 276L70 176L36 150L78 120L222 120L264 150L230 176L248 276Z" fill="#33204a"/><path d="M222 120L264 150L230 176L248 276H170Z" fill="#1f1230"/><path d="M92 128L86 66L150 24L214 66L208 128L150 160Z" fill="#7d6aa8"/><path d="M150 24L214 66L208 128L150 160Z" fill="#594a82"/><path d="M150 24Q132 -8 168 2Q204 -2 226 30Q186 16 150 24Z" fill="#ffd34d"/><path d="M100 84L142 98V118L104 108ZM200 84L158 98V118L196 108Z" fill="#12081c"/><path d="M110 92L136 101L114 102ZM190 92L164 101L186 102Z" fill="#ff5a7a"/><path d="M150 176L176 206L150 250L124 206Z" fill="#ffd34d"/><path d="M150 188L164 206L150 232Z" fill="#fff1dc"/>`];
export const boss = (n, hurt) => `<svg class="boss ${hurt ? 'hurt' : ''}" viewBox="0 -12 300 304" aria-hidden="true"><ellipse cx="150" cy="278" rx="126" ry="12" fill="${ink}" opacity=".35"/><g>${ART[n % ART.length]}</g></svg>`;

const image = svg => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" ')); return i; };
// Runs the game in a canvas. Returns the controls and stop().
export function play(canvas, tower, { art, egg, onEvents, onFrame }) {
  const g = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const up = image(art), down = image(art.replaceAll('class="flap"', 'transform="rotate(-48 206 164)"'));
  const input = { left: false, right: false, hold: false, press: false }, bits = [];
  let cam = tower.y, last = 0, left = 0, raf, paused = false, wing = 0, width = 0, height = 0, k = 1;
  const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); width = r.width; height = r.height; canvas.width = width * d; canvas.height = height * d; k = Math.min(width / W, height / 520); g.setTransform(d, 0, 0, d, 0, 0); };
  const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(canvas); size();
  const puff = (n, c, vy) => { if (!calm) for (let i = 0; i < n; i++) bits.push({ x: tower.x, y: tower.y + 8, vx: (Math.random() - .5) * 190, vy: Math.random() * vy, t: .5, c }); };
  function draw() {
    const f = Math.max(0, tower.y / FH), [a, b, far, stone, edge] = THEMES[placeOf(Math.max(1, Math.round(f)))];
    const sky = g.createLinearGradient(0, 0, 0, height); sky.addColorStop(0, a); sky.addColorStop(1, b); g.fillStyle = sky; g.fillRect(0, 0, width, height);
    const ox = (width - W * k) / 2, Y = y => height * .66 - (y - cam) * k, X = x => ox + x * k;
    g.fillStyle = far; g.globalAlpha = .45; // far spires drift slowly past
    for (let i = -1; i < width / 190 + 1; i++) { const h = 170 + (i * 97 % 90 + 90) % 90, y = height - h + (cam * .06) % 130; g.beginPath(); g.moveTo(i * 190 + 20, height); g.lineTo(i * 190 + 34, y); g.lineTo(i * 190 + 80, y - 70); g.lineTo(i * 190 + 126, y); g.lineTo(i * 190 + 140, height); g.fill(); }
    g.globalAlpha = .3; g.fillRect(ox, 0, W * k, height); g.globalAlpha = 1;
    const brick = 55; g.fillStyle = far; g.globalAlpha = .35; // back wall
    for (let y = Math.floor((cam - 300) / brick) * brick; y < cam + 700; y += brick) { const n = Math.round(y / brick); g.fillRect(X((n * 131 % 380 + 380) % 380 + 20), Y(y), 58 * k, 5 * k); g.fillRect(X((n * 211 % 400 + 400) % 400), Y(y + 26), 40 * k, 5 * k); }
    g.globalAlpha = 1; g.fillStyle = stone; g.fillRect(ox - 26 * k, 0, 26 * k, height); g.fillRect(ox + W * k, 0, 26 * k, height);
    g.fillStyle = edge; for (let y = Math.floor((cam - 400) / 160) * 160; y < cam + 800; y += 160) { g.fillRect(ox - 30 * k, Y(y), 34 * k, 9 * k); g.fillRect(ox + W * k - 4 * k, Y(y), 34 * k, 9 * k); }
    for (let n = Math.max(0, Math.floor(cam / FH) - 4); n < cam / FH + 7; n++) {
      if (n > tower.lock || tower.gone(n)) continue;
      const p = platform(n), shake = tower.crumbled.has(n) && !calm ? Math.sin(tower.time * 70) * 2 : 0, x = X(tower.px(p) - p.w / 2 + shake), y = Y(n * FH), w = p.w * k;
      if (n === 0) { g.fillStyle = stone; g.fillRect(0, y, width, height); }
      g.fillStyle = ink; g.beginPath(); g.roundRect(x - 2, y - 2, w + 4, 22 * k + 4, 7 * k); g.fill();
      g.fillStyle = p.type === 'crumble' ? '#a8683c' : stone; g.beginPath(); g.roundRect(x, y, w, 22 * k, 6 * k); g.fill();
      g.fillStyle = p.type === 'moving' ? '#35d6c0' : p.type === 'spring' ? '#ff4f9a' : p.type === 'crumble' ? '#e8b078' : edge; g.beginPath(); g.roundRect(x, y, w, 8 * k, 5 * k); g.fill();
      if (p.type === 'crumble') { g.strokeStyle = ink; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(x + w * .3, y); g.lineTo(x + w * .38, y + 12 * k); g.lineTo(x + w * .32, y + 22 * k); g.moveTo(x + w * .7, y); g.lineTo(x + w * .62, y + 22 * k); g.stroke(); }
      if (p.type === 'spring') { g.fillStyle = '#ff4f9a'; g.beginPath(); g.ellipse(x + w / 2, y, w * .3, 9 * k, 0, Math.PI, 0); g.fill(); }
      if (p.type === 'camp' && n) { g.fillStyle = ink; g.fillRect(X(40), Y(n * FH + 58), 4 * k, 58 * k); g.fillStyle = n <= tower.s.camp ? '#35d6c0' : '#fff1dc'; g.beginPath(); g.moveTo(X(44), Y(n * FH + 58)); g.lineTo(X(98), Y(n * FH + 46)); g.lineTo(X(44), Y(n * FH + 30)); g.fill(); g.fillStyle = ink; g.font = `800 ${14 * k}px Lexend,sans-serif`; g.textAlign = 'left'; g.fillText(n, X(49), Y(n * FH + 39)); }
      if (tower.gemAt(n)) { const gx = X(tower.px(p)), gy = Y(n * FH + 32 + Math.sin(tower.time * 3 + n) * 3), r = 11 * k; g.fillStyle = '#fff1dc'; g.strokeStyle = ink; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(gx, gy - r * 1.2); g.lineTo(gx + r, gy); g.lineTo(gx, gy + r * 1.2); g.lineTo(gx - r, gy); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#35d6c0'; g.beginPath(); g.moveTo(gx, gy - r * .7); g.lineTo(gx + r * .6, gy); g.lineTo(gx, gy + r * .7); g.fill(); }
    }
    for (const p of bits) { g.globalAlpha = Math.max(0, p.t * 2); g.fillStyle = p.c; g.fillRect(X(p.x) - 3 * k, Y(p.y) - 3 * k, 6 * k, 6 * k); } g.globalAlpha = 1;
    const air = tower.on === null, flapping = wing > 0 || (air && input.hold && tower.vy < 0 && Math.sin(tower.time * 22) > 0), pic = flapping ? down : up, h = (egg ? 60 : 92) * k, w = h * 1.6;
    if (pic.complete && pic.naturalWidth) { g.save(); g.translate(X(tower.x), Y(tower.y)); g.scale(tower.face, 1); if (air && !calm) g.rotate(Math.max(-.3, Math.min(.3, -tower.vy / 2200))); g.drawImage(pic, -w * (egg ? .417 : .43), -h * .95, w, h); g.restore(); }
  }
  function frame(now) {
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (paused) return;
    left += dt; const events = [];
    while (left >= 1 / 120) { left -= 1 / 120; events.push(...tower.step(1 / 120, input)); input.press = false; }
    for (const e of events) { if (e === 'flap' || e === 'jump') { wing = .16; puff(5, '#fff1dc', 60); } if (e === 'gem') puff(12, '#35d6c0', 200); if (e === 'camp' || e === 'spring') puff(16, '#ffd34d', 260); }
    wing -= dt; for (const p of bits) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 400 * dt; } while (bits.length && bits[0].t <= 0) bits.shift();
    cam += (Math.max(tower.y, FH * .6) - cam) * Math.min(1, dt * 6); draw(); onFrame(); if (events.length) onEvents(events);
  }
  raf = requestAnimationFrame(frame);
  return { input, pause(v) { paused = v; Object.assign(input, { left: false, right: false, hold: false, press: false }); }, get paused() { return paused; }, stop() { cancelAnimationFrame(raf); ro.disconnect(); } };
}
