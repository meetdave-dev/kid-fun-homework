// Draws the tower on a canvas, plus the original boss art.
import { W, FH, STAGE, row, PLACES } from './tower.js';
import { drawDive, drawGulper, wingBar, canopy } from './dive-art.js';
import { KINDS, dragon } from './dragon.js';
import { palette, dress, behind } from './wardrobe.js';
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
// The super boss: horns, six eyes and far too many teeth. Colors change each week: body, shade, glow, throat
const DREAD = [['#2d1b52', '#170b30', '#ff3355', '#c01048'], ['#38424f', '#1a212b', '#5dffd0', '#0f7f72'], ['#4a1218', '#22060a', '#ffb52e', '#ff5a1f'], ['#141a3d', '#080b20', '#b98cff', '#5a2bc0']];
export function superBoss(n, state = '') {
  const [c, d, e, t] = DREAD[n % 4], both = f => f + `<g transform="matrix(-1 0 0 1 400 0)">${f}</g>`, eye = (x, y, w, h, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M${-w} 0Q0 ${-h} ${w} 0Q0 ${h} ${-w} 0Z" fill="${e}"/><path d="M0 ${-h * .5}L${w * .13} 0L0 ${h * .5}L${-w * .13} 0Z" fill="#000"/></g>`;
  return `<svg class="boss dread ${state}" viewBox="0 -10 400 330" aria-hidden="true"><g>${both(`<path d="M128 96C60 92 14 52 22 -8C48 34 92 44 150 52Z" fill="${d}"/><path d="M34 26L52 18M52 46L68 34M78 62L90 47" stroke="${e}" stroke-width="4" opacity=".55"/><path d="M96 130L40 116L78 152L26 168L84 190Z" fill="${d}"/>`)}
  <path d="M200 26C262 26 306 66 314 128C322 178 316 232 284 270C262 296 232 306 200 306S138 296 116 270C84 232 78 178 86 128C94 66 138 26 200 26Z" fill="${c}"/><path d="M200 26C262 26 306 66 314 128C322 178 316 232 284 270C262 296 232 306 200 306C264 250 268 100 200 26Z" fill="${d}" opacity=".7"/>
  <path d="M200 -4L182 40L200 60L218 40ZM166 8L156 46L176 52ZM234 8L244 46L224 52Z" fill="${d}"/>
  <g class="glow">${both(eye(150, 112, 36, 27, 17) + eye(120, 152, 15, 13, 24) + eye(172, 74, 13, 12, 12))}</g>
  ${both(`<path d="M104 88L190 124L184 134L100 104Z" fill="${d}"/><path d="M100 176L88 204L104 222M116 262L132 246" stroke="${e}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`)}<path d="M190 140L184 156L196 152ZM210 140L216 156L204 152Z" fill="#000"/>
  <path class="maw" d="M96 172Q200 146 304 172Q308 290 200 296Q92 290 96 172Z" fill="#0a0208"/><path d="M134 218Q200 196 266 218Q256 282 200 284Q144 282 134 218Z" fill="${t}"/><path d="M160 236Q200 222 240 236Q230 274 200 275Q170 274 160 236Z" fill="${e}" opacity=".85"/>
  <g fill="#fff1dc" stroke="#0a0208" stroke-width="2">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const x = 112 + i * 22, y = 160 + (i - 4) ** 2 * .75, h = [30, 22, 34, 52, 24][Math.abs(4 - i)]; return `<path d="M${x - 11} ${y}L${x} ${y + h}L${x + 11} ${y}Z"/>`; }).join('')}${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = 134 + i * 22, y = 293 - (i - 3) ** 2 * 3.4, h = [24, 38, 22, 28][Math.abs(3 - i)]; return `<path d="M${x - 11} ${y}L${x} ${y - h}L${x + 11} ${y}Z"/>`; }).join('')}</g>
  ${both([0, 1, 2].map(i => `<path d="M${36 + i * 27} 318Q${28 + i * 27} 268 ${50 + i * 27} 262Q${68 + i * 27} 270 ${60 + i * 27} 318Z" fill="${c}" stroke="${d}" stroke-width="3"/><path d="M${40 + i * 27} 296L${47 + i * 27} 322L${57 + i * 27} 296Z" fill="#fff1dc"/>`).join(''))}</g></svg>`;
}
export const boss = (n, state = '') => `<svg class="boss ${state}" viewBox="0 -12 300 304" aria-hidden="true"><ellipse cx="150" cy="278" rx="126" ry="12" fill="${ink}" opacity=".35"/><g>${ART[n % ART.length]}</g></svg>`;


// A dragon in flight, wings up or down. Pass one color for a silhouette.
export function flyer(kind, down, flat, wear) {
  const [, , c, d, b, w] = palette(KINDS.find(k => k[0] === kind) || KINDS[0], wear), q = x => flat || x;
  const wing = down ? 'M196 98Q176 158 118 190Q150 172 162 166Q182 184 214 178Q212 158 214 150Q234 158 254 146Q240 122 242 98Z' : 'M190 92Q170 30 92 4Q140 24 146 44Q172 34 188 46Q196 28 226 20Q222 40 232 48Q246 36 268 34Q246 62 244 92Z';
  return `<svg viewBox="0 0 400 200"><path d="${wing}" transform="translate(26 ${down ? 2 : -4})" fill="${q(d)}"/>${flat ? '' : behind(wear, [318, 92, .56, -12])}<path d="M10 92L44 70L40 88Q96 108 152 92Q210 74 268 82Q300 78 318 60L322 40L336 54L352 54Q376 58 386 72Q382 82 362 82L344 86Q326 108 290 116Q240 136 176 122Q100 124 42 100L30 116Z" fill="${q(c)}"/>
  <path d="M344 86Q326 108 290 116Q240 136 176 122Q240 116 280 100Q312 92 326 78Z" fill="${q(b)}"/><path d="M322 44Q302 34 292 14Q318 24 338 50Z" fill="${q('#fff1dc')}"/><path d="M210 124l-20 22l26 -8l4 -14ZM262 118l-14 24l24 -12Z" fill="${q(d)}"/><path d="M120 97l12 -16l8 15ZM156 90l12 -17l8 14ZM276 80l8 -17l10 12Z" fill="${q(w)}"/>
  <path d="${wing}" fill="${q(w)}"/>${flat ? '' : `<path d="${down ? 'M212 100Q196 150 118 190M218 100L214 178M228 100L254 146' : 'M212 90Q176 36 92 4M218 90L226 20M228 90L268 34'}" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M346 62l16 3l-10 8Z" fill="#ffe27a"/><circle cx="356" cy="67" r="2.5" fill="${ink}"/>`}${dress(wear, { neck: [308, 92, .62, -22], face: [352, 66, .62, 6], hat: [338, 53, .72, 8], tail: [26, 92, .78, -20] })}</svg>`;
}
const at = (svg, x, y, w, h, flip) => `<g transform="translate(${flip ? x + w : x} ${y}) scale(${flip ? -1 : 1} 1)">${svg.replace('<svg ', `<svg width="${w}" height="${h}" `)}</g>`;
const egg = (x, y, r, c, d) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.3}" fill="${c}"/><path d="M${x} ${y - r * 1.3}A${r} ${r * 1.3} 0 0 1 ${x} ${y + r * 1.3}Q${x + r * .7} ${y} ${x} ${y - r * 1.3}Z" fill="${d}"/><circle cx="${x - r * .35}" cy="${y - r * .3}" r="${r * .2}" fill="${d}"/>`;
const spots = (n, f) => Array.from({ length: n }, (_, i) => f(i * 397 % 1400, i * 211 % 480, i)).join('');
// One painted backdrop for each part of the tower, 1400 by 700
const SCENES = [
  () => `<circle cx="1080" cy="170" r="90" fill="#ffe9a8"/><path d="M0 470L160 360L300 450L420 380L560 480L1400 420V700H0Z" fill="#f08a52"/><path d="M360 700L600 230L660 214L720 236L960 700Z" fill="#9c2f36"/><path d="M660 214L720 236L960 700H760Z" fill="#7a1b2c"/><path d="M600 230L660 214L720 236L700 262Q690 330 716 380Q690 420 706 500L680 470Q676 380 654 330Q650 420 630 470Q640 360 628 290L612 262Z" fill="#ffc23a"/><path d="M640 200Q600 150 640 110Q610 60 680 40Q740 20 760 70Q820 80 790 130Q800 180 720 196Z" fill="#7a3b46" opacity=".5"/><path d="M0 600Q160 500 330 560T700 600T1080 540T1400 600V700H0Z" fill="#5c1626"/>${at(dragon('cinder', 3, true), 60, 280, 440, 275)}${at(dragon('dusk', 3), 1010, 330, 340, 212, true)}<path d="M560 606q90 -30 200 0q-20 34 -100 34t-100 -34Z" fill="#3a1220"/>${egg(620, 590, 24, '#35d6c0', '#0f8f94')}${egg(664, 582, 27, '#ffd34d', '#d98a1f')}${egg(710, 592, 23, '#ff4f9a', '#a92760')}`,
  () => `<path d="M0 120Q300 20 620 120T1400 90V190Q1000 230 700 190T0 230Z" fill="#8ff0d0" opacity=".45"/><path d="M0 240Q360 140 760 240T1400 210V270Q900 320 600 280T0 320Z" fill="#b9a6ff" opacity=".4"/><path d="M0 520L200 270L340 440L520 210L720 470L900 300L1060 460L1240 260L1400 480V700H0Z" fill="#8dc3e2"/><path d="M200 270L262 346L220 336L190 360L152 330ZM520 210L596 308L548 296L510 330L452 294ZM900 300L958 358L904 350L852 360ZM1240 260L1306 342L1254 336L1184 346Z" fill="#fff"/><path d="M0 600Q200 520 420 580T860 580T1400 570V700H0Z" fill="#e6f6ff"/>${at(dragon('frost', 3, true), 800, 290, 460, 288, true)}${at(dragon('storm', 1), 250, 400, 280, 175)}<path d="M90 610L120 470L156 610ZM140 612L176 520L200 614ZM620 604L650 500L682 606ZM1290 600L1320 480L1356 600Z" fill="#6fc8ff"/><path d="M120 470L156 610H130ZM650 500L682 606H658ZM1320 480L1356 600H1330Z" fill="#3f8fc8"/>`,
  () => `<path d="M200 0L20 700H240L340 0ZM640 0L560 700H820L800 0ZM1080 0L1160 700H1360L1200 0Z" fill="#dffcf0" opacity=".16"/><path d="M0 560Q240 440 460 540T920 520T1400 560V700H0Z" fill="#0f7580"/><g fill="#0c6472"><path d="M600 700V300H590V276H690V300H680V700ZM760 700V390L820 370V700ZM1060 700V340H1050V316H1150V340H1140V700Z"/></g>${at(dragon('reef', 3, true), 80, 270, 460, 288)}<path d="M700 640Q760 470 850 560T1010 540T1180 470Q1230 440 1290 470L1340 490L1296 516Q1240 510 1200 560Q1120 660 1030 600T870 620T760 700H700Z" fill="#8a3fae"/><path d="M1180 470L1196 430L1216 458L1240 424L1252 456Z" fill="#ff4f9a"/><circle cx="1272" cy="478" r="6" fill="#ffe27a"/><path d="M0 640Q300 570 620 630T1400 620V700H0Z" fill="#0b4c5c"/><path d="M60 650Q40 580 70 540Q74 590 90 600Q96 540 126 520Q118 600 100 650ZM560 640Q550 570 580 550Q584 600 600 596Q612 560 636 560Q622 620 600 644ZM1330 640Q1320 580 1350 550Q1352 600 1376 580Q1372 620 1360 644Z" fill="#ff7f6a"/>${spots(26, (x, y, i) => `<circle cx="${x}" cy="${y + 60}" r="${4 + i % 4 * 3}" fill="none" stroke="#dffcf0" stroke-width="3" opacity=".6"/>`)}`,
  () => `<path d="M0 170Q60 90 160 130Q230 40 350 110Q470 50 540 140Q700 90 760 160Q880 70 1000 140Q1120 60 1220 130Q1340 90 1400 170V0H0Z" fill="#34427f"/><path d="M880 150L820 290H870L820 420L940 250H888L930 150Z" fill="#ffe14d"/><path d="M0 560L260 450L520 560L800 470L1100 570L1400 500V700H0Z" fill="#34427f"/><path d="M930 700V360H916V324H946V340H972V324H1002V340H1028V324H1058V360H1044V700ZM1070 700V440H1060V410H1086V424H1110V410H1136V440H1126V700Z" fill="#232c5c"/><path d="M976 420q12 -22 24 0v36h-24ZM1088 490q10 -18 20 0v30h-20Z" fill="#ffe14d"/>${at(dragon('storm', 3, true), 770, 92, 400, 250, true)}${at(flyer('dusk'), 120, 190, 330, 165)}${at(flyer('reef', true), 470, 330, 210, 105)}<path d="M0 640Q180 570 400 620T800 610T1400 620V700H0Z" fill="#1c2450"/>`,
  () => `${spots(70, (x, y, i) => `<circle cx="${x}" cy="${y}" r="${1.5 + i % 3}" fill="#fff1dc"/>`)}<circle cx="700" cy="250" r="190" fill="#ffe9b8"/><circle cx="640" cy="200" r="26" fill="#f3d391"/><circle cx="780" cy="310" r="36" fill="#f3d391"/><circle cx="740" cy="150" r="16" fill="#f3d391"/>${at(flyer('dusk'), 440, 120, 540, 270)}<path d="M80 420Q190 390 330 420Q300 480 220 530Q120 490 80 420ZM1040 460Q1160 430 1320 460Q1280 540 1190 590Q1080 530 1040 460Z" fill="#4d1f55"/><path d="M80 420Q190 390 330 420Q200 446 80 420ZM1040 460Q1160 430 1320 460Q1180 490 1040 460Z" fill="#8c3f78"/>${at(dragon('cinder', 1), 120, 260, 260, 162)}${at(dragon('thorn', 3), 1040, 256, 330, 206, true)}<path d="M0 620Q340 540 700 620T1400 610V700H0Z" fill="#25102f"/>`];

