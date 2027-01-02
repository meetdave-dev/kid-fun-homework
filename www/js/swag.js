// Everything Fizzwick sells for gems. Pieces with the same `set` make a full costume.
// Drawn like wardrobe.js: a hat sits on 0,0, face and neck pieces are centered on 0,0, and a tail piece hangs on the tip of the tail.
const ink = '#2b0d16', p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="3" stroke-linejoin="round" ${more}/>`, o = (x, y, r, fill, w = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="${w}"/>`, l = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const e = (x, y, rx, ry, fill, w = 3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${ink}" stroke-width="${w}"/>`;
const ring = (n, r, f, x = 0, y = 0) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n - Math.PI / 2; return f(+(x + r * Math.cos(a)).toFixed(1), +(y + r * Math.sin(a)).toFixed(1), i); }).join('');
const burst = (n, r, q, fill, x = 0, y = 0) => p('M' + Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, k = i % 2 ? q : r; return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z', fill);
const star = (x, y, r, fill) => burst(5, r, r * .48, fill, x, y);
const WRAP = 'M-32 -9Q0 4 32 -9Q36 4 30 10Q0 22 -30 10Q-36 2 -32 -9Z';
// A long scarf with two loose ends. `mid` decorates the wrap and `end` decorates the ends.
const scarf = (c, c2, mid, end) => p('M-2 6L-22 46L-4 52L12 10Z', c2) + p('M8 5L30 50L10 58L-6 9Z', c) + end + p(WRAP, c) + mid;
const fringe = c => l('M13 57L15 64M20 54L23 61M27 51L31 57M-20 47L-23 53M-13 49L-15 56M-6 51L-7 58', c, 3);
const dome = (glass, rim) => `<circle cx="19" cy="22" r="52" fill="${glass}" fill-opacity=".38" stroke="${ink}" stroke-width="4"/>` + l('M-14 4Q-6 -16 14 -20', '#fff', 6) + p('M-16 62Q20 78 54 62L56 74Q20 90 -18 74Z', rim);
const ears = (c, inner) => p('M-30 2L-36 -34L-6 -16Z', c) + p('M-25 -6L-29 -24L-13 -14Z', inner) + p('M6 -16L36 -34L32 2Z', c) + p('M14 -14L30 -24L27 -6Z', inner);
const bell = (x, y, r) => o(x, y, r, '#ffd34d') + l(`M${x - r * .6} ${y}H${x + r * .6}M${x} ${y}V${y + r * .7}`, ink, 2.5);
const string = (y = -20) => l(`M0 0Q-8 ${y / 2} 0 ${y}`, ink, 3);
const S = (set, slot, id, name, cost, x) => ({ id, slot, name, cost, ...(set && { set }), ...(slot === 'skin' ? { colors: x } : { art: x }) });
const bangs = c => p('M-36 12Q-42 -32 4 -34Q46 -32 46 8Q38 -8 26 -10Q22 0 12 -8Q2 4 -8 -8Q-16 6 -24 -2Q-30 6 -36 12Z', c), strap = (d, c) => l(d, ink, 9) + l(d, c, 4.5);
const H = (id, name, cost, art, back = '') => ({ ...S('', 'hair', id, name, cost, art), back }), B = (id, name, cost, art) => S('', 'bag', id, name, cost, art);
// A suit is one item that dresses the whole dragon. Each part goes on the spot with the same name.
const quill = (x, y, turn, c, k = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${p('M0 6Q-19 -18 -9 -46Q0 -62 11 -46Q19 -18 0 6Z', c)}${l('M0 0V-36', '#d9b98a', 3)}</g>`;
const fluff = (x, y) => l(`M${x - 11} ${y}Q${x} ${y + 15} ${x + 11} ${y}`, '#d3b98d', 4);
// `see` is how well the wearer can be seen, from 0 to 1. A suit without colors keeps the dragon's own.
const CLOAK = {
  id: 'cloak', slot: 'suit', name: 'Invisibility cloak', cost: 50, see: .17, parts: {
    body: p('M96 -118Q40 -96 -6 -40Q-58 10 -70 52Q-30 40 -8 54Q20 40 44 54Q70 30 92 -20Q112 -70 96 -118Z', '#5a4fc0') + star(-20, 10, 9, '#fff6b0') + star(34, -40, 8, '#fff6b0') + star(36, 20, 7, '#fff6b0'),
    neck: p('M-34 -12Q0 6 34 -12Q40 4 30 14Q0 26 -30 14Q-40 4 -34 -12Z', '#5a4fc0') + star(0, 10, 10, '#ffe14d'),
    hat: p('M-46 46Q-58 -20 -14 -42Q22 -52 38 -12Q10 -22 -6 4Q-16 24 -12 50Z', '#5a4fc0') + star(-22, -4, 7, '#fff6b0') } };
const CHICKEN = {
  id: 'chicken', slot: 'suit', name: 'Chicken costume', cost: 30, colors: ['#fff6e3', '#e2c99d', '#ffe3a3', '#fffdf6'], parts: {
    hat: p('M-27 5Q-42 -12 -29 -23Q-20 -29 -14 -19Q-17 -42 -2 -44Q12 -44 11 -22Q20 -37 31 -28Q41 -16 26 5Q0 11 -27 5Z', '#e8352f') + l('M-24 -14Q-21 -19 -17 -15M-4 -32Q0 -36 4 -31', '#ff8d80', 4),
    eye: o(0, 0, 13, '#fff') + o(4, 1, 5.5, ink, 0) + o(6, -2, 2, '#fff', 0),
    beak: p('M-16 10Q-25 27 -14 33Q-7 35 -6 25Q-1 34 5 27Q8 18 1 12Z', '#e8352f') + p('M-17 4L15 6Q8 21 -14 15Z', '#e07a12') + p('M-19 -11Q12 -18 31 7Q10 8 -18 6Z', '#ffb01f') + o(0, -5, 2, ink, 0),
    neck: [[-27, 12], [27, 12], [-14, 22], [14, 22], [0, 27], [-32, -2], [32, -2], [-18, 5], [18, 5], [0, 10]].map(([x, y]) => `<path d="M${x - 11} ${y - 14}Q${x - 12} ${y + 8} ${x} ${y + 15}Q${x + 12} ${y + 8} ${x + 11} ${y - 14}Z" fill="#fffdf6" stroke="#d3b98d" stroke-width="3.5" stroke-linejoin="round"/>`).join(''),
    tail: quill(0, 6, -62, '#e2c99d') + quill(0, 6, 58, '#e2c99d') + quill(0, 4, -32, '#fff6e3', 1.15) + quill(0, 4, 30, '#fff6e3', 1.15) + quill(0, 4, 0, '#fffdf6', 1.3),
    body: [[-34, -20], [-8, -24], [18, -18], [-46, 4], [-20, 2], [6, 2], [-34, 26], [-8, 26]].map(q => fluff(...q)).join(''),
    feet: [-27, 27].map(x => l(`M${x} -14V2M${x} 2L${x - 17} 10M${x} 2L${x + 2} 13M${x} 2L${x + 20} 9`, ink, 12) + l(`M${x} -14V2M${x} 2L${x - 17} 10M${x} 2L${x + 2} 13M${x} 2L${x + 20} 9`, '#ffb01f', 6.5)).join('') } };
export const SHOP = [
  CHICKEN, CLOAK,
  // Scarves
  S('', 'neck', 'rainbowscarf', 'Rainbow scarf', 10, scarf('#e8452f', '#7a3fd0', l('M-21 -5L-22 13', '#ff9d35', 7) + l('M-10 -2L-11 16', '#ffe14d', 7) + l('M2 -1V17', '#4dbb55', 7) + l('M13 -2L14 15', '#3f8fc8', 7) + l('M24 -5L25 12', '#7a3fd0', 7), l('M1 24L18 18', '#ff9d35', 6) + l('M5 33L22 27', '#ffe14d', 6) + l('M8 42L26 36', '#4dbb55', 6) + l('M11 51L29 45', '#3f8fc8', 6))),
  S('', 'neck', 'starscarf', 'Starry night scarf', 12, scarf('#28356e', '#1d2550', star(-18, 4, 6, '#ffe14d') + star(1, 8, 6, '#ffe14d') + star(20, 3, 6, '#ffe14d'), star(11, 30, 7, '#ffe14d') + star(18, 45, 6, '#fff1dc') + fringe('#ffe14d'))),
  S('', 'neck', 'flamescarf', 'Dragonfire scarf', 14, scarf('#ff5a1f', '#c22a1a', l('M-24 -2Q-18 10 -12 0Q-6 14 0 2Q6 14 12 0Q18 10 24 -2', '#ffd34d', 5), p('M4 40L10 58L14 44L20 56L22 40L30 50L22 30Z', '#ffd34d') + p('M-22 46L-20 34L-14 46L-10 36L-4 52L-1 34L-14 26Z', '#ffd34d'))),
  S('', 'neck', 'candyscarf', 'Candy cane scarf', 10, scarf('#fff', '#ffe3e6', l('M-24 -4L-15 13M-10 -1L-2 16M5 -1L13 15M19 -3L27 10', '#e23b4e', 6), l('M0 22L18 24M4 33L23 35M9 45L27 46', '#e23b4e', 6) + fringe('#e23b4e'))),
  S('', 'neck', 'bigscarf', 'Extra floofy scarf', 16, p('M10 10Q34 26 26 56Q12 66 0 54Q2 28 -8 12Z', '#b98cff') + ring(12, 1, (x, y, i) => { const a = i * Math.PI / 6; return o(+(31 * Math.cos(a)).toFixed(1), +(2 + 12 * Math.sin(a)).toFixed(1), 10, i % 2 ? '#b98cff' : '#d9c2ff'); }) + o(13, 56, 9, '#d9c2ff')),
  // Hair goes under a hat. `back` is the part that falls behind the head.
  H('longhair', 'Golden long hair', 12, bangs('#ffd34d') + l('M-14 -22Q0 -28 14 -20', '#fff1b0', 4), p('M4 -30Q-50 -34 -54 14Q-58 60 -76 88Q-52 92 -40 78Q-38 96 -22 98Q-24 80 -14 66Q8 40 6 0Z', '#ffd34d') + l('M-36 0Q-38 44 -52 74M-20 10Q-20 50 -30 78', '#d98a1f', 3.5)),
  H('mermaid', 'Mermaid waves', 14, bangs('#35d6c0') + l('M-14 -22Q0 -28 14 -20', '#b98cff', 5) + star(-26, -8, 9, '#ff9dc6'), p('M4 -30Q-52 -34 -50 8Q-78 24 -58 44Q-86 62 -62 78Q-78 96 -50 98Q-22 96 -26 78Q-4 62 -16 46Q12 30 6 0Z', '#35d6c0') + l('M-34 4Q-52 26 -36 42Q-58 62 -42 86', '#b98cff', 7)),
  H('rainbowhair', 'Rainbow hair', 16, bangs('#ff4f9a') + l('M-24 -14Q0 -32 28 -12', '#ffe14d', 5), ['#e8452f', '#ff9d35', '#ffe14d', '#4dbb55', '#3f8fc8', '#7a3fd0'].map((c, i) => p(`M${4 - i} -30Q${-56 + i * 7} -34 ${-58 + i * 8} 14Q${-60 + i * 9} 60 ${-80 + i * 12} ${90 + i}L${-62 + i * 12} ${94 + i}Q${-40 + i * 8} 60 ${-36 + i * 7} 14Z`, c)).join('')),
  H('pigtails', 'Bouncy pigtails', 10, bangs('#a8501c') + o(-33, -2, 7, '#ff4f9a'), p('M-28 -4Q-62 -20 -70 14Q-74 40 -58 58Q-60 40 -46 34Q-30 24 -28 -4Z', '#a8501c') + p('M30 -16Q58 -44 72 -18Q80 4 66 22Q66 6 54 2Q38 0 30 -16Z', '#a8501c')),
  H('braid', 'Long braid', 12, bangs('#7a3a1c'), p('M0 -28Q-44 -30 -46 6L-24 16Q-8 0 0 -28Z', '#7a3a1c') + [[-38, 16], [-44, 34], [-48, 52], [-54, 69]].map(([x, y], i) => e(x, y, 14 - i * 1.5, 12, i % 2 ? '#8f4a26' : '#7a3a1c')).join('') + p('M-62 78L-48 80L-50 100Q-64 104 -70 96Z', '#7a3a1c') + l('M-64 80L-47 83', '#35d6c0', 7)),
  H('afro', 'Cloud of curls', 14, ring(9, 27, (x, y) => o(x, y, 14, '#4a2618'), 2, -20) + o(2, -20, 26, '#4a2618', 0) + l('M-14 -30Q-10 -38 -2 -36M10 -22Q16 -30 24 -26M-20 -12Q-14 -18 -8 -14', '#7a4a30', 4), ring(11, 34, (x, y) => o(x, y, 15, '#4a2618'), -10, 4)),
  H('buns', 'Space buns', 10, o(-24, -26, 15, '#ff9dc6') + o(26, -28, 15, '#ff9dc6') + l('M-32 -28Q-24 -38 -16 -28Q-24 -20 -28 -26M18 -30Q26 -40 34 -30Q26 -22 22 -28', '#c22a70', 3) + bangs('#ff9dc6')),
  H('mohawk', 'Rocker mohawk', 12, p('M-30 6L-44 -22L-24 -20L-28 -48L-8 -32L2 -60L14 -32L34 -46L30 -16L42 -4Q4 -16 -30 6Z', '#c8ff4d') + p('M-20 -2L-18 -18L-6 -14L2 -34L10 -14L22 -20L24 -8Q2 -14 -20 -2Z', '#35d6c0'), p('M-20 -20L-54 -14L-34 2L-60 18L-32 24Z', '#c8ff4d')),
  H('spiky', 'Hero spikes', 12, p('M-32 10L-52 -8L-34 -14L-46 -40L-20 -30L-16 -58L4 -36L24 -56L24 -30L46 -34L36 -14L48 4L30 -6L20 6L10 -8L0 6L-10 -8L-20 8Z', '#3f6fd0') + l('M-24 -20L-14 -34M4 -18L14 -34', '#9be8ff', 4)),
  H('bob', 'Bob with a bow', 10, bangs('#221d2b') + p('M-22 -24L-42 -36V-12ZM-22 -24L-2 -36V-12Z', '#e8452f') + o(-22, -24, 5, '#a5152a'), p('M6 -30Q-50 -36 -52 12Q-54 40 -42 52Q-20 58 -4 48Q10 20 6 0Z', '#221d2b')),
  H('firehair', 'Hair on fire', 16, p('M-34 8Q-50 -18 -34 -34Q-32 -22 -24 -22Q-26 -48 -4 -62Q-6 -42 6 -34Q12 -50 26 -52Q22 -36 32 -26Q38 -32 44 -30Q46 -8 36 6Q22 -10 8 -2Q-10 -12 -34 8Z', '#ff5a1f') + p('M-20 -6Q-28 -20 -16 -30Q-12 -18 -4 -20Q-4 -36 6 -42Q6 -26 16 -20Q24 -26 26 -30Q32 -14 24 -8Q2 -14 -20 -6Z', '#ffe14d'), p('M-10 -26Q-56 -30 -72 6Q-56 2 -54 12Q-74 26 -70 48Q-50 34 -40 44Q-24 28 -14 10Z', '#ff5a1f') + p('M-20 -10Q-46 -10 -54 6Q-42 6 -42 16Q-52 26 -50 32Q-34 24 -22 8Z', '#ffe14d')),
  H('pony', 'Swishy ponytail', 10, bangs('#d9742a') + e(-34, -14, 8, 11, '#7a3fd0'), p('M-30 -18Q-72 -40 -84 0Q-90 40 -72 74Q-66 50 -56 44Q-40 24 -34 -4Z', '#d9742a') + l('M-46 -14Q-68 0 -70 44', '#a8501c', 3.5)),
  // Bags hang from the arm: the top of the handle is on 0,0
  B('handbag', 'Pink handbag', 10, strap('M-14 30Q-14 -4 0 -4Q14 -4 14 30', '#c22a70') + p('M-26 28H26L32 62Q0 70 -32 62Z', '#ff4f9a') + p('M-27 28H27L22 44Q0 50 -22 44Z', '#ff7fb6') + o(0, 46, 5, '#ffd34d')),
  B('chainbag', 'Fancy quilted bag', 16, l('M-22 30Q-14 -6 0 -4Q14 -6 22 30', ink, 8) + `<path d="M-22 30Q-14 -6 0 -4Q14 -6 22 30" fill="none" stroke="#ffd34d" stroke-width="5" stroke-dasharray="5 4"/>` + p('M-30 28Q0 22 30 28V60Q0 68 -30 60Z', '#28202f') + l('M-26 30L4 62M-8 28L22 62M12 28L30 48M26 30L-4 62M8 28L-22 62M-12 28L-30 48', '#5a4a66', 2.5) + p('M-8 40H8V50H-8Z', '#ffd34d')),
  B('heartbag', 'Heart purse', 10, strap('M-18 32Q-14 -4 0 -4Q14 -4 18 32', '#ffd34d') + p('M0 70Q-38 46 -30 28Q-18 14 0 30Q18 14 30 28Q38 46 0 70Z', '#e8452f') + l('M-20 34Q-18 28 -12 28', '#fff', 4)),
  B('totebag', 'Bookworm tote', 8, p('M-14 24L-18 8L-2 4L0 24Z', '#3f8fc8') + p('M2 24L4 2L18 6L14 24Z', '#4dbb55') + strap('M-12 28Q-12 -4 0 -4Q12 -4 12 28', '#d9b98a') + p('M-26 24H26L24 66H-24Z', '#fff1dc') + l('M-14 46Q-8 36 0 46T14 42', '#5fbf4a', 7) + o(15, 41, 4, '#5fbf4a', 2)),
  B('melonbag', 'Watermelon bag', 10, strap('M-28 30Q-14 -6 0 -4Q14 -6 28 30', '#2f8a3a') + p('M-34 28H34Q30 66 0 66Q-30 66 -34 28Z', '#2f8a3a') + p('M-27 28H27Q24 58 0 58Q-24 58 -27 28Z', '#ff5a6e') + l('M-14 36V40M0 34V38M14 36V40M-7 47V50M8 47V50', ink, 4)),
  B('chestbag', 'Treasure chest purse', 14, strap('M-20 28Q-14 -4 0 -4Q14 -4 20 28', '#ffd34d') + p('M-30 40Q-30 22 0 22Q30 22 30 40Z', '#a8683c') + p('M-30 40H30V64H-30Z', '#8a5230') + l('M-18 26V62M18 26V62', '#ffd34d', 5) + p('M-7 34H7V48H-7Z', '#ffd34d') + o(0, 41, 2.5, ink, 0)),
  B('eggbasket', 'Dragon egg basket', 12, strap('M-24 40Q-20 -4 0 -4Q20 -4 24 40', '#8a5a34') + e(-12, 34, 10, 13, '#35d6c0') + e(12, 34, 10, 13, '#ff9dc6') + e(0, 31, 10, 14, '#ffe14d') + p('M-30 38H30L24 66H-24Z', '#c98a4b') + l('M-26 47H26M-24 57H24M-12 39L-10 65M0 39V65M12 39L10 65', '#8a5a34', 3)),
  B('discobag', 'Disco ball bag', 14, strap('M-12 26Q-12 -4 0 -4Q12 -4 12 26', '#ff4f9a') + o(0, 46, 24, '#c3cad8') + l('M-22 38H22M-24 48H24M-20 58H20M-10 24Q-18 46 -8 68M10 24Q18 46 8 68M0 22V70', '#7d8196', 2.5) + star(-10, 34, 7, '#fff') + star(13, 53, 6, '#9be8ff')),
  B('fishbag', 'Fishbowl bag', 14, strap('M-18 26Q-14 -4 0 -4Q14 -4 18 26', '#28356e') + `<circle cx="0" cy="46" r="25" fill="#9be8ff" fill-opacity=".8" stroke="${ink}" stroke-width="3"/>` + p('M-2 46L14 36V56Z', '#ff9d35') + e(-5, 46, 11, 8, '#ff9d35') + o(-10, 44, 2, ink, 0) + o(-14, 32, 3, '#fff', 0) + l('M-14 64Q-10 58 -13 54', '#4dbb55', 4)),
  B('tacobag', 'Taco purse', 10, strap('M-26 44Q-20 -4 0 -4Q20 -4 26 44', '#e8452f') + ring(9, 27, (x, y, i) => y < 48 ? o(x, y, 8, ['#5fbf4a', '#e8452f', '#ffe14d'][i % 3]) : '', 0, 50) + p('M-34 60Q-34 30 0 30Q34 30 34 60Q0 68 -34 60Z', '#ffc65a') + l('M-18 48L-14 50M2 42L6 44M16 52L20 50', '#d98a1f', 4)),
  // Yeti
  S('yeti', 'hat', 'yetihood', 'Yeti horns', 12, p('M-20 -8Q-52 -8 -46 -42Q-34 -24 -10 -20Z', '#7fb6dc') + p('M20 -8Q52 -8 48 -42Q36 -24 10 -20Z', '#7fb6dc') + p('M-34 6L-36 -12L-24 -18L-20 -36L-8 -28L2 -46L10 -28L24 -34L26 -16L38 -10L34 6L22 0L12 9L0 0L-12 9L-22 0Z', '#f2fbff')),
  S('yeti', 'neck', 'yetiruff', 'Snowy ruff', 10, burst(13, 36, 25, '#f2fbff', 0, 6) + burst(11, 24, 16, '#cfe8f6', 0, 4)),
  S('yeti', 'tail', 'snowball', 'Giant snowball', 8, o(0, 0, 22, '#f2fbff') + l('M-10 8Q0 16 11 8', '#a5d3ec', 4) + o(-7, -7, 3, '#a5d3ec', 0) + o(8, -3, 2.5, '#a5d3ec', 0)),
  S('yeti', 'skin', 'yetiskin', 'Yeti scales', 15, ['#e8f5fc', '#9cc8e2', '#7fb6dc', '#c4e4f5']),
  // Pirate
  S('pirate', 'hat', 'piratehat', 'Captain hat', 14, p('M-50 4Q-44 -34 0 -44Q44 -34 52 4Q26 -10 0 -6Q-26 -10 -50 4Z', '#1d1118') + l('M-46 0Q-24 -13 0 -10Q26 -13 47 0', '#ffd34d', 4) + e(0, -24, 9, 8, '#fff1dc', 2) + o(-3, -25, 2.2, ink, 0) + o(4, -25, 2.2, ink, 0) + l('M-13 -13L13 -17M-13 -17L13 -13', '#fff1dc', 3)),
  S('pirate', 'face', 'spyglass', 'Brass spyglass', 10, l('M-36 -9L6 -3', ink, 4) + p('M6 -10L22 -12V10L6 8Z', '#d98a1f') + p('M22 -8L38 -10V8L22 6Z', '#ffc21a') + p('M38 -13H46V11H38Z', '#d98a1f')),
  S('pirate', 'neck', 'bandana', 'Red bandana', 8, p('M-32 -8Q0 8 32 -8L4 42Q0 46 -4 42Z', '#d8233a') + [[-14, 6], [0, 10], [14, 6], [-6, 22], [7, 23], [0, 34]].map(([x, y]) => o(x, y, 2.8, '#fff1dc', 0)).join('') + p('M-33 -11Q0 3 33 -11L32 -2Q0 13 -32 -2Z', '#a5152a')),
  S('pirate', 'tail', 'pirateflag', 'Pirate flag', 8, l('M0 18V-44', '#8a5a34', 6) + p('M2 -44Q18 -50 30 -42Q40 -36 50 -42V-12Q38 -6 28 -12Q16 -18 2 -12Z', '#1d1118') + o(26, -30, 7, '#fff1dc', 0) + o(23.500, -31, 2, ink, 0) + o(28.500, -31, 2, ink, 0) + l('M16 -18L36 -20', '#fff1dc', 3)),
  // Deep sea diver
  S('diver', 'hat', 'divehelm', 'Diving helmet', 18, dome('#9be8ff', '#c98a2b') + l('M19 -30V-38M10 -40H28', '#c98a2b', 7) + o(-30, 22, 7, '#c98a2b') + `<circle cx="19" cy="22" r="52" fill="none" stroke="#c98a2b" stroke-width="7"/><circle cx="19" cy="22" r="56" fill="none" stroke="${ink}" stroke-width="3"/>`),
  S('diver', 'neck', 'pearls', 'Pearl necklace', 10, l('M-30 -12Q0 30 30 -12', ink, 2) + [[-29, -9], [-21, 1], [-11, 8], [0, 11], [11, 8], [21, 1], [29, -9]].map(([x, y], i) => o(x, y, i === 3 ? 8 : 5.500, '#f6f2ff', 2.5)).join('')),
  S('diver', 'tail', 'propeller', 'Tail propeller', 10, e(-13, -10, 17, 7, '#ffc21a').replace('/>', ' transform="rotate(35 -13 -10)"/>') + e(13, -10, 17, 7, '#ffc21a').replace('/>', ' transform="rotate(-35 13 -10)"/>') + e(0, 14, 7, 17, '#ffc21a') + o(0, 0, 7, '#c98a2b')),
  S('diver', 'skin', 'coral', 'Coral reef scales', 15, ['#ff7f6a', '#c94f55', '#ffe7b8', '#35d6c0']),
  // Robot
  S('robot', 'hat', 'antenna', 'Robot antenna', 10, l('M0 -18V-42', ink, 5) + burst(8, 12, 7, '#ffe14d', 0, -46) + p('M-28 2V-10Q-28 -22 0 -22Q28 -22 28 -10V2Q0 8 -28 2Z', '#9aa3b5') + o(-17, -6, 4, '#e8452f', 2) + o(0, -7, 4, '#ffe14d', 2) + o(17, -6, 4, '#35d6c0', 2)),
  S('robot', 'face', 'visor', 'Laser visor', 12, l('M-38 -8L-20 -5', ink, 6) + p('M-24 -13H32Q38 0 30 11H-20Q-28 0 -24 -13Z', '#3a4260') + p('M-16 -5H27V4H-15Z', '#ff3355') + l('M-10 -1H4', '#fff', 3)),
  S('robot', 'neck', 'chestplate', 'Power core', 12, p('M-32 -11Q0 3 32 -11L24 26Q0 40 -24 26Z', '#9aa3b5') + o(0, 14, 13, '#1d2140') + o(0, 14, 8, '#5df0ff', 0) + o(-23, 2, 3, '#5a6275', 0) + o(23, 2, 3, '#5a6275', 0)),
  S('robot', 'tail', 'wrench', 'Giant wrench', 8, p('M-5 26V-14Q-18 -20 -15 -38L-6 -28H6L15 -38Q18 -20 5 -14V26Q0 31 -5 26Z', '#c3cad8')),
  S('robot', 'skin', 'steel', 'Steel scales', 18, ['#9aa3b5', '#5a6275', '#5df0ff', '#c3cad8']),
  // Alien
  S('alien', 'hat', 'boppers', 'Alien boppers', 8, l('M-12 0Q-16 -26 -28 -36M12 0Q16 -26 30 -36', ink, 5) + o(-29, -40, 10, '#c8ff4d') + o(31, -40, 10, '#c8ff4d') + p('M-28 2Q0 -12 30 2Q0 10 -28 2Z', '#7a3fd0')),
  S('alien', 'face', 'threeeyes', 'Three-eyed specs', 12, l('M-36 -8L-22 -5', ink, 4) + o(-14, 2, 12, '#f4ffe0') + o(18, 2, 12, '#f4ffe0') + o(2, -15, 12, '#f4ffe0') + o(-12, 3, 5, '#1d1118', 0) + o(20, 3, 5, '#1d1118', 0) + o(4, -14, 5, '#1d1118', 0)),
  S('alien', 'tail', 'ufo', 'Tiny flying saucer', 12, p('M-14 -6Q0 -34 14 -6Z', '#9be8ff') + e(0, 0, 32, 10, '#b98cff') + o(-18, 1, 3.500, '#ffe14d', 2) + o(0, 4, 3.500, '#ffe14d', 2) + o(18, 1, 3.500, '#ffe14d', 2)),
  S('alien', 'skin', 'slime', 'Alien scales', 15, ['#6fd43a', '#2f8a3a', '#e6ffb0', '#b06cff']),
  // Lion
  S('lion', 'hat', 'lionears', 'Lion ears', 8, burst(9, 26, 16, '#a8501c', 0, -8) + o(-25, -14, 12, '#eba53b') + o(-25, -14, 6, '#8a3f16', 0) + o(25, -14, 12, '#eba53b') + o(25, -14, 6, '#8a3f16', 0)),
  S('lion', 'neck', 'mane', 'Mighty mane', 14, burst(15, 50, 34, '#a8501c', 0, -2) + burst(15, 38, 27, '#d9742a', 0, -2) + e(0, -4, 21, 15, '#eba53b', 0)),
  S('lion', 'tail', 'tuft', 'Lion tail tuft', 6, p('M0 18Q-26 4 -18 -16Q-10 -12 -8 -30Q0 -24 4 -38Q10 -22 18 -18Q24 4 0 18Z', '#a8501c')),
  S('lion', 'skin', 'savanna', 'Savanna scales', 15, ['#eba53b', '#b5701d', '#fff0c4', '#d9742a']),
  // Shark
  S('shark', 'hat', 'sharkfin', 'Shark fin', 10, p('M-22 4Q-16 -34 24 -50Q12 -22 28 4Q0 10 -22 4Z', '#6a8aa6') + l('M-6 -6Q-2 -18 8 -28', '#a9c4d8', 4)),
  S('shark', 'neck', 'sharkteeth', 'Shark tooth necklace', 10, [-24, -12, 0, 12, 24].map((x, i) => { const y = [-2, 6, 9, 6, -2][i]; return p(`M${x - 6} ${y}H${x + 6}L${x} ${y + (i === 2 ? 24 : 17)}Z`, '#fff'); }).join('') + l('M-31 -12Q0 26 31 -12', '#8a5a34', 5)),
  S('shark', 'tail', 'fishy', 'Best fish friend', 8, p('M-14 -2L-30 -14V12Z', '#ff9d35') + e(4, 0, 20, 13, '#ff9d35') + l('M0 -11Q5 0 0 11', '#fff', 5) + o(14, -3, 3.500, ink, 0)),
  S('shark', 'skin', 'sharkskin', 'Shark scales', 15, ['#6a8aa6', '#41607a', '#f7fbff', '#547590']),
  // Kitty
  S('kitty', 'hat', 'catears', 'Cat ears', 8, ears('#3a3344', '#ff9dc6') + l('M-28 1Q0 -14 30 1', '#ff4f9a', 6)),
  S('kitty', 'neck', 'bellcollar', 'Jingle collar', 8, p('M-33 -11Q0 3 33 -11L32 1Q0 14 -32 1Z', '#ff4f9a') + bell(0, 16, 12)),
  S('kitty', 'tail', 'yarn', 'Ball of yarn', 8, l('M12 14Q30 28 20 40Q12 48 24 52', '#ff4f9a', 4) + o(0, 0, 20, '#ff4f9a') + l('M-14 -8Q2 -14 15 -4M-17 4Q0 -5 17 6M-9 15Q2 4 12 13M-6 -17Q-12 0 -4 17', '#ffc1dc', 3)),
  S('kitty', 'skin', 'tuxedo', 'Tuxedo cat scales', 15, ['#3a3344', '#221d2b', '#ffffff', '#ff9dc6']),
  // Knight
  S('knight', 'hat', 'knighthelm', 'Knight helmet', 14, p('M-4 -38Q-40 -62 -46 -20Q-32 -34 -8 -28Z', '#d8233a') + p('M-30 4C-34 -46 32 -46 32 4Q0 12 -30 4Z', '#c3cad8') + l('M0 -34V6', '#8a93a8', 4) + p('M-32 -6Q0 1 34 -6V5Q0 13 -32 5Z', '#8a93a8') + o(-22, -1, 2.500, ink, 0) + o(23, -1, 2.500, ink, 0)),
  S('knight', 'neck', 'shield', 'Tiny shield', 12, l('M-30 -12Q0 6 30 -12', '#8a5a34', 6) + p('M-20 2H20V20Q18 38 0 47Q-18 38 -20 20Z', '#3f6fd0') + p('M-5 3H5V17H19V26H5V43L0 46L-5 43V26H-19V17H-5Z', '#ffd34d')),
  S('knight', 'tail', 'banner', 'Royal banner', 8, l('M0 18V-46', '#d98a1f', 6) + p('M2 -44H44L32 -28L44 -12H2Z', '#d8233a') + star(17, -28, 9, '#ffd34d')),
  S('knight', 'skin', 'royal', 'Royal scales', 15, ['#3f4fb8', '#262f7a', '#ffd34d', '#d8233a']),
  // Winter holidays
  S('winter', 'hat', 'santahat', 'Santa hat', 10, p('M-28 0Q-24 -44 14 -44Q36 -40 40 -16Q24 -28 26 2Z', '#d8233a') + o(42, -12, 9, '#fff') + p('M-34 -6Q0 0 34 -6V8Q0 13 -34 8Z', '#fff')),
  S('winter', 'neck', 'wreath', 'Holly wreath', 10, ring(11, 25, (x, y, i) => o(x, +(y * .75 + 8).toFixed(1), 10, i % 2 ? '#2f7d3a' : '#48a552')) + ring(5, 25, (x, y) => o(x, +(y * .75 + 8).toFixed(1), 4, '#e23b4e', 1.5)) + p('M0 28L-15 20V38ZM0 28L15 20V38Z', '#e23b4e')),
  S('winter', 'tail', 'present', 'Wrapped present', 8, p('M-19 -12H19V22H-19Z', '#35b0a0') + p('M-5 -12H5V22H-5Z', '#ffd34d') + p('M-22 -18H22V-7H-22Z', '#35b0a0') + p('M0 -18Q-20 -36 -18 -20ZM0 -18Q20 -36 18 -20Z', '#ffd34d')),
  // Party
  S('party', 'hat', 'jester', 'Jester hat', 14, p('M-28 4Q-60 -10 -48 18Q-56 -40 -14 -34Q-4 -26 0 -10Z', '#7a3fd0') + p('M28 4Q60 -10 50 18Q58 -40 16 -34Q4 -26 0 -10Z', '#35d6c0') + p('M-30 4Q-14 -46 0 -52Q14 -46 30 4Q0 12 -30 4Z', '#ff4f9a') + bell(-48, 20, 7) + bell(50, 20, 7) + bell(0, -50, 7)),
  S('party', 'face', 'flymask', 'Butterfly mask', 12, l('M-38 -9L-26 -6', ink, 4) + p('M2 -2Q-10 -28 -32 -20Q-34 0 -22 4Q-30 16 -14 16Q0 12 2 4Q6 12 20 16Q36 16 28 4Q40 0 38 -20Q14 -28 2 -2Z', '#7a3fd0') + e(-13, -3, 7, 6, '#ffe14d', 2) + e(18, -3, 7, 6, '#ffe14d', 2)),
  S('party', 'neck', 'ruff', 'Ruffle collar', 10, ring(12, 28, (x, y, i) => o(x, +(y * .55 + 2).toFixed(1), 11, ['#ff4f9a', '#ffe14d', '#35d6c0'][i % 3])) + e(0, 1, 20, 9, '#fff1dc')),
  S('party', 'tail', 'balloon', 'Red balloon', 6, string(-26) + e(0, -48, 19, 23, '#e8452f') + p('M-5 -25H5L0 -31Z', '#e8452f') + l('M-9 -56Q-7 -63 -1 -64', '#fff', 4)),
  // Space
  S('space', 'hat', 'spacehelm', 'Space helmet', 18, dome('#dff6ff', '#f4f6fb') + star(19, 72, 6, '#e8452f')),
  S('space', 'neck', 'badge', 'Mission badge', 10, p('M-33 -11Q0 3 33 -11L32 3Q0 16 -32 3Z', '#f4f6fb') + o(0, 20, 17, '#28356e') + l('M-15 26Q0 12 16 14', '#e8452f', 4) + star(-3, 13, 5, '#ffe14d')),
  S('space', 'tail', 'rocket', 'Rocket booster', 14, p('M-9 20L0 46L9 20Z', '#ffb52e') + p('M-10 8L-22 24L-8 20ZM10 8L22 24L8 20Z', '#e8452f') + p('M0 -36Q18 -14 10 22H-10Q-18 -14 0 -36Z', '#f4f6fb') + o(0, -6, 6, '#6fc8ff')),
  S('space', 'skin', 'moonrock', 'Moon rock scales', 15, ['#b9bccb', '#7d8196', '#eef0f7', '#f2c14d']),
  // One of a kind
  S('', 'hat', 'crown', 'Royal crown', 30, p('M-32 4L-38 -34L-18 -16L0 -44L18 -16L38 -34L32 4Q0 12 -32 4Z', '#ffd34d') + o(0, -5, 6, '#e8452f', 2.5) + o(-19, -4, 4, '#35d6c0', 2) + o(19, -4, 4, '#35d6c0', 2) + o(0, -45, 5, '#ff4f9a', 2.5)),
  S('', 'hat', 'tophat', 'Top hat', 12, e(0, 1, 44, 9, '#28202f') + p('M-26 0L-29 -46Q0 -54 29 -46L26 0Q0 7 -26 0Z', '#28202f') + p('M-27 -12Q0 -5 27 -12L26 0Q0 7 -26 0Z', '#7a3fd0')),
  S('', 'hat', 'copter', 'Propeller cap', 12, p('M-32 4C-34 -36 32 -36 34 4Q0 10 -32 4Z', '#ffd34d') + p('M-12 7C-14 -34 12 -34 14 7Q0 9 -12 7Z', '#3f8fc8') + l('M0 -27V-40', ink, 5) + e(-17, -41, 17, 6, '#e8452f') + e(17, -41, 17, 6, '#4dbb55') + o(0, -41, 4, '#fff', 2.5)),
  S('', 'hat', 'froghat', 'Frog hat', 12, o(-17, -30, 12, '#5fbf4a') + o(17, -30, 12, '#5fbf4a') + p('M-34 4C-38 -36 38 -36 36 4Q0 12 -34 4Z', '#5fbf4a') + o(-16, -31, 5, ink, 0) + o(18, -31, 5, ink, 0) + l('M-16 -8Q1 4 18 -8', ink, 3.5)),
  S('', 'hat', 'toadstool', 'Toadstool hat', 12, p('M-18 -8H18L16 6Q0 10 -16 6Z', '#fff1dc') + p('M-46 -6Q-40 -52 0 -52Q42 -52 48 -6Q0 4 -46 -6Z', '#d8233a') + o(-22, -22, 7, '#fff', 0) + o(4, -36, 8, '#fff', 0) + o(28, -18, 6, '#fff', 0) + o(4, -12, 5, '#fff', 0)),
  S('', 'hat', 'cupcake', 'Cupcake hat', 12, p('M-28 -14H28L20 8Q0 13 -20 8Z', '#6fc8ff') + l('M-14 -12L-10 8M0 -12V9M14 -12L10 8', '#28356e', 2.5) + p('M-34 -12Q-38 -28 -20 -28Q-18 -44 0 -44Q20 -44 22 -28Q40 -28 34 -12Q0 -4 -34 -12Z', '#ff9dc6') + o(0, -47, 7, '#d8233a') + l('M-18 -20L-13 -23M2 -30L7 -27M18 -19L23 -22M-4 -17L1 -15', '#ffe14d', 4)),
  S('', 'hat', 'pineapple', 'Pineapple hat', 12, p('M0 -34Q-24 -42 -20 -54Q-8 -50 -4 -42Q-4 -56 2 -58Q8 -54 5 -42Q12 -52 22 -52Q24 -40 0 -34Z', '#4dbb55') + p('M-27 4Q-30 -36 0 -36Q30 -36 28 4Q0 12 -27 4Z', '#ffc21a') + l('M-22 -20L16 7M-10 -32L26 -4M22 -20L-16 7M10 -32L-26 -4', '#c9801a', 3)),
  S('', 'hat', 'bunny', 'Bunny ears', 10, p('M-22 2Q-44 -46 -26 -56Q-8 -50 -8 -4Z', '#fff') + p('M8 -4Q8 -50 26 -56Q44 -46 24 2Z', '#fff') + l('M-20 -12Q-28 -34 -24 -44M20 -12Q29 -34 25 -44', '#ff9dc6', 6) + l('M-28 1Q0 -10 30 1', '#ff9dc6', 6)),
  S('', 'hat', 'halo', 'Glowing halo', 20, `<ellipse cx="0" cy="-32" rx="32" ry="10" fill="none" stroke="${ink}" stroke-width="13"/><ellipse cx="0" cy="-32" rx="32" ry="10" fill="none" stroke="#ffe14d" stroke-width="7"/>`),
  S('', 'face', 'hearts', 'Heart glasses', 10, l('M-38 -8L-26 -5', ink, 4) + [-13, 18].map(x => p(`M${x} 15Q${x - 20} 2 ${x - 14} -9Q${x - 6} -17 ${x} -7Q${x + 6} -17 ${x + 14} -9Q${x + 20} 2 ${x} 15Z`, '#ff4f9a') + l(`M${x - 8} -5L${x - 5} 1`, '#fff', 3)).join('')),
  S('', 'face', 'threed', '3-D glasses', 8, p('M-38 -13H32V9H8L2 2L-4 9H-26V-4L-38 -7Z', '#fff') + p('M-22 -7H-4V4H-22Z', '#e8452f') + p('M8 -7H26V4H8Z', '#3f8fc8')),
  S('', 'face', 'goggles', 'Ski goggles', 10, l('M-40 -8L30 -4', '#e8452f', 9) + p('M-26 -14Q2 -20 32 -14Q38 2 28 13Q12 16 4 8Q-4 16 -20 13Q-32 2 -26 -14Z', '#fff') + p('M-20 -9Q2 -14 27 -9Q30 1 24 8Q12 10 4 2Q-4 10 -16 8Q-24 1 -20 -9Z', '#ff9d35') + l('M-12 -4L-4 -6', '#fff', 4)),
  S('', 'face', 'hero', 'Hero mask', 10, p('M-40 -14Q-6 -20 2 -10Q12 -20 36 -14Q36 6 20 12Q8 12 2 4Q-4 12 -18 12Q-28 6 -40 -14Z', '#1d2140') + e(-13, -2, 7, 5, '#fff', 0) + e(18, -2, 7, 5, '#fff', 0)),
  S('', 'neck', 'lei', 'Flower lei', 8, ring(12, 28, (x, y, i) => burst(5, 10, 6, ['#ff4f9a', '#ffe14d', '#ff9d35', '#fff'][i % 4], x, +(y * .75 + 6).toFixed(1)))),
  S('', 'neck', 'necktie', 'Fancy necktie', 8, p('M-6 6L6 6L14 40L0 54L-14 40Z', '#3f6fd0') + l('M-9 26L7 14M-12 40L12 24M-4 50L12 38', '#ffd34d', 4) + p('M-32 -10L-2 0L-10 12L-34 2ZM32 -10L2 0L10 12L34 2Z', '#fff') + p('M-8 -3H8L5 9H-5Z', '#3f6fd0')),
  S('', 'tail', 'tailbow', 'Big tail bow', 6, p('M0 0L-29 -19Q-34 0 -29 19Z', '#ff4f9a') + p('M0 0L29 -19Q34 0 29 19Z', '#ff4f9a') + p('M-7 -8H7V8H-7Z', '#c22a70')),
  S('', 'tail', 'lantern', 'Glowing lantern', 10, `<circle r="34" fill="#ffe14d" opacity=".35"/>` + l('M0 -30V-20', ink, 4) + p('M-12 -20H12L16 14H-16Z', '#ffe14d') + p('M-14 -25H14V-17H-14ZM-18 13H18V21H-18Z', '#7a1b2c') + p('M0 -10Q9 2 0 9Q-9 2 0 -10Z', '#ff7a1f')),
  S('', 'tail', 'pinwheel', 'Pinwheel', 6, l('M0 0V32', '#8a5a34', 5) + ['#e8452f', '#ffe14d', '#35d6c0', '#7a3fd0'].map((c, i) => `<g transform="rotate(${i * 90})">${p('M0 0L0 -28Q22 -24 14 -4Z', c)}</g>`).join('') + o(0, 0, 4, '#fff', 2.5)),
  S('', 'tail', 'sock', 'Stripy tail sock', 6, p('M-13 -26H13V6Q26 8 26 18Q24 26 8 24H-13Z', '#35d6c0') + p('M-15 -30H15V-19H-15Z', '#fff1dc') + l('M-11 -10H11M-11 2H11M-11 14H22', '#ff4f9a', 5)),
  S('', 'skin', 'bumblebee', 'Bumblebee scales', 15, ['#ffc21a', '#2b2118', '#fff3b8', '#dff6ff']),
  S('', 'skin', 'watermelon', 'Watermelon scales', 15, ['#2f8a3a', '#17562a', '#ff5a6e', '#8fdc5a']),
  S('', 'skin', 'sunset', 'Sunset scales', 15, ['#ff7a3d', '#b0307a', '#ffe14d', '#7a3fd0']),
  S('', 'skin', 'cocoa', 'Hot cocoa scales', 15, ['#8a5236', '#54301f', '#fff6ea', '#ff9dc6'])];
Object.assign(SHOP.find(r => r.id === 'mane'), { only: true, back: burst(17, 84, 62, '#a8501c', 8, -50) + burst(17, 66, 48, '#d9742a', 8, -50) }); // worn only behind the head; `art` is its picture in the shop
export const SETS = [['yeti', 'Yeti'], ['pirate', 'Sea captain'], ['diver', 'Deep sea diver'], ['robot', 'Robot'], ['alien', 'Alien'], ['lion', 'Lion'], ['shark', 'Shark'], ['kitty', 'Kitty'], ['knight', 'Knight'], ['winter', 'Winter holiday'], ['party', 'Party jester'], ['space', 'Astronaut']].map(([id, name]) => ({ id, name, items: SHOP.filter(r => r.set === id) }));
export const spent = (swag = []) => SHOP.reduce((n, r) => n + (swag.includes(r.id) ? r.cost : 0), 0);
