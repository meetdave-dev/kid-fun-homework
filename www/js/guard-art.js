// Draws the bridge battles: the road, the hordes, the barrels, and the dragon and her babies seen from behind.
import { KINDS } from './dragon.js';
import { palette, dress, behind, veil, glint } from './wardrobe.js';
import { HALF, FAR, SEATS } from './guard.js';
import { paint, scene, placeOf, THEMES } from './tower-art.js';
const ink = '#2b0d16', both = a => `${a}<g transform="translate(200 0) scale(-1 1)">${a}</g>`, out = `stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
// A dragon from behind, 200 by 160. Wings up or down.
export function back(kind, down, wear) {
  const [, , c, d, b, w] = palette(KINDS.find(k => k[0] === kind) || KINDS[0], wear);
  const wing = down ? 'M84 84Q50 70 8 104Q12 122 8 140Q28 124 40 134Q50 116 64 124Q72 108 88 108Z' : 'M84 84Q56 24 6 18Q18 42 12 64Q34 56 42 74Q56 66 66 84Q76 88 86 104Z', bone = down ? 'M84 88Q50 74 8 104M70 84L40 132M78 88L64 122' : 'M84 86Q56 28 6 18M62 48L42 72M74 66L66 82';
  return veil(wear, `<svg viewBox="0 0 200 160">${both(`<path d="${wing}" fill="${w}" ${out}/><path d="${bone}" fill="none" stroke="${d}" stroke-width="5" stroke-linecap="round"/>`)}
  ${behind(wear, { hair: [100, 34, .62, 0], neck: [100, 66, .5, 0] })}
  ${both(`<path d="M84 124Q66 122 66 140Q74 148 88 142Z" fill="${d}" ${out}/>`)}
  <path d="M100 62Q134 66 134 104Q132 138 100 140Q68 138 66 104Q66 66 100 62Z" fill="${c}" ${out}/>
  ${both(`<path d="M86 32Q74 20 72 2Q90 8 98 26Z" fill="#fff1dc" ${out}/>`)}
  <path d="M100 18Q130 20 128 46Q124 70 100 72Q76 70 72 46Q70 20 100 18Z" fill="${c}" ${out}/>
  <path d="M100 24l8 16h-16ZM100 46l9 17h-18ZM100 72l10 19h-20ZM100 96l9 17h-18Z" fill="${b}" stroke="${d}" stroke-width="2"/>
  <path d="M90 118Q94 142 124 148Q148 152 156 138L150 134L172 126L170 148L162 144Q150 164 120 160Q84 156 82 122Z" fill="${d}" ${out}/>
  ${dress(wear, { neck: [100, 68, .5, 0], hair: [100, 22, .6, 0], hat: [100, 22, .62, 0], bag: [134, 104, .45, 0], rump: [100, 126, .8, 0], body: [106, 98, .5, 0] })}</svg>`, glint(100, 46, .9));
}
// Grumbles walking toward you, 120 by 140. Feet swap to march.
const foot = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="9" fill="${c}" ${out}/>`;
const face = (y, k, mad = '#ffe14d') => `<g transform="translate(60 ${y}) scale(${k})"><circle cx="-17" cy="0" r="13" fill="${mad}" stroke="${ink}" stroke-width="3"/><circle cx="17" cy="0" r="13" fill="${mad}" stroke="${ink}" stroke-width="3"/><circle cx="-13" cy="3" r="5" fill="${ink}"/><circle cx="13" cy="3" r="5" fill="${ink}"/><path d="M-34 -18L-5 -5M34 -18L5 -5" stroke="${ink}" stroke-width="7" stroke-linecap="round"/><path d="M-22 22Q0 12 22 22Q20 42 0 42Q-20 42 -22 22Z" fill="${ink}"/><path d="M-16 20l5 10l6 -12ZM16 20l-5 10l-6 -12Z" fill="#fff"/></g>`;
export const FOES = {
  grunt: (c, d, s) => `<svg viewBox="0 0 120 140">${foot(42, s ? 126 : 132, d)}${foot(78, s ? 132 : 126, d)}<path d="M20 74Q-2 ${s ? 50 : 62} 8 ${s ? 26 : 40}M100 74Q122 ${s ? 62 : 50} 112 ${s ? 40 : 26}" fill="none" stroke="${ink}" stroke-width="22" stroke-linecap="round"/><path d="M20 74Q-2 ${s ? 50 : 62} 8 ${s ? 26 : 40}M100 74Q122 ${s ? 62 : 50} 112 ${s ? 40 : 26}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/><path d="M34 34L24 8L50 24ZM86 34L96 8L70 24Z" fill="#fff1dc" ${out}/><path d="M60 20Q104 22 104 78Q104 126 60 126Q16 126 16 78Q16 22 60 20Z" fill="${c}" ${out}/><path d="M34 112Q60 96 86 112Q76 122 60 122Q44 122 34 112Z" fill="${d}"/>${face(62, .9)}</svg>`,
  imp: (c, d, s) => `<svg viewBox="0 0 120 140">${foot(s ? 34 : 46, 130, d)}${foot(s ? 74 : 86, 130, d)}<path d="M60 4L72 40L98 22L92 54L114 62L92 78Q96 122 60 124Q24 122 28 78L6 62L28 54L22 22L48 40Z" fill="#ff7a3c" ${out}/><path d="M36 106Q60 92 84 106Q76 118 60 118Q44 118 36 106Z" fill="#ffd34d"/>${face(70, .8, '#fff')}</svg>`,
  brute: (c, d, s) => `<svg viewBox="0 0 120 140">${foot(40, s ? 126 : 132, d)}${foot(80, s ? 132 : 126, d)}<path d="M16 62Q-8 84 8 ${s ? 112 : 100}M104 62Q128 84 112 ${s ? 100 : 112}" fill="none" stroke="${ink}" stroke-width="30" stroke-linecap="round"/><path d="M16 62Q-8 84 8 ${s ? 112 : 100}M104 62Q128 84 112 ${s ? 100 : 112}" fill="none" stroke="${d}" stroke-width="21" stroke-linecap="round"/><path d="M34 30Q4 30 6 2Q22 18 46 16ZM86 30Q116 30 114 2Q98 18 74 16Z" fill="#fff1dc" ${out}/><path d="M60 14Q110 18 110 84Q108 128 60 128Q12 128 10 84Q10 18 60 14Z" fill="${d}" ${out}/><path d="M14 92Q60 112 106 92L104 108Q60 126 16 108Z" fill="#6b3a24" ${out}/><path d="M50 98h20v18h-20Z" fill="#ffd34d" ${out}/>${face(54, 1)}<path d="M38 84l6 -18l8 16ZM82 84l-6 -18l-8 16Z" fill="#fff" stroke="${ink}" stroke-width="3"/></svg>`,
  giant: (c, d, s) => `<svg viewBox="0 0 120 140">${foot(38, s ? 126 : 132, '#3a1626')}${foot(82, s ? 132 : 126, '#3a1626')}<path d="M18 56Q-10 ${s ? 40 : 70} 6 ${s ? 16 : 104}M102 56Q130 ${s ? 70 : 40} 114 ${s ? 104 : 16}" fill="none" stroke="${ink}" stroke-width="31" stroke-linecap="round"/><path d="M18 56Q-10 ${s ? 40 : 70} 6 ${s ? 16 : 104}M102 56Q130 ${s ? 70 : 40} 114 ${s ? 104 : 16}" fill="none" stroke="#a3283f" stroke-width="22" stroke-linecap="round"/><path d="M60 10Q112 14 112 82Q110 128 60 128Q10 128 8 82Q8 14 60 10Z" fill="#a3283f" ${out}/><path d="M24 22L20 -2L40 10L60 -6L80 10L100 -2L96 22Q60 10 24 22Z" fill="#ffc21a" ${out}/><path d="M26 104Q60 84 94 104Q84 124 60 124Q36 124 26 104Z" fill="#f08a52"/><path d="M84 92l12 14M94 88l-6 20" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>${face(52, 1.15)}</svg>`
};
const BARREL = { crew: ['#3f8fe8', '#245fb0'], gem: ['#25b8a4', '#14776c'], heart: ['#ff5f8f', '#b62c5c'], boom: ['#f0912a', '#a8521a'] };
const heart = 'M0 14Q-22 -2 -12 -12Q-4 -18 0 -8Q4 -18 12 -12Q22 -2 0 14Z';
const SIGN = { crew: `<text x="80" y="76" font-size="50" font-weight="900" font-family="Lexend,Arial,sans-serif" text-anchor="middle" fill="#fff" stroke="${ink}" stroke-width="9" paint-order="stroke" stroke-linejoin="round">+1</text>`, gem: `<path d="M80 26L104 58L80 92L56 58Z" fill="#fff1dc" ${out}/><path d="M80 42L92 58L80 76Z" fill="#35d6c0"/>`, heart: `<g transform="translate(80 60) scale(2.1)"><path d="${heart}" fill="#fff" stroke="${ink}" stroke-width="2.5"/></g>`, boom: `<path d="M80 14L90 40L116 30L104 54L128 66L102 72L108 98L84 82L66 104L62 76L34 78L56 60L38 38L66 44Z" fill="#ffe14d" ${out}/>` };
export const barrel = kind => { const [c, d] = BARREL[kind]; return `<svg viewBox="0 0 160 120"><path d="M14 20Q80 4 146 20Q158 60 146 104Q80 118 14 104Q2 60 14 20Z" fill="${c}" ${out}/><path d="M10 42Q80 30 150 42M10 82Q80 92 150 82" stroke="${d}" stroke-width="4" fill="none"/><path d="M34 15Q24 60 34 109M126 15Q136 60 126 109" stroke="${ink}" stroke-width="15" fill="none"/><path d="M34 15Q24 60 34 109M126 15Q136 60 126 109" stroke="${d}" stroke-width="8" fill="none"/>${SIGN[kind]}</svg>`; };