const paint = (svg, w, h) => { // drawn once to a canvas, which is far quicker to reuse
  const c = document.createElement('canvas'), i = new Image(); c.width = w; c.height = h;
  i.onload = () => { c.getContext('2d').drawImage(i, 0, 0, w, h); c.ready = true; }; i.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `)); return c;
};
const taught = { flap: 0, glide: 0 }; // how often each move has been used since the game opened
const scenes = [];
const scene = n => scenes[n] ||= paint(`<svg viewBox="0 0 1400 700">${SCENES[n]()}</svg>`, 1400, 700);
const DUST = [['#ffe14d', 26], ['#ffffff', -34], ['#dffcf0', 40], ['#c9d4f7', -260], ['#ffd34d', 8]]; // embers, snow, bubbles, rain, stardust
const FRIENDS = ['thorn', 'frost', 'reef', 'storm', 'dusk'];

// Runs the game in a canvas. Returns the controls and stop().
export function play(canvas, tower, { art, kind, wear, egg, flame, onEvents, onFrame }) {
  const g = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const sit = paint(art, 480, 300), up = egg ? sit : paint(flyer(kind, false, '', wear), 480, 240), down = egg ? sit : paint(flyer(kind, true, '', wear), 480, 240);
  const friends = FRIENDS.filter(f => f !== kind), pals = {}, pal = (k, d) => pals[k + d] ||= paint(flyer(k, d), 300, 150);
  const input = { left: false, right: false, hold: false, press: false, fire: false, touch: matchMedia('(pointer:coarse)').matches }, bits = [];
  let cx = tower.x, cy = tower.y, last = 0, left = 0, raf, paused = false, wing = 0, width = 0, height = 0, k = 1, now = 0, view = null;
  const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1); width = r.width; height = r.height; canvas.width = width * d; canvas.height = height * d; k = Math.min(height / 540, Math.max(width / 760, .62)); g.setTransform(d, 0, 0, d, 0, 0); };
  const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(canvas); size();
  const puff = (n, c, vy, x = tower.x, y = tower.y + 8) => { if (!calm) for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - .5) * 260, vy: Math.random() * vy, t: .6, c }); };
  const mid = () => width / k > tower.width + 60 ? tower.width / 2 : Math.max(width / 2 / k - 30, Math.min(tower.width + 30 - width / 2 / k, cx + tower.face * 50));
  function gem(gx, gy) { const d = 14 * k; g.fillStyle = '#fff1dc'; g.strokeStyle = ink; g.lineWidth = 2.5 * k; g.beginPath(); g.moveTo(gx, gy - d * 1.2); g.lineTo(gx + d, gy); g.lineTo(gx, gy + d * 1.2); g.lineTo(gx - d, gy); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#35d6c0'; g.beginPath(); g.moveTo(gx, gy - d * .7); g.lineTo(gx + d * .6, gy); g.lineTo(gx, gy + d * .7); g.fill(); }
  const label = (text, x, y, size, back, keep) => { // a rounded sign, centered on x
    g.font = `800 ${size * k}px Lexend,sans-serif`; g.textAlign = 'center'; const w = g.measureText(text).width + 24 * k, h = size * 1.9 * k; if (keep) x = Math.max(w / 2 + 8, Math.min(width - w / 2 - 8, x));
    g.fillStyle = back; g.strokeStyle = ink; g.lineWidth = 3 * k; g.beginPath(); g.roundRect(x - w / 2, y - h, w, h, 10 * k); g.fill(); g.stroke(); g.fillStyle = ink; g.fillText(text, x, y - h * .33);
  };
  const lesson = key => [key === 'Jump' ? 'Tap Jump' : `${key} to jump`, `${key} again in the air!`, `Hold ${key} to float`];
  function tip() { // what the jump button does right now, until she has the hang of it
    const key = input.touch ? 'Jump' : 'SPACE'; if (tower.dive && !tower.on && tower.gulper?.near && tower.gulper.y - tower.y < 280) return 'Drop!'; if (tower.on || tower.open) return '';
    if (tower.dive) return tower.spent ? (input.hold ? `Wings are tired! Let go of ${key}` : '') : taught.glide < 4 ? `Hold ${key} to float!` : '';
    if (tower.flap && tower.vy < 260 && taught.flap < 5) return `${key} again: double jump!`;
    return !tower.flap && tower.vy < 60 && taught.glide < 5 ? `Hold ${key} to float!` : '';
  }
  const first = tower.s.camp; let openAt = 0;
  const [, , , dark, , wingColor] = palette(KINDS.find(q => q[0] === kind) || KINDS[0], wear);
  function draw() {
    const z = placeOf(Math.max(1, tower.dive ? tower.map.start + 1 : tower.floor)), [a, b, far, stone, edge] = THEMES[z]; view = view === null ? mid() : view;
    const X = x => width / 2 + (x - view) * k, Y = y => height * (tower.dive ? .36 : .68) - (y - cy) * k;
    const sky = g.createLinearGradient(0, 0, 0, height); sky.addColorStop(0, a); sky.addColorStop(1, b); g.fillStyle = sky; g.fillRect(0, 0, width, height);
    const pic = scene(z), h = Math.max(height, width / 2.6), w = h * 2, shift = -(view * k * .28); // slides slowly, mirrored so it never ends
    if (pic.ready) for (let i = Math.floor(-shift / w); i * w + shift < width; i++) { const x = i * w + shift; g.save(); if (i & 1) { g.translate(x + w, 0); g.scale(-1, 1); } else g.translate(x, 0); g.drawImage(pic, 0, height - h, w + 1, h); g.restore(); }
    g.globalAlpha = .28; g.fillStyle = b; g.fillRect(0, 0, width, height); g.globalAlpha = 1; // haze, so islands stand out
    for (let i = 0; i < 3; i++) { // friends fly by
      const span = width + 400, dir = i & 1 ? -1 : 1, t = calm ? i * 300 : now * (38 + i * 17) + i * 520, x = ((t - dir * view * k * .4) % span + span) % span - 200, sz = (110 + i * 34) * Math.min(1.3, k), im = pal(friends[(z + i) % friends.length], !calm && Math.sin(now * (6 - i) + i) > 0 ? 1 : '');
      if (im.ready) { g.save(); g.translate(dir > 0 ? x : width - x, height * (.14 + i * .13) + Math.sin(now + i * 2) * 12); g.scale(dir, 1); g.globalAlpha = .6; g.drawImage(im, -sz / 2, -sz / 4, sz, sz / 2); g.restore(); }
    }
    const [dust, fall] = DUST[z]; g.fillStyle = dust; g.globalAlpha = .7;
    for (let i = 0; i < 34; i++) { const x = ((i * 173 - view * k * .5 + (calm ? 0 : Math.sin(now * .8 + i) * 18)) % width + width) % width, y = ((i * 97 + (cy * k * .5) - (calm ? 0 : now * fall * (1 + i % 3 * .4))) % height + height) % height, r = (1.5 + i % 3) * k; if (z === 3) g.fillRect(x, y, 1.5, 14 * k); else { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
    g.globalAlpha = 1;
    if (tower.dive) { drawDive(g, tower, { X, Y, k, now, width, height, calm, stone, edge }); for (const m of tower.map.gems) if (!tower.s.got.includes(m.id)) gem(X(m.x), Y(m.y + (calm ? 0 : Math.sin(now * 3 + m.id) * 5))); }
    else for (let f = Math.max(0, Math.floor(cy / FH) - 2); f <= Math.floor(cy / FH) + 3 && f <= tower.lock; f++) {
      const r = row(f), base = f * FH;
      if (f < tower.lock) { // the way up
        const l = r.lift, x = X(l.x);
        if (l.type === 'wind') { const up = g.createLinearGradient(0, Y(base + FH), 0, Y(base)); up.addColorStop(0, '#fff1dc00'); up.addColorStop(1, '#fff1dc99'); g.fillStyle = up; g.fillRect(x - 52 * k, Y(base + FH - 12), 104 * k, (FH - 12) * k); g.strokeStyle = '#fff'; g.lineWidth = 4 * k; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const q = ((calm ? 0 : now * 150) + i * 52) % (FH - 40), wx = x + (i * 37 % 80 - 40) * k; g.beginPath(); g.moveTo(wx, Y(base + q)); g.quadraticCurveTo(wx + 10 * k, Y(base + q + 16), wx, Y(base + q + 32)); g.stroke(); } }
      }
      for (const p of r.isles) {
        if (tower.gone(p)) continue;
        const shake = tower.crumbled.has(p) && !calm ? Math.sin(now * 70) * 2 : 0, x = X(tower.px(p) - p.w / 2 + shake), y = Y(p.y), w = p.w * k; if (x > width || x + w < 0) continue;
        g.fillStyle = p.type === 'crumble' ? '#a8683c' : stone; g.strokeStyle = ink; g.lineWidth = 3 * k; g.beginPath();
        if (p.type === 'camp') { g.rect(x, y, w, f ? 40 * k : height); } else { g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w * .9, y + 24 * k); g.lineTo(x + w * .72, y + 32 * k); g.lineTo(x + w * .56, y + 58 * k); g.lineTo(x + w * .4, y + 36 * k); g.lineTo(x + w * .1, y + 24 * k); g.closePath(); } g.stroke(); g.fill();
        g.fillStyle = p.type === 'moving' ? '#35d6c0' : p.type === 'bounce' ? '#ff4f9a' : p.type === 'crumble' ? '#e8b078' : edge; g.beginPath(); g.roundRect(x - 3 * k, y - 2 * k, w + 6 * k, 12 * k, 6 * k); g.fill(); g.lineWidth = 2 * k; g.stroke();
        if (p.type === 'crumble') { g.beginPath(); g.moveTo(x + w * .3, y); g.lineTo(x + w * .4, y + 30 * k); g.moveTo(x + w * .7, y); g.lineTo(x + w * .6, y + 34 * k); g.stroke(); }
        if (p.type === 'bounce') { g.fillStyle = '#ff4f9a'; g.beginPath(); g.ellipse(x + w / 2, y, w * .34, 14 * k, 0, Math.PI, 0); g.fill(); g.stroke(); }
      }
      if (r.camp && f === first) lesson(input.touch ? 'Jump' : 'SPACE').forEach((t, i) => { const x = X(W / 2 + r.dir * (i * 400 - 420)), y = Y(base); g.fillStyle = ink; g.fillRect(x - 4 * k, y - 150 * k, 8 * k, 150 * k); label(t, x, y - 130 * k, 18, ['#ffd34d', '#35d6c0', '#ff9dc6'][i]); });
      if (f < tower.lock && r.lift.type === 'spring') { const x = X(r.lift.x), y = Y(base); g.strokeStyle = ink; g.lineWidth = 4 * k; g.beginPath(); for (let i = 0; i < 4; i++) g.lineTo(x + (i & 1 ? 12 : -12) * k, y - i * 6 * k); g.stroke(); g.fillStyle = '#ffd34d'; g.lineWidth = 2.5 * k; g.beginPath(); g.roundRect(x - 32 * k, y - 28 * k, 64 * k, 11 * k, 5 * k); g.fill(); g.stroke(); }
      const sx = X(W - r.lift.x + r.dir * 78), sy = Y(base); g.fillStyle = ink; g.fillRect(sx - 3 * k, sy - 52 * k, 6 * k, 52 * k); // signpost: floor number and direction
      g.fillStyle = r.camp && f <= tower.s.camp ? '#35d6c0' : '#fff1dc'; g.strokeStyle = ink; g.lineWidth = 2.5 * k; g.beginPath(); const q = r.dir * k; g.moveTo(sx - 26 * q, sy - 70 * k); g.lineTo(sx + 20 * q, sy - 70 * k); g.lineTo(sx + 38 * q, sy - 55 * k); g.lineTo(sx + 20 * q, sy - 40 * k); g.lineTo(sx - 26 * q, sy - 40 * k); g.closePath(); g.fill(); g.stroke(); g.fillStyle = ink; g.font = `800 ${17 * k}px Lexend,sans-serif`; g.textAlign = 'center'; g.fillText(f, sx, sy - 49 * k);
      for (const m of r.gems) if (!tower.s.got.includes(m.id)) gem(X(m.x), Y(m.y + (calm ? 0 : Math.sin(now * 3 + m.id) * 5)));
      for (const e of r.foes) if (!tower.popped.has(e.id) && !tower.gone(e.isle)) { // grumbles: round, cross and easy to pop
        const x = X(tower.foeX(e)), hop = calm ? 0 : Math.abs(Math.sin(now * 6 + e.phase)) * 5, y = Y(e.isle.y + hop), s = 20 * k; g.fillStyle = ['#8a3fae', '#5a6fc4', '#e0663a', '#3fa35a', '#c03f7c'][z]; g.strokeStyle = ink; g.lineWidth = 2.5 * k;
        g.beginPath(); g.moveTo(x - s, y); g.quadraticCurveTo(x - s * 1.15, y - s * 1.7, x, y - s * 1.75); g.quadraticCurveTo(x + s * 1.15, y - s * 1.7, x + s, y); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(x - s * .7, y - s * 1.45); g.lineTo(x - s * .8, y - s * 2.1); g.lineTo(x - s * .25, y - s * 1.7); g.moveTo(x + s * .7, y - s * 1.45); g.lineTo(x + s * .8, y - s * 2.1); g.lineTo(x + s * .25, y - s * 1.7); g.fill(); g.stroke();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x - s * .36, y - s, s * .3, 0, 7); g.arc(x + s * .36, y - s, s * .3, 0, 7); g.fill(); g.fillStyle = ink; g.beginPath(); g.arc(x - s * .3, y - s * .95, s * .13, 0, 7); g.arc(x + s * .3, y - s * .95, s * .13, 0, 7); g.fill(); g.lineWidth = 3 * k; g.beginPath(); g.moveTo(x - s * .7, y - s * 1.4); g.lineTo(x - s * .15, y - s * 1.2); g.moveTo(x + s * .7, y - s * 1.4); g.lineTo(x + s * .15, y - s * 1.2); g.moveTo(x - s * .3, y - s * .4); g.quadraticCurveTo(x, y - s * .65, x + s * .3, y - s * .4); g.stroke(); }
    }
    for (const p of bits) { g.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); g.fillStyle = p.c; g.fillRect(X(p.x) - 4 * k, Y(p.y) - 4 * k, 8 * k, 8 * k); } g.globalAlpha = 1;
    const air = !tower.on, beat = wing > 0 || (air && input.hold && tower.vy < 0 && Math.sin(now * 18) > 0), open = tower.open, im = air && !open ? (beat ? down : up) : sit, blink = tower.safe > 0 && Math.sin(now * 40) > 0;
    if (im.ready) {
      g.save(); g.translate(X(tower.x), Y(tower.y)); g.scale(tower.face, 1); if (blink) g.globalAlpha = .4;
      if (open) { const q = Math.min(1, (now - openAt) / .22); canopy(g, k, wingColor, dark, calm ? 0 : tower.dive && tower.wings < .35 ? Math.sin(now * 34) * .1 : Math.sin(now * 2.4) * .07, calm ? 1 : q < .7 ? q * 1.6 : 1.12 - (q - .7) * .4); }
      if (tower.flame > 0) { const n = 1 - Math.abs(tower.flame / .28 - .5) * 2, len = (70 + 90 * n) * k, y = (egg ? -30 : air ? -52 : -66) * k, x0 = (egg ? 18 : 50) * k; for (const [c, m] of [['#fff1dc', 1], [flame, .66]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(x0 + len * m * .5, y - 34 * k * m, x0 + len * m, y - 14 * k * m); g.quadraticCurveTo(x0 + len * m * .8, y, x0 + len * m, y + 16 * k * m); g.quadraticCurveTo(x0 + len * m * .5, y + 28 * k * m, x0, y + 5 * k); g.fill(); } }
      if (air && !egg && !open) { if (!calm) g.rotate(Math.max(-.35, Math.min(.35, -tower.vy / 1900))); const w = 150 * k; g.drawImage(im, -w * .55, -w * .44, w, w / 2); }
      else { const h = (egg ? 66 : 100) * k, w = h * 1.6; if (egg && air && !calm) g.rotate(open ? 0 : tower.vx / 900 * tower.face); g.drawImage(im, -w * (egg ? .5 : .43), -h * .95, w, h); }
      g.restore();
      if (tower.dive) { wingBar(g, X(tower.x), Y(tower.y) + 12 * k, k, tower); drawGulper(g, tower, { X, Y, k, now, calm }); }
      const t = tip(); if (t) label(t, X(tower.x), Y(tower.y) - (egg ? 84 : 118) * k, 19, '#ffd34d', true);
    }
  }
  function frame(t) {
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (paused) return;
    left += dt; now += dt; const events = [];
    while (left >= 1 / 120) { left -= 1 / 120; events.push(...tower.step(1 / 120, input)); input.press = input.fire = false; }
    for (const e of events) { if (e === 'flap' || e === 'jump') { wing = .16; puff(6, '#fff1dc', 60); } if (e === 'flap' && !tower.dive) { taught.flap++; puff(16, '#35d6c0', 120); } if (e === 'glide' || (e === 'flap' && tower.dive)) { taught.glide++; openAt = now; } if (e === 'tired') puff(12, '#8d8792', 120); if (e === 'rescue') { puff(24, '#fff1dc', 260); taught.flap = Math.min(taught.flap, 2); taught.glide = Math.min(taught.glide, 2); } if (e === 'gem') puff(14, '#35d6c0', 240); if (e === 'camp' || e === 'spring' || e === 'lift') puff(18, '#ffd34d', 300); if (e === 'bump') puff(8, '#fff1dc', 200); }
    for (const p of tower.pops.splice(0)) for (const c of ['#ff4f9a', '#ffd34d', '#35d6c0']) puff(8, c, 320, p.x, p.y);
    wing -= dt; for (const p of bits) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 500 * dt; } while (bits.length && bits[0].t <= 0) bits.shift();
    const e = Math.min(1, dt * 5); cx = tower.x; view += ((view === null ? 0 : mid()) - view) * e; cy += (tower.y - cy) * Math.min(1, dt * 6); draw(); onFrame(); if (events.length) onEvents(events);
  }
  raf = requestAnimationFrame(frame);
  return { input, pause(v) { paused = v; Object.assign(input, { left: false, right: false, hold: false, press: false, fire: false }); }, get paused() { return paused; }, stop() { cancelAnimationFrame(raf); ro.disconnect(); } };
}
