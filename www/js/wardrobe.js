import { SHOP } from './swag.js';
// Prizes for beating bosses: one each, in this order. What a player owns follows from the bosses beaten, so nothing extra is saved.
const ink = '#2b0d16', p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="3" stroke-linejoin="round" ${more}/>`, o = (x, y, r, fill, w = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="${w}"/>`, l = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const star = (x, y, r, fill) => p('M' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .48 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z', fill);
const flower = (x, y, c) => [0, 1, 2, 3, 4].map(i => o(+(x + 7 * Math.cos(i * 1.257)).toFixed(1), +(y + 7 * Math.sin(i * 1.257)).toFixed(1), 5.5, c, 2)).join('') + o(x, y, 4, '#ffd34d', 2);
// Clothes face right. A hat sits on 0,0. Face and neck pieces are centered on 0,0. Skins are body, shade, belly, wing.
export const REWARDS = [
  { id: 'cap', slot: 'hat', name: 'Baseball cap', art: p('M20 -9Q52 -12 60 3Q40 5 18 3Z', '#ffd34d') + p('M-32 3C-36 -40 24 -42 28 2Q0 8 -32 3Z', '#e8452f') + l('M-4 -30Q8 -16 8 3', ink, 2.5) + o(-4, -31, 4, '#ffd34d', 2.5) },
  { id: 'bowtie', slot: 'neck', name: 'Bow tie', art: p('M0 0L-29 -17Q-34 0 -29 17Z', '#ff4f9a') + p('M0 0L29 -17Q34 0 29 17Z', '#ff4f9a') + o(-20, -4, 3, '#fff1dc', 0) + o(-20, 7, 3, '#fff1dc', 0) + o(20, -4, 3, '#fff1dc', 0) + o(20, 7, 3, '#fff1dc', 0) + p('M-7 -8H7V8H-7Z', '#c22a70') },
  { id: 'bubblegum', slot: 'skin', name: 'Bubblegum scales', colors: ['#f06aa8', '#b93a78', '#ffe0ee', '#ff9dc6'] },
  { id: 'shades', slot: 'face', name: 'Cool shades', art: l('M-36 -9L-22 -6', ink, 5) + p('M-26 -10H0L-3 6Q-13 14 -23 6Z', '#1d2140') + p('M2 -10H28L25 6Q15 14 5 6Z', '#1d2140') + l('M-20 -5L-14 3M8 -5L14 3', '#7f93dc', 3) },
  { id: 'party', slot: 'hat', name: 'Party hat', art: p('M-24 3L2 -44L26 1Q0 9 -24 3Z', '#35d6c0') + l('M-17 -9Q2 -3 20 -11M-9 -24Q2 -19 12 -26', '#ff4f9a', 5) + o(2, -43, 6, '#ffd34d') },
  { id: 'gold', slot: 'skin', name: 'Golden scales', colors: ['#e0a21c', '#9c6410', '#fff3b8', '#ffd34d'] },
  { id: 'scarf', slot: 'neck', name: 'Cozy scarf', art: p('M10 4L28 44L10 50L-4 8Z', '#e8452f') + l('M8 26L20 21M13 38L24 33', '#fff1dc', 4) + p('M-32 -9Q0 4 32 -9Q36 4 30 10Q0 22 -30 10Q-36 2 -32 -9Z', '#e8452f') + l('M-16 -2L-15 12M2 1V15M19 -2L18 12', '#fff1dc', 4) },
  { id: 'cowboy', slot: 'hat', name: 'Cowboy hat', art: p('M-54 -10Q-34 8 0 5Q36 8 58 -10Q46 13 0 14Q-44 13 -54 -10Z', '#a8683c') + p('M-26 4C-28 -30 -20 -42 -10 -38Q0 -30 10 -38C22 -42 28 -28 28 4Q0 10 -26 4Z', '#a8683c') + l('M-25 -3Q0 4 27 -3', '#ffd34d', 6) },
  { id: 'galaxy', slot: 'skin', name: 'Galaxy scales', colors: ['#3a2a86', '#1d1550', '#9be8ff', '#b04fd8'] },
  { id: 'glasses', slot: 'face', name: 'Round glasses', art: l('M-36 -7L-24 -3', ink, 4) + `<g fill-opacity=".45">${o(-12, 0, 13, '#dff6ff', 4)}${o(17, 0, 13, '#dff6ff', 4)}</g>` + l('M1 -2Q3 -5 5 -2', ink, 4) },
  { id: 'wizard', slot: 'hat', name: 'Wizard hat', art: p('M-50 2Q0 -12 52 2Q40 14 0 14Q-40 14 -50 2Z', '#5a3fb0') + p('M-26 4Q-20 -22 -20 -44Q8 -34 28 3Q0 10 -26 4Z', '#5a3fb0') + star(-5, -15, 8, '#ffe14d') },
  { id: 'mint', slot: 'skin', name: 'Mint chip scales', colors: ['#7fdcb4', '#5b3a2e', '#fffbe8', '#b9f5d8'] },
  { id: 'medal', slot: 'neck', name: 'Champion medal', art: l('M-28 -12Q-14 10 0 18Q14 10 28 -12', '#e8452f', 9) + o(0, 30, 16, '#ffd34d') + star(0, 30, 9, '#fff1dc') },
  { id: 'patch', slot: 'face', name: 'Pirate patch', art: l('M-40 -16L34 -10', ink, 4) + p('M-14 -14H16Q18 12 1 14Q-16 12 -14 -14Z', '#1d1118') + l('M-5 -6L7 6M7 -6L-5 6', '#fff1dc', 3) },
  { id: 'beanie', slot: 'hat', name: 'Snow beanie', art: o(-2, -40, 8, '#fff1dc') + p('M-30 0C-32 -44 28 -46 30 0Z', '#3f8fc8') + l('M-23 -20L-14 -13L-5 -20L4 -13L13 -20L22 -13', '#fff1dc', 4) + p('M-34 -7Q0 -1 34 -7L34 7Q0 12 -34 7Z', '#fff1dc') },
  { id: 'lava', slot: 'skin', name: 'Lava scales', colors: ['#2e2226', '#150e12', '#ffb52e', '#ff5a1f'] },
  { id: 'flowers', slot: 'hat', name: 'Flower crown', art: l('M-34 0Q0 10 36 0', '#4d8a35', 7) + flower(-28, -3, '#ff9dc6') + flower(-9, 1, '#fff1dc') + flower(11, 1, '#ff7f6a') + flower(30, -3, '#b9a6ff') },
  { id: 'gems', slot: 'neck', name: 'Gem necklace', art: l('M-30 -12Q0 26 30 -12', '#ffd34d', 6) + p('M0 6L13 18L0 40L-13 18Z', '#35d6c0') + p('M-20 0L-12 7L-20 20L-28 7Z', '#ff4f9a') + p('M20 0L28 7L20 20L12 7Z', '#ff4f9a') },
  { id: 'chef', slot: 'hat', name: 'Chef hat', art: p('M-22 -8Q-42 -14 -32 -30Q-24 -40 -12 -34Q0 -48 14 -34Q30 -40 36 -26Q38 -12 24 -8Z', '#fff') + p('M-24 -14Q0 -8 26 -14V4Q0 10 -24 4Z', '#fff') },
  { id: 'neon', slot: 'skin', name: 'Neon scales', colors: ['#1b1b3a', '#0c0c20', '#d9ff3d', '#22f0a0'] },
  { id: 'phones', slot: 'hat', name: 'Headphones', art: l('M-26 22C-34 -34 30 -36 26 18', ink, 12) + l('M-26 22C-34 -34 30 -36 26 18', '#ff4f9a', 6) + p('M-38 14Q-38 4 -26 4Q-14 4 -14 16V32Q-14 42 -26 42Q-38 42 -38 32Z', '#35d6c0') },
  { id: 'stars', slot: 'face', name: 'Star glasses', art: l('M-38 -7L-24 -3', ink, 4) + star(-12, 0, 19, '#ffd34d') + star(20, 0, 19, '#ffd34d') + o(-12, 1, 6, '#1d2140', 0) + o(20, 1, 6, '#1d2140', 0) },
  { id: 'viking', slot: 'hat', name: 'Viking helmet', art: p('M-26 -10Q-56 -14 -50 -44Q-40 -26 -20 -24Z', '#fff1dc') + p('M26 -10Q56 -14 52 -44Q42 -26 20 -24Z', '#fff1dc') + p('M-30 2C-32 -44 30 -44 30 2Z', '#9aa3b5') + p('M-33 -6Q0 0 33 -6V6Q0 11 -33 6Z', '#d98a1f') + p('M-5 -34H5V-2H-5Z', '#d98a1f') },
  { id: 'unicorn', slot: 'skin', name: 'Unicorn scales', colors: ['#c9a6ff', '#7f8cf0', '#fff6b0', '#ff9ddb'] }];
// Only super bosses give these
export const SUPER = [
  { id: 'horns', slot: 'hat', name: 'Dread horns', art: p('M-22 4Q-60 -8 -50 -46Q-34 -24 -8 -14Z', '#2d1b52') + p('M22 4Q60 -8 52 -46Q36 -24 8 -14Z', '#2d1b52') + p('M-30 2Q0 -26 32 2Q0 12 -30 2Z', '#c01048') + o(0, -6, 6, '#ffe14d') },
  { id: 'nightmare', slot: 'skin', name: 'Nightmare scales', colors: ['#1a0d22', '#0c0512', '#ff3355', '#7a0f2e'] },
  { id: 'spikes', slot: 'neck', name: 'Spiked collar', art: [-24, -8, 8, 24].map((x, i) => p(`M${x - 7} ${i % 3 ? 7 : 3}L${x} ${i % 3 ? 27 : 21}L${x + 7} ${i % 3 ? 7 : 3}Z`, '#dfe3ee')).join('') + p('M-33 -11Q0 3 33 -11L32 5Q0 17 -32 5Z', '#1d1118') },
  { id: 'fireeyes', slot: 'face', name: 'Burning eyes', art: [-12, 18].map(x => p(`M${x - 13} 4Q${x - 14} -10 ${x - 5} -13Q${x - 4} -22 ${x + 4} -27Q${x + 3} -17 ${x + 10} -12Q${x + 15} -4 ${x + 12} 4Q${x} 13 ${x - 13} 4Z`, '#ff5a1f') + o(x, -1, 5, '#ffe14d', 0)).join('') },
  { id: 'skull', slot: 'hat', name: 'Skull crown', art: p('M-34 4L-40 -30L-20 -14L-16 -38L0 -20L16 -38L20 -14L42 -30L36 4Q0 12 -34 4Z', '#8f89ad') + p('M-13 -8Q-13 -24 0 -24Q13 -24 13 -8L8 -4V4H-8V-4Z', '#fff1dc') + o(-5, -11, 3.5, ink, 0) + o(5, -11, 3.5, ink, 0) },
  { id: 'phantom', slot: 'skin', name: 'Phantom scales', colors: ['#cfe8ee', '#7fa3b8', '#3df0d0', '#f4fdff'] }];
export const SLOTS = ['hat', 'hair', 'face', 'neck', 'bag', 'tail', 'skin', 'suit'];
export const owned = (cleared, supers = 0, swag = []) => [...REWARDS.slice(0, cleared), ...SUPER.slice(0, supers), ...SHOP.filter(r => swag.includes(r.id))];
export const reward = id => [...REWARDS, ...SUPER, ...SHOP].find(r => r.id === id);
export const palette = (kind, wear) => { const c = (reward(wear?.suit) || reward(wear?.skin))?.colors; return c ? [kind[0], kind[1], ...c] : kind; };
// The invisibility cloak: how well she can be seen, and a faded copy of any picture of her. `over` stays bright on top.
export const seen = wear => reward(wear?.suit)?.see ?? 1;
export const glint = (x, y, k) => `<path d="M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3Z" transform="translate(${x} ${y}) scale(${k})" fill="#fff" stroke="#5a4fc0" stroke-width="1.5"/>`;
export const veil = (wear, svg, over = '') => seen(wear) === 1 ? svg : svg.replace(/^(<svg[^>]*>)([^]*)<\/svg>$/, (_, open, inside) => `${open}<g opacity="${seen(wear)}">${inside}</g>${over}</svg>`);
// spots: where each piece goes on this picture, as [x, y, scale, turn]
const put = (art, [x, y, k, t]) => `<g transform="translate(${x} ${y}) rotate(${t}) scale(${k})">${art}</g>`;
// A suit covers everything but a bag. It can also use spots that other clothes don't: body, feet, eye, beak and rump.
export const putOn = (wear, items) => { const suit = items.find(r => r.slot === 'suit'), covered = items.some(r => r.slot !== 'bag'); return { ...(suit ? { bag: wear?.bag || '' } : wear), ...(covered && !suit ? { suit: '' } : {}), ...Object.fromEntries(items.map(r => [r.slot, r.id])) }; };
const suited = ({ parts }, spots, wear) => ['tail', 'body', 'feet', 'rump', 'neck', 'eye', 'beak', 'hat'].map(s => spots[s] && parts[s === 'rump' ? 'tail' : s] ? put(parts[s === 'rump' ? 'tail' : s], spots[s]) : '').join('') + (wear.bag && spots.bag ? put(reward(wear.bag).art, spots.bag) : '');
export const dress = (wear, spots) => reward(wear?.suit) ? suited(reward(wear.suit), spots, wear) : ['tail', 'bag', 'neck', 'hair', 'face', 'hat'].map(s => { const r = reward(wear?.[s]); return spots[s] && r?.slot === s && !r.only ? put(r.art, spots[s]) : ''; }).join('');
export const behind = (wear, spots) => reward(wear?.suit) ? '' : ['neck', 'hair'].map(s => { const r = reward(wear?.[s]); return spots[s] && r?.back ? put(r.back, spots[s]) : ''; }).join('');
