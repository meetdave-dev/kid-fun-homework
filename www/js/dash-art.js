// Draws the run: the world sliding by, the things in the way, and the dragon galloping.
import { KINDS } from './dragon.js';
import { palette, seen } from './wardrobe.js';
import { LEG } from './dash.js';
import { paint, scene, placeOf, flyer, THEMES } from './tower-art.js';
const ink = '#2b0d16', out = `stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}">${body}</svg>`;
// One thing that grows out of the ground, 80 by 140, in the style of each place
const rock = (a, b) => `<path d="M4 138L18 70L28 84L42 4L56 62L64 50L76 138Z" fill="${a}" ${out}/><path d="M42 4L56 62L64 50L76 138H48Z" fill="${b}"/>`;
const cactus = `<path d="M40 138V22M40 94H12V58M40 78H68V42" fill="none" stroke="${ink}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 138V22M40 94H12V58M40 78H68V42" fill="none" stroke="#4fa06a" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 130V26M46 126V30" stroke="#2f6b48" stroke-width="3" stroke-dasharray="9 9"/><circle cx="40" cy="9" r="8" fill="#ff4f9a" stroke="${ink}" stroke-width="3"/>`;
const snow = `<circle cx="40" cy="106" r="32" fill="#fff" ${out}/><circle cx="40" cy="56" r="25" fill="#fff" ${out}/><path d="M22 34L26 6H54L58 34Z" fill="#a5435a" ${out}/><path d="M12 36H68" ${out}/><circle cx="31" cy="52" r="4" fill="${ink}"/><circle cx="49" cy="52" r="4" fill="${ink}"/><path d="M40 58L16 66L40 68Z" fill="#ff9d35" stroke="${ink}" stroke-width="3"/>`;
const coral = `<path d="M40 138V60M40 100Q14 96 14 54M40 84Q66 80 66 38M40 62Q36 40 42 14" fill="none" stroke="${ink}" stroke-width="27" stroke-linecap="round"/><path d="M40 138V60M40 100Q14 96 14 54M40 84Q66 80 66 38M40 62Q36 40 42 14" fill="none" stroke="#ff7f6a" stroke-width="17" stroke-linecap="round"/>`;
const pillar = `<path d="M14 138V44L26 30L36 44L48 18L66 40V138Z" fill="#8d97c9" ${out}/><path d="M48 18L66 40V138H48Z" fill="#5a6499"/><path d="M4 138V122H76V138Z" fill="#aab6e8" ${out}/>`;
const PLANT = [rock('#7a3b46', '#4d1f2b'), cactus, snow, rock('#bfe8ff', '#6fc8ff'), rock('#6b6382', '#3d3652'), coral, snow, pillar, rock('#b9ad74', '#7d7548'), rock('#c9a6ff', '#7a3fd0')];
const BALL = '<path d="M50 4Q92 8 96 48Q96 92 52 96Q8 94 4 52Q6 8 50 4Z" fill="#8a6a5c" ' + out + '/><path d="M26 30l16 12l-6 16M62 20l8 20l16 4M40 74l18 -6l12 12" fill="none" stroke="#57403a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
const bat = up => `<path d="M60 44Q36 ${up ? 2 : 84} 4 ${up ? 12 : 66}Q16 ${up ? 30 : 56} 14 48Q34 ${up ? 42 : 44} 46 60ZM60 44Q84 ${up ? 2 : 84} 116 ${up ? 12 : 66}Q104 ${up ? 30 : 56} 106 48Q86 ${up ? 42 : 44} 74 60Z" fill="#5d2580" ${out}/><path d="M44 30L46 12L58 24H62L74 12L76 30Q84 62 60 72Q36 62 44 30Z" fill="#8a3fae" ${out}/><circle cx="52" cy="40" r="7" fill="#ffe14d"/><circle cx="68" cy="40" r="7" fill="#ffe14d"/><circle cx="50" cy="41" r="3" fill="${ink}"/><circle cx="66" cy="41" r="3" fill="${ink}"/><path d="M52 55h16l-4 8l-4 -6l-4 6Z" fill="#fff"/>`;