// Runs a battle in a canvas. Returns the same controls as play() in tower-art.js.
export function battle(canvas, t, { art, kind, wear, egg, flame, onEvents, onFrame }) {
  const g = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, input = { left: 0, right: 0, hold: false, press: false, fire: false, blaze: false, touch: matchMedia('(pointer:coarse)').matches };
  const pics = {}, pic = (key, make, w, h) => pics[key] ||= paint(make(), w, h), babies = KINDS.filter(k => k[0] !== kind).map(k => k[0]);
  const me = f => egg ? pic('egg', () => art, 480, 300) : pic('me' + f, () => back(kind, f, wear), 400, 320), baby = (i, f) => pic(`b${i % babies.length}${f}`, () => back(babies[i % babies.length], f), 150, 120);
  let width = 0, height = 0, road = 1, far = .2, base = .8, now = 0, last = 0, left = 0, raf, paused = false, shake = 0, flash = 0; const bits = [], words = [];
  const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1); width = r.width; height = r.height; canvas.width = width * d; canvas.height = height * d; road = Math.min(width * .46 / HALF, height * .62 / HALF); far = height * .3; base = input.touch ? .7 : .8; g.setTransform(d, 0, 0, d, 0, 0); };
  const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(canvas); size();
  const S = z => 380 / (380 + z), X = (x, z) => width / 2 + x * road * S(z), Y = z => far + (height * base - far) * (S(z) - S(FAR)) / (1 - S(FAR)); // bigger and lower as it comes closer
  const quad = (x1, x2, z1, z2, c, edge) => { g.fillStyle = c; g.beginPath(); g.moveTo(X(x1, z1), Y(z1)); g.lineTo(X(x2, z1), Y(z1)); g.lineTo(X(x2, z2), Y(z2)); g.lineTo(X(x1, z2), Y(z2)); g.closePath(); g.fill(); if (edge) { g.strokeStyle = ink; g.lineWidth = edge; g.stroke(); } };
  const stand = (im, x, z, w, h, lift = 0) => { const k = S(z) * road; if (im.ready) g.drawImage(im, X(x, z) - w * k / 2, Y(z) - (h + lift) * k, w * k, h * k); };
  const sign = (text, x, y, px, back = '#ffd34d') => { g.font = `800 ${px}px Lexend,sans-serif`; g.textAlign = 'center'; const w = g.measureText(text).width + px * 1.3; x = Math.max(w / 2 + 8, Math.min(width - w / 2 - 8, x)); g.fillStyle = back; g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y - px * 1.4, w, px * 1.9, px * .5); g.fill(); g.stroke(); g.fillStyle = ink; g.fillText(text, x, y); };
  const boom = (x, y, n, cs, v) => { if (!calm) for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, q = v * (.3 + Math.random() * .7); bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .5, t: .7, c: cs[i % cs.length], r: 3 + Math.random() * 5 }); } };
  function draw() {
    const z = placeOf(t.start + t.now), [a, b, c, stone, edge] = THEMES[z], im = scene(z); scene((z + 1) % THEMES.length);
    g.save(); if (shake > 0 && !calm) g.translate((Math.random() - .5) * 16 * shake, (Math.random() - .5) * 16 * shake);
    const sky = g.createLinearGradient(0, 0, 0, height); sky.addColorStop(0, a); sky.addColorStop(1, b); g.fillStyle = sky; g.fillRect(-20, -20, width + 40, height + 40);
    const h = Math.max(height * .95, width / 2), w = h * 2; if (im.ready) g.drawImage(im, width / 2 - w / 2, far + height * .12 - h * .78, w, h); g.fillStyle = c; g.fillRect(-20, far + height * .12 + h * .22 - 1, width + 40, height);
    g.globalAlpha = .25; g.fillStyle = b; g.fillRect(-20, -20, width + 40, height + 40); g.globalAlpha = 1;
    // the bridge: two lanes with a gap between, and a rail on each side
    quad(-HALF - 14, HALF + 14, -230, FAR, stone, 4); quad(-HALF, HALF, -230, FAR, edge); g.globalAlpha = .42; quad(-HALF, HALF, -230, FAR, stone); g.globalAlpha = .18; for (let i = 0; i < 17; i++) { const q = i * 80 - 220; quad(-HALF, HALF, q, q + 9 + q * .01, ink); } g.globalAlpha = 1; quad(-13, 13, 210, FAR, stone, 3); quad(-6, 6, 226, FAR, ink);
    g.globalAlpha = .55; quad(-HALF, HALF, -4, 6, '#fff'); g.globalAlpha = 1; // the line to defend
    g.strokeStyle = ink; for (const s of [-1, 1]) { g.fillStyle = stone; for (let q = Math.floor(FAR / 110) * 110; q >= -220; q -= 110) { const k = S(q) * road, x = X(s * (HALF + 7), q), y = Y(q); g.lineWidth = Math.max(1, 3 * k); g.fillRect(x - 6 * k, y - 44 * k, 12 * k, 44 * k); g.strokeRect(x - 6 * k, y - 44 * k, 12 * k, 44 * k); } g.lineWidth = 3; g.beginPath(); const n = q => Y(q) - 44 * S(q) * road, m = q => 11 * S(q) * road; g.moveTo(X(s * (HALF + 7), FAR), n(FAR)); g.lineTo(X(s * (HALF + 7), -230), n(-230)); g.lineTo(X(s * (HALF + 7), -230), n(-230) + m(-230)); g.lineTo(X(s * (HALF + 7), FAR), n(FAR) + m(FAR)); g.closePath(); g.fillStyle = stone; g.fill(); g.stroke(); }
    const all = [...t.foes, ...t.barrels].filter(f => f.z < FAR).sort((p, q) => q.z - p.z), [hue, dark] = [['#8a3fae', '#5d2580'], ['#3f8a5a', '#27603c'], ['#d8506a', '#98304a'], ['#5a6fc4', '#3a4a94'], ['#b0602a', '#7a3d16'], ['#e0663a', '#a03f1e'], ['#7a55c8', '#4e3290'], ['#3fa35a', '#23703a'], ['#7a3fae', '#50257a'], ['#c03f7c', '#842452']][z];
    for (const f of all) {
      const near = Math.min(1, (FAR - f.z) / 120), hit = t.time - (f.hurt ?? -9) < .07; g.globalAlpha = near;
      if (f.kind) { const roll = calm ? 0 : Math.abs(Math.sin(now * 7 + f.z * .01)) * 4; stand(pic('k' + f.kind, () => barrel(f.kind), 320, 240), f.x, f.z, hit ? 126 : 118, hit ? 82 : 88, roll); }
      else { const s = calm ? 0 : Math.sin(now * (f.type === 'imp' ? 15 : f.type === 'giant' ? 5 : 9) + f.step) > 0 ? 1 : 0, w = f.r * 2.3, im = pic(f.type + z + s, () => FOES[f.type](hue, dark, s), f.type === 'giant' ? 300 : 150, f.type === 'giant' ? 350 : 175); stand(im, f.x, f.z, w * (hit ? 1.08 : 1), w * 1.16 * (hit ? .94 : 1), s * 4); }
      if (f.max > 4 && f.hp < f.max || f.type === 'giant') { const k = S(f.z) * road, w = Math.max(26, (f.kind ? 90 : f.r * 1.7) * k), x = X(f.x, f.z) - w / 2, y = Y(f.z) - (f.kind ? 104 : f.r * 2.3 * 1.16 + 16) * k; g.fillStyle = ink; g.fillRect(x - 2, y - 2, w + 4, 10); g.fillStyle = f.kind ? '#35d6c0' : '#ff4f5f'; g.fillRect(x, y, w * Math.max(0, f.hp / f.max), 6); }
      g.globalAlpha = 1;
    }
    for (const q of t.shots) { if (q.z === Infinity) continue; const k = S(q.z) * road, x = X(q.x, q.z), y = Y(q.z) - 34 * k, r = (q.i ? 9 : 14) * k; for (const [col, m] of [['#fff1dc', 1], [flame, .68]]) { g.fillStyle = col; g.beginPath(); g.moveTo(x - r * m, y); g.arc(x, y, r * m, Math.PI, 0); g.quadraticCurveTo(x + r * m * .7, y + r * 1.8 * m, x, y + r * 3.2 * m); g.quadraticCurveTo(x - r * m * .7, y + r * 1.8 * m, x - r * m, y); g.fill(); } }
    for (const p of bits) { g.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } g.globalAlpha = 1;
    // the crew, furthest back first, then the dragon herself
    const flap = i => !calm && Math.sin(now * (t.flame > 0 ? 16 : 9) + i * 1.7) > 0 ? 1 : 0, bob = i => calm ? 0 : Math.sin(now * 3 + i) * 5, blink = t.safe > 0 && Math.sin(now * 40) > 0, lean = calm ? 0 : t.vx / 400 * .16;
    const put = (im, i, w, h) => { const [sx, sy] = SEATS[i], k = road * .92, x = X(t.x, 0) + sx * k, y = height * (base + .06) - sy * k * .55 + bob(i); if (!im.ready) return; g.save(); g.translate(x, y); g.rotate(lean); g.drawImage(im, -w * k / 2, -h * k * .7, w * k, h * k); g.restore(); };
    for (const i of [...Array(t.crew).keys()].map(i => i + 1).sort((p, q) => SEATS[p][1] - SEATS[q][1])) put(baby(i - 1, flap(i)), i, 58, 46);
    if (blink) g.globalAlpha = .45; egg ? put(me(0), 0, 130, 81) : put(me(flap(0)), 0, 112, 90); g.globalAlpha = 1;
    for (const q of words) { g.globalAlpha = Math.min(1, q.t * 2); g.font = `900 ${q.s}px Lexend,sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = q.s * .22; g.strokeStyle = ink; g.strokeText(q.text, q.x, q.y); g.fillStyle = q.c; g.fillText(q.text, q.x, q.y); } g.globalAlpha = 1;
    if (flash > 0 && !calm) { g.globalAlpha = Math.min(.5, flash * 1.2); g.fillStyle = '#fff1dc'; g.fillRect(-20, -20, width + 40, height + 40); g.globalAlpha = 1; }
    g.restore();
    const px = Math.max(15, Math.min(24, height / 28)); if (t.rest > 0) sign(t.now % 5 ? `Wave ${t.now}` : `Wave ${t.now}: here comes a giant!`, width / 2, height * .42, px * 1.5, t.now % 5 ? '#ffd34d' : '#ff9dc6');
    else if (t.time < 9 && t.now === t.won + 1 && t.won % 5 === 0 && t.flame <= 0) sign(input.touch ? 'Hold the flame to breathe fire!' : 'Hold SPACE to breathe fire!', X(t.x, 0), height * (base - .16), px);
    else if (t.won === 0 && t.barrels[0]?.z < 700 && t.crew < 3) sign('Burst the barrels for helpers!', X(100, 300), Y(t.barrels[0].z) - 130 * S(t.barrels[0].z) * road, px, '#9be8ff');
  }
  const say = (text, x, y, c, s = 34) => words.push({ text, x, y, c, s: s * Math.max(.7, Math.min(1.2, road / 1.8)), t: 1.1 });
  function frame(time) {
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, (time - last) / 1000 || 0); last = time; if (paused) return;
    left += dt; now += dt; const events = []; while (left >= 1 / 120) { left -= 1 / 120; events.push(...t.step(1 / 120, input)); input.press = input.fire = false; }
    for (const p of t.pops.splice(0)) { const k = S(p.z) * road, x = X(p.x, p.z), y = Y(p.z) - p.r * k; boom(x, y, p.type === 'giant' ? 60 : p.barrel ? 22 : 7, p.barrel ? [BARREL[p.type][0], '#fff1dc', '#ffd34d'] : [flame, '#ffd34d', '#4a3a44'], (p.type === 'giant' ? 620 : 300) * Math.max(.35, k)); if (p.type === 'giant') say('GIANT DOWN!', width / 2, height * .36, '#ffd34d', 52); }
    const mx = X(t.x, 0), my = height * (base - .1);
    for (const e of events) { if (e === 'crew') say('+1 baby dragon!', mx, my, '#9be8ff'); if (e === 'heart') say('+1 heart!', mx, my, '#ff9dc6'); if (e === 'spark') say('+4 energy!', mx, my, '#ffd34d'); if (e === 'gem') say('+1 gem!', mx, my, '#35d6c0'); if (e === 'boom') { shake = 1; flash = .4; } if (e === 'lost') { say('A baby got scared off!', mx, my, '#fff1dc', 28); shake = .6; } if (e === 'breach') shake = 1; if (e === 'clear' || e === 'camp') say('Wave cleared!', width / 2, height * .34, '#fff', 44); }
    for (const p of bits) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 700 * dt; } for (const list of [bits, words]) for (let i = list.length; i--;) if (list[i].t <= 0) list.splice(i, 1);
    for (const q of words) { q.t -= dt; q.y -= 46 * dt; } shake = Math.max(0, shake - dt * 2.5); flash -= dt; draw(); onFrame(); if (events.length) onEvents(events);
  }
  raf = requestAnimationFrame(frame);
  return { input, pause(v) { paused = v; Object.assign(input, { left: 0, right: 0, hold: false, press: false, fire: false, blaze: false }); }, get paused() { return paused; }, stop() { cancelAnimationFrame(raf); ro.disconnect(); } };
}
