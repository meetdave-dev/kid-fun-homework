// Original dragon art, drawn as SVG. A dragon grows with the number of words spelled right.
import { palette, dress, behind, veil, glint, seen } from './wardrobe.js';
export const KINDS = [ // id, name, body, shade, belly, wing
  ['cinder', 'Cinderback', '#b3202e', '#7c1024', '#ffcf7a', '#e8452f'], ['frost', 'Frostcrest', '#a9d8ee', '#6aa6cc', '#f4fbff', '#e3f4fc'],
  ['reef', 'Reefglider', '#0f8f94', '#075d6b', '#a8f0d8', '#2cc4b4'], ['thorn', 'Thornhide', '#4d8a35', '#2c5a26', '#e2e890', '#8abf3f'],
  ['storm', 'Stormhorn', '#40549c', '#28356e', '#c9d4f7', '#7f93dc'], ['dusk', 'Duskscale', '#3b2440', '#221229', '#d59ac0', '#8c3f78']];
export const STAGES = [[0, 'Egg'], [5, 'Hatchling'], [20, 'Young dragon'], [50, 'Full-grown dragon'], [100, 'Dragon legend']];
export const stageOf = n => STAGES.filter(s => n >= s[0]).length - 1;

export function dragon(kind, stage, fire = false, wear) {
  const [, , c, d, b, w] = palette(KINDS.find(k => k[0] === kind) || KINDS[0], wear), ln = '#2b0d16';
  if (stage === 0) {
    const scale = (x, y) => `<path d="M${x - 19} ${y}q19 -10 38 0q-2 22 -19 30q-17 -8 -19 -30Z" fill="${(x + y) % 4 ? w : b}" opacity=".75"/>`;
    return veil(wear, `<svg class="dragon" viewBox="0 0 400 300" aria-hidden="true"><ellipse cx="200" cy="278" rx="120" ry="16" fill="${ln}" opacity=".35"/>
    ${behind(wear, { neck: [200, 212, 1.5, 0], hair: [198, 76, 1.75, 0] })}<path d="M200 38C252 38 284 122 284 180C284 240 248 276 200 276S116 240 116 180C116 122 148 38 200 38Z" fill="${c}"/>
    ${[[200, 72], [176, 106], [224, 106], [152, 142], [200, 142], [248, 142], [174, 180], [226, 180], [152, 216], [200, 216], [248, 216]].map(p => scale(...p)).join('')}
    <path d="M200 38C252 38 284 122 284 180C284 240 248 276 200 276C262 236 256 100 200 38Z" fill="${d}" opacity=".5"/>
    <path d="M96 266q30 -26 62 -4q42 -20 84 0q34 -22 62 4q-14 24 -104 24t-104 -24Z" fill="#6b3a24"/><path d="M110 270l70 10M290 268l-80 14M150 266l60 12" stroke="#a8683c" stroke-width="5" stroke-linecap="round"/>${dress(wear, { hat: [200, 63, 1.3, 0], face: [198, 128, 1.9, 0], neck: [200, 212, 1.7, 0], tail: [306, 236, 1.1, 8], hair: [200, 70, 1.45, 0], bag: [94, 196, 1.05, 0], eye: [176, 128, 1.25, 0], beak: [222, 142, 1.5, 0], body: [216, 236, 1.1, 0] })}</svg>`, glint(176, 128, 1.1) + glint(222, 128, 1.1));
  }
  const size = [0, .66, .84, 1, 1][stage], head = [0, 1.4, 1.18, 1, 1][stage], wing = [0, .5, .82, 1, 1.08][stage];
  const membrane = 'M208 164C200 112 184 70 156 30C112 24 58 34 8 64C42 72 58 92 54 120C82 108 98 122 102 150C130 138 158 146 178 184Z';
  const wings = (fill, bone) => `<path d="${membrane}" fill="${fill}"/><path d="M204 168C196 112 182 70 156 30C112 26 58 36 8 64M156 30C112 50 76 80 54 120M156 30C130 70 112 108 102 150" fill="none" stroke="${bone}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M156 32l8 -22l8 28Z" fill="${b}"/>`;
  const spikes = [[250, 84, -58], [236, 108, -66], [222, 134, -55], [150, 178, -25], [126, 200, -45], [104, 230, -35]].map(([x, y, r]) => `<path d="M-11 6L0 -20L11 6Z" transform="translate(${x} ${y}) rotate(${r})" fill="${w}"/>`).join('');
  const flames = `${fire ? `<g class="fire"><path d="M362 84C396 44 420 74 470 52C452 84 474 92 466 122C428 104 396 124 362 90Z" fill="#fff1dc"/><path d="M364 86C392 66 412 84 446 74C434 90 444 96 436 106C410 98 390 106 364 89Z" fill="${typeof fire === 'string' ? fire : '#35d6c0'}"/></g>` : ''}`, place = `translate(${180 * (1 - size)} ${284 * (1 - size)}) scale(${size}) translate(284 92) scale(${head}) translate(-284 -92)`;
  return veil(wear, `<svg class="dragon" viewBox="0 0 480 300" aria-hidden="true"><ellipse cx="180" cy="284" rx="${150 * size}" ry="12" fill="${ln}" opacity=".35"/>
  <g transform="translate(${180 * (1 - size)} ${284 * (1 - size)}) scale(${size})">
  <g transform="translate(224 158) scale(${wing}) rotate(24) translate(-206 -164)"><g class="flap">${wings(d, ln)}</g></g>${spikes}
  <path d="M272 70C232 82 236 130 208 152C170 172 138 176 118 214C104 240 66 246 48 222C38 208 40 190 52 178C26 184 14 206 22 232C34 270 84 284 124 274L236 274C262 244 252 214 262 190C274 160 298 140 306 110Z" fill="${c}"/>
  <path d="M52 188L30 178L36 142L66 160L72 182Z" fill="${w}"/>
  <path d="M306 108C296 144 274 162 262 190C252 216 260 246 236 274L196 274C216 238 216 204 236 174C254 148 268 128 274 100Z" fill="${b}"/>
  <path d="M266 126L294 138M250 152L278 166M234 178L262 190M222 204L254 212M216 230L252 236M206 254L246 258" stroke="${d}" stroke-width="3" opacity=".45"/>
  <path d="M108 236C108 200 146 186 174 206C198 226 188 256 176 270L206 274Q214 286 200 286L132 286C116 276 108 260 108 236Z" fill="${c}"/><path d="M174 206C198 226 188 256 176 270L132 286C172 268 184 236 174 206Z" fill="${d}" opacity=".55"/>
  <path d="M212 196C236 194 244 220 238 268L262 274Q270 286 258 286L212 286C220 250 200 226 212 196Z" fill="${d}"/>
  <path d="M190 286l8 -9l5 9ZM202 286l6 -9l5 9ZM246 286l8 -9l5 9ZM258 286l6 -9l5 9Z" fill="#fff1dc"/>
  <g transform="translate(206 164) scale(${wing}) translate(-206 -164)"><g class="flap">${wings(w, c)}</g></g>
  ${dress(wear, { tail: [42, 156, .95, -12], bag: [234, 206, .92, 0], body: [152, 232, 1.05, 0], feet: [204, 281, 1.25, 0] })}
  <g transform="translate(284 92) scale(${head}) translate(-284 -92)">
  ${behind(wear, { neck: [290, 116, .8, 14], hair: [292, 46, .92, 4] })}${seen(wear) < 1 ? '' : flames}
  <path d="M284 92L346 ${fire ? 106 : 94}C340 112 306 118 280 108Z" fill="${d}"/><path d="M282 50C254 44 234 30 220 4C254 12 288 22 304 42Z" fill="${b}"/>
  <path d="M260 66C268 40 300 34 322 46L362 62C374 68 374 82 364 86L328 94C314 104 284 110 270 100C256 92 254 78 260 66Z" fill="${c}"/>
  <path d="M302 46C284 36 268 22 260 -4C288 6 314 22 322 46Z" fill="#fff1dc"/><path d="M264 84L228 92L262 100L246 118L284 106Z" fill="${w}"/>
  <path d="M328 88l5 11l5 -13ZM344 85l4 10l5 -12Z" fill="#fff1dc"/><path d="M302 58Q318 50 330 64Q316 74 302 58Z" fill="#ffe27a"/><path d="M317 56L319 68" stroke="${ln}" stroke-width="5" stroke-linecap="round"/><path d="M298 54L330 59" stroke="${d}" stroke-width="6" stroke-linecap="round"/><circle cx="359" cy="70" r="3" fill="${ln}"/>
  ${dress(wear, { neck: [290, 116, .8, 14], hair: [294, 47, .92, 7], face: [312, 62, .84, 7], hat: [294, 45, .92, 7], eye: [318, 62, 1, 0], beak: [358, 72, 1.15, 10] })}${stage === 4 && !wear?.hat && !wear?.suit ? '<path d="M276 42L270 16L286 28L296 8L306 28L322 18L320 44Z" fill="#ffd34d" stroke="#2b0d16" stroke-width="3"/>' : ''}</g></g></svg>`, `<g transform="${place}">${flames}${glint(317, 61, .8)}</g>`);
}