// Runs a race in a canvas. Returns the same controls as play() in tower-art.js.
export function race(canvas, t, { art, kind, wear, egg, onEvents, onFrame }) {
  const g = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, input = { left: 0, right: 0, hold: false, press: false, fire: false, duck: false, touch: matchMedia('(pointer:coarse)').matches };
  const sit = paint(art, 480, 300), leap = egg ? sit : paint(flyer(kind, false, '', wear), 480, 240), pics = {}, pic = (key, make, w, h) => pics[key] ||= paint(make(), w, h), bits = [];
  const [, , skin, dark] = palette(KINDS.find(q => q[0] === kind) || KINDS[0], wear);
  let width = 0, height = 0, k = 1, now = 0, last = 0, left = 0, raf, paused = false, place = null, from = null, fadeAt = -9, jumped = 0, ducked = 0;
  const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1); width = r.width; height = r.height; canvas.width = width * d; canvas.height = height * d; k = Math.min(height / 480, Math.max(width / 860, .58)); g.setTransform(d, 0, 0, d, 0, 0); };
  const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(canvas); size();
  const X = x => Math.min(width * .2, 190 * k) + (x - t.x) * k, Y = y => height * (input.touch ? .66 : .74) - y * k;
  const puff = (n, c, x, y, v) => { if (!calm) for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - .5) * v, vy: Math.random() * v, t: .5, c }); };
  const sign = (text, x, y, size, back) => { const px = size * Math.max(.8, k); g.font = `800 ${px}px Lexend,sans-serif`; g.textAlign = 'center'; const w = g.measureText(text).width + px * 1.3; x = Math.max(w / 2 + 8, Math.min(width - w / 2 - 8, x)); g.fillStyle = back; g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y - px * 1.35, w, px * 1.9, px * .5); g.fill(); g.stroke(); g.fillStyle = ink; g.fillText(text, x, y); };
  const put = (im, x, y, w, h) => { if (im.ready) g.drawImage(im, X(x) - w * k / 2, Y(y + h), w * k, h * k); };
  function backdrop(z, seen) {
    const [a, b] = THEMES[z]; g.globalAlpha = seen; const sky = g.createLinearGradient(0, 0, 0, height); sky.addColorStop(0, a); sky.addColorStop(1, b); g.fillStyle = sky; g.fillRect(0, 0, width, height);
    const im = scene(z), h = Math.max(Y(0) * 1.06, width / 2.6), w = h * 2, shift = -t.x * k * .16; // slides slowly, mirrored so it never ends
    if (im.ready) for (let i = Math.floor(-shift / w); i * w + shift < width; i++) { const x = i * w + shift; g.save(); if (i & 1) { g.translate(x + w, 0); g.scale(-1, 1); } else g.translate(x, 0); g.drawImage(im, 0, Y(0) + 24 * k - h, w + 1, h); g.restore(); }
    g.globalAlpha = .45 * seen; g.fillStyle = b; g.fillRect(0, 0, width, height); g.globalAlpha = 1; // haze, so what is in the way stands out
  }
  function thing(o, z) {
    const x = t.at(o); if (X(x) > width + 120 || X(x) < -120) return;
    if (o.type === 'ball') { const im = pic('ball', () => svg(100, 100, BALL), 150, 150), r = o.w * k * .56; if (!im.ready) return; g.save(); g.translate(X(x), Y(o.h / 2)); g.rotate(calm ? 0 : -x / 27); g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); return; }
    if (o.type === 'low' || o.type === 'high') { const up = !calm && Math.sin(now * 12 + o.step) > 0; put(pic('bat' + up, () => svg(120, 90, bat(up)), 240, 180), x, o.up - 8, 84, 63); return; }
    const im = pic('plant' + z, () => svg(80, 140, PLANT[z]), 160, 280), n = { small: 1, tall: 1, pair: 2, row: 3 }[o.type], each = o.w / n;
    for (let i = 0; i < n; i++) put(im, x + (i - (n - 1) / 2) * each, -3, each * 1.15, o.h * (n > 1 && i % 2 ? .82 : 1) + 6);
  }
  function her() {
    const blink = t.safe > 0 && t.rest <= 0 && Math.sin(now * 40) > 0, run = t.on && t.rest <= 0 && !calm && !paused, beat = now * (9 + t.speed / 60), hop = run ? Math.abs(Math.sin(beat)) * 5 : 0;
    g.globalAlpha = .28; g.fillStyle = ink; g.beginPath(); g.ellipse(X(t.x), Y(0) + 3 * k, 34 * k * (1 - Math.min(.6, t.y / 260)), 6 * k, 0, 0, 7); g.fill(); g.globalAlpha = blink ? .4 : 1;
    g.save(); g.translate(X(t.x), Y(t.y + hop)); if (t.duck) g.scale(1.14, .55);
    if (!t.on && !egg) { if (leap.ready) { if (!calm) g.rotate(Math.max(-.3, Math.min(.3, -t.vy / 2200))); const w = 142 * k; g.drawImage(leap, -w * .55, -w * .46, w, w / 2); } }
    else if (sit.ready) {
      if (run && !egg) for (const [x, off] of [[-20, 0], [18, 2.4], [-8, 3.1], [27, 5.4]]) { g.globalAlpha = (blink ? .4 : 1) * seen(wear) ** 1.4; const a = Math.sin(beat + off), lift = Math.max(0, Math.cos(beat + off)) * 7; for (const [c, w] of [[ink, 12], [off > 2.5 ? dark : skin, 7]]) { g.strokeStyle = c; g.lineWidth = w * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x * k, -20 * k); g.lineTo((x + a * 13) * k, (hop - 4 - lift) * k); g.stroke(); } }
      g.globalAlpha = blink ? .4 : 1; const h = (egg ? 64 : 92) * k, w = h * 1.6; if (egg && !calm && (run || !t.on)) g.rotate(Math.sin(beat * .7) * .16); else if (run) g.rotate(Math.sin(beat) * .045);
      g.drawImage(sit, -w * (egg ? .5 : .43), -h * (run && !egg ? 1.02 : .95), w, h);
    }
    g.restore(); g.globalAlpha = 1;
  }
  function draw() {
    const z = placeOf(t.floor + 1), [, , , stone, edge] = THEMES[z]; if (z !== place) { if (place !== null && !calm) { from = place; fadeAt = now; } place = z; scene((z + 1) % THEMES.length); }
    backdrop(z, 1); const old = 1 - (now - fadeAt) / .7; if (from !== null && old > 0) backdrop(from, old);
    const ground = Y(0); g.fillStyle = stone; g.fillRect(0, ground, width, height); g.fillStyle = edge; g.fillRect(0, ground - 2 * k, width, 12 * k); g.fillStyle = ink; g.fillRect(0, ground - 4 * k, width, 3 * k); g.fillRect(0, ground + 10 * k, width, 2.5 * k);
    g.globalAlpha = .3; for (let i = Math.floor((t.x - 300) / 90); X(i * 90) < width + 60; i++) { const q = Math.abs(i * 7919 % 97); g.fillRect(X(i * 90 + q * .5), ground + (26 + q % 5 * 22) * k, (14 + q % 30) * k, 4 * k); } g.globalAlpha = 1;
    for (let n = Math.max(0, Math.floor(t.x / LEG) - 1); n <= 10 && X(n * LEG) < width + 200; n++) { // signposts, flags at the camps and a cave at the end
      const x = X(n * LEG), f = t.map.start + n, camp = n % 5 === 0; g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = 3 * k;
      if (n === 10) { g.fillStyle = stone; g.beginPath(); g.moveTo(x + 60 * k, ground); g.lineTo(x + 110 * k, ground - 210 * k); g.lineTo(x + 250 * k, ground - 290 * k); g.lineTo(x + 2000 * k, ground - 340 * k); g.lineTo(x + 2000 * k, ground); g.fill(); g.stroke(); g.fillStyle = '#160810'; g.beginPath(); g.moveTo(x + 130 * k, ground); g.quadraticCurveTo(x + 130 * k, ground - 180 * k, x + 230 * k, ground - 180 * k); g.quadraticCurveTo(x + 330 * k, ground - 180 * k, x + 330 * k, ground); g.fill(); g.fillStyle = '#ffd34d'; for (const e of [-24, 24]) { g.beginPath(); g.ellipse(x + (230 + e) * k, ground - 105 * k, 13 * k, 7 * k, e > 0 ? -.4 : .4, 0, 7); g.fill(); } g.fillStyle = ink; }
      g.fillRect(x - 3 * k, ground - 96 * k, 6 * k, 94 * k); g.fillStyle = camp ? '#35d6c0' : '#fff1dc'; g.beginPath(); g.moveTo(x, ground - 98 * k); g.lineTo(x + 58 * k, ground - 82 * k); g.lineTo(x, ground - 60 * k); g.closePath(); g.fill(); g.stroke(); g.fillStyle = ink; g.font = `800 ${16 * k}px Lexend,sans-serif`; g.textAlign = 'center'; g.fillText(f, x + 18 * k, ground - 74 * k);
    }
    for (const o of t.map.things) thing(o, z);
    for (const m of t.map.gems) if (!t.s.got.includes(m.id)) { const x = X(m.x), y = Y(m.y + (calm ? 0 : Math.sin(now * 3 + m.id) * 4)), d = 13 * k; if (x < -40 || x > width + 40) continue; for (const [c, q] of [['#fff1dc', 1], ['#35d6c0', .6]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - d * 1.2 * q); g.lineTo(x + d * q, y); g.lineTo(x, y + d * 1.2 * q); g.lineTo(x - d * q, y); g.closePath(); g.fill(); if (q === 1) { g.strokeStyle = ink; g.lineWidth = 2.5 * k; g.stroke(); } } }
    for (const p of bits) { g.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); g.fillStyle = p.c; g.beginPath(); g.arc(X(p.x), Y(p.y), 4 * k, 0, 7); g.fill(); } g.globalAlpha = 1;
    her();
    const o = t.map.things.find(o => t.at(o) > t.x + 50), near = o && t.at(o) - t.x < t.speed * 1.5, jump = input.touch ? 'Tap to jump!' : 'SPACE to jump!', low = input.touch ? 'Hold Duck!' : 'Hold DOWN to duck!'; // until she has the hang of it
    if (t.rest > 0 && t.s.energy > 0) sign('Ready?', width / 2, height * .34, 34, '#ffd34d');
    else if (near && o.type === 'high' && ducked < 3) sign(low, X(t.at(o)), Y(140), 20, '#9be8ff'); else if (near && o.type !== 'high' && jumped < 3) sign(jump, X(t.at(o)), Y(140), 20, '#ffd34d');
  }
  function frame(time) {
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, (time - last) / 1000 || 0); last = time; if (paused) return;
    left += dt; now += dt; const events = [], was = t.duck; while (left >= 1 / 120) { left -= 1 / 120; events.push(...t.step(1 / 120, input)); input.press = input.fire = false; }
    if (t.duck && !was) ducked++; if (t.on && t.rest <= 0 && Math.random() < dt * 14) puff(1, '#fff1dc', t.x - 30, 4, 90);
    for (const e of events) { if (e === 'jump') { jumped++; puff(6, '#fff1dc', t.x - 10, 4, 160); } if (e === 'land') puff(5, '#fff1dc', t.x, 4, 140); if (e === 'bump') puff(16, '#ff4f5f', t.x + 20, t.y + 30, 380); if (e === 'camp') puff(24, '#ffd34d', t.x, 60, 420); }
    for (const p of t.pops.splice(0)) puff(14, '#35d6c0', p.x, p.y, 320);
    for (const p of bits) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 500 * dt; } for (let i = bits.length; i--;) if (bits[i].t <= 0) bits.splice(i, 1);
    draw(); onFrame(); if (events.length) onEvents(events);
  }
  raf = requestAnimationFrame(frame);
  return { input, pause(v) { paused = v; Object.assign(input, { left: 0, right: 0, hold: false, press: false, fire: false, duck: false }); }, get paused() { return paused; }, stop() { cancelAnimationFrame(raf); ro.disconnect(); } };
}
