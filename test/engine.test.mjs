import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as E from '../www/js/engine.js';
const bank = JSON.parse(fs.readFileSync(new URL('../www/words.json', import.meta.url)));
const lists = [...bank.shared, ...bank.levels.flatMap(x => x.lists)];
test('every bank word is unique and hidden in its sentence', () => {
  const seen = new Set();
  for (const l of lists) { assert.equal(l.words.length, 10);
    for (const [w, s] of l.words) { assert(!seen.has(E.id(w)), w); seen.add(E.id(w)); const b = E.blank(s, w); assert(b.includes('_____') && (w.length < 5 || !b.toLowerCase().includes(E.id(w))), w); } }
});
test('compare marks missed letters', () => assert.equal(E.compare('separate', 'seperate').filter(x => !x.ok).map(x => x.ch).join(''), 'a'));
test('sound-alikes are all in the bank, and no sentence gives away or mixes up its twin', () => {
  const s = new Map(lists.flatMap(l => l.words.map(([w, s]) => [E.id(w), s])));
  for (const t of bank.twins) for (const w of t) { assert(s.has(w), w); for (const o of t) assert.equal(E.blank(s.get(w), w).toLowerCase(), E.blank(E.blank(s.get(w), w), o).toLowerCase(), `${w} / ${o}`); }
});
test('the score climbs to 100 as words are remembered, and slips on a miss', () => {
  const words = [...bank.shared, ...bank.levels[0].lists].flatMap(l => l.words.map(([w]) => w)), p = {}; let day = '2027-01-04', last = 0;
  assert.equal(words.length, 600); words.length = E.GOAL; assert.equal(E.score(words, p), 0);
  for (const gap of [1, 3, 0]) { for (const w of words) p[E.id(w)] = E.record(p[E.id(w)], true, day); const n = E.score(words, p); assert(n > last); last = n; day = E.addDays(day, gap); }
  assert.equal(last, 100); p.there = E.record(p.there, false, day); assert(E.score(words, p) < 100 && E.score(words, p) > 99);
  assert.equal(Math.round(E.weeksLeft('2027-06-01')), 2); assert(E.weeksLeft('2027-06-15') > 50);
});
test('adding words never lowers a score, and it stops at 100', () => {
  const p = { cat: { box: 3, due: '2027-01-01', right: 3, wrong: 0 } };
  assert.equal(E.score(['cat'], p), E.score(['cat', 'dog', 'emu'], p));
  const many = Array.from({ length: 400 }, (_, i) => `w${i}`); assert.equal(E.score(many, Object.fromEntries(many.map(w => [w, p.cat]))), 100);
});
test('game rounds are mostly new words, even with a pile of reviews', () => {
  const words = Array.from({ length: 60 }, (_, i) => ({ w: `w${i}` })), day = '2027-01-10', p = {};
  for (let i = 0; i < 30; i++) p[`w${i}`] = { box: i < 5 ? 0 : 1, due: day, right: 1, wrong: i < 5 ? 1 : 0 };
  const isNew = x => !p[x.w];
  for (let i = 0; i < 50; i++) {
    assert.equal(E.mixRound(words, p, day, 3).filter(isNew).length, 2);
    const boss = E.mixRound(words, p, day, 10, { missed: true }), old = boss.filter(x => !isNew(x));
    assert.equal(new Set(boss.map(x => x.w)).size, 10); assert.equal(old.length, 4); assert(old.every(x => p[x.w].wrong));
  }
  assert(E.mixRound(words, p, day, 3, { first: new Set(['w40', 'w41']) }).filter(isNew).every(x => ['w40', 'w41'].includes(x.w)));
  // a missed word rests until tomorrow, and nothing repeats in a day while new words last
  const seen = new Set(), q = {}; for (let n = 0; n < 20; n++) for (const x of E.mixRound(words, q, day, 3, { missed: true })) { assert(!seen.has(x.w), x.w); seen.add(x.w); q[x.w] = E.record(null, n % 2 > 0, day); }
  // with no new words left it still fills the round, with words not tried today first
  q.w7 = { box: 2, due: '2027-01-11', right: 2, wrong: 0 }; const last = E.mixRound(words, q, day, 3); assert.equal(last.length, 3); assert(last.some(x => x.w === 'w7'));
});
test('schedule', () => {
  let e = E.record(null, true, '2026-12-30'); assert.deepEqual([e.box, e.due], [1, '2026-12-31']);
  assert.equal(E.record(e, true, '2026-12-30').box, 1);
  e = E.record(e, true, '2026-12-31'); assert.equal(e.due, '2027-01-03');
  e = E.record(e, true, '2027-01-03'); assert.equal(e.box, E.MASTERED);
  assert.deepEqual([E.record(e, false, '2027-01-03').box, E.record(e, false, '2027-01-03').due], [0, '2027-01-04']);
});
test('parse lists', () => assert.deepEqual(E.parseWords('1. cat, dog\ntheir: They lost their hats.\nCat\ndon\u2019t'), [{w:'cat',s:''},{w:'dog',s:''},{w:'their',s:'They lost their hats.'},{w:"don't",s:''}]));
test('every bank word and sentence has a recording', () => {
  for (const [w] of lists.flatMap(l => l.words)) for (const end of ['', '-s'])
    assert(fs.statSync(new URL(`../www/audio/${w.toLowerCase()}${end}.mp3`, import.meta.url)).size > 2000, w + end);
});
import * as T from '../www/js/tower.js';
import { Dive, DW } from '../www/js/dive.js';
// A simple robot plays the real physics. Every floor must be possible, and three words must buy a good long run.
test('a robot can cross and climb 60 floors, and bosses block the way', () => {
  const s = T.newTower(), t = new T.Tower(s); let used = 0, bumps = 0, pops = 0, was, at = t.on, from = 0;
  for (let n = 0; s.best < 60; n++) {
    assert(n - from < 120 * 120, `stuck near floor ${s.best}`);
    if (s.energy < 1) s.energy = 40;
    if (t.on) at = t.on;
    const r = T.row(at.f), last = at.i === r.isles.length - 1, goal = last ? null : r.isles[at.i + 1], gx = goal ? t.px(goal) : r.lift.x, dx = gx - t.x, i = { left: dx < -6, right: dx > 6, hold: true, press: false, fire: n % 60 === 0 };
    if (goal && t.on) { const edge = at.w / 2 - (t.x - t.px(at)) * r.dir; if (edge < 12 || at.type === 'crumble') i.press = true; }
    if (goal && !t.on && t.vy < 0 && t.y < goal.y + 40 && Math.abs(dx) > goal.w / 2) i.press = true;
    was = s.energy; const best = s.best, ev = t.step(1 / 120, i); if (s.energy < was) used++;
    if (s.best > best) from = n;
    if (ev.includes('spring')) at = [...T.row(t.floor).isles].sort((a, b) => Math.abs(t.px(a) - t.x) - Math.abs(t.px(b) - t.x))[0];
    if (ev.includes('bump')) bumps++; if (ev.includes('pop')) pops++;
    assert(t.y <= t.lock * T.FH + 221);
    if (ev.includes('boss')) { assert.equal(t.on.f, t.lock); s.cleared++; }
  }
  console.log(`# robot: ${used} energy for 60 floors, ${s.gems} gems, ${pops} pops, ${bumps} bumps`);
  assert(used < 60 * 6);
});
const fly = (cleared, pilot) => { // plays one dive and reports how it went
  const s = { ...T.newTower(), cleared, camp: cleared * 10, best: cleared * 10, energy: 60 }, t = new Dive(s), n = { bump: 0, gulped: 0, again: 0, tired: 0, boss: 0 }; let i = 0, used = 0;
  for (; !n.boss && n.again < 3 && i < 120 * 120; i++) {
    const was = s.energy, ev = t.step(1 / 120, { press: false, fire: i % 50 === 0, ...pilot(t) }); used += Math.max(0, was - s.energy); if (s.energy < 1) s.energy = 60;
    for (const e of ev) if (e in n) n[e]++;
  }
  return { ...n, secs: Math.round(i / 120), used: Math.round(used), camp: s.camp, lock: t.lock };
};
const steer = t => { const h = t.map.hazards.filter(h => h.y < t.y + 75).sort((a, b) => b.y - a.y)[0], gx = t.on ? (h && h.safe < DW / 2 ? 200 : DW - 200) : h ? h.safe : DW / 2, dx = gx - t.x; return { h, dx, left: dx < -8, right: dx > 8 }; };
test('a careful robot can dive to every boss, opening its wings only when it needs time', () => {
  for (const cleared of [1, 3, 5, 7, 9, 11]) {
    const r = fly(cleared, t => { const { h, dx, left, right } = steer(t), time = h ? (t.y - h.y - 60) / 340 : 9; return { left, right, hold: !t.spent && Math.abs(dx) / 290 + .12 > time }; });
    console.log(`# dive ${cleared}: ${JSON.stringify(r)}`);
    assert(r.boss && r.again === 0 && r.bump <= (cleared < 4 ? 1 : 3), `dive ${cleared}: ${JSON.stringify(r)}`); assert.equal(r.camp, r.lock);
  }
});
test('holding the wings open the whole way does not work: they tire, and the gulper catches a slow dragon', () => {
  const s = { ...T.newTower(), cleared: 1, camp: 10, best: 10, energy: 60 }, t = new Dive(s); let open = 0, tired = 0; t.map = { ...t.map, hazards: [], gems: [] };
  for (let i = 0; i < 700; i++) { if (t.step(1 / 120, { right: i < 90, hold: true }).includes('tired')) tired++; if (t.open) open++; }
  assert.equal(tired, 1); assert(open / 120 < 3.2, `open for ${open / 120}s`);
  const u = new Dive({ ...T.newTower(), cleared: 1, camp: 10, best: 10, energy: 60 }); u.map = t.map; let gulped = false; for (let i = 0; i < 1800 && !gulped; i++) { u.wings = 1; gulped = u.step(1 / 120, { right: i < 90, hold: true }).includes('gulped'); } assert(gulped);
});
test('missing a jump puts you back on the last island, not the floor below', () => {
  const s = { ...T.newTower(), camp: 5, best: 5 }, t = new T.Tower(s), isle = T.row(6).isles[0]; t.land(isle, []); t.x = isle.x; let saved = false;
  for (let n = 0; n < 600 && !saved; n++) saved = t.step(1 / 120, { right: true }).includes('rescue');
  assert(saved); for (let n = 0; n < 120; n++) t.step(1 / 120, {}); assert.equal(t.on, isle);
});
test('jumping straight up under a gust does not skip a floor', () => {
  const t = new T.Tower(T.newTower()); let top = 0; for (let n = 0; n < 400; n++) { t.step(1 / 120, { press: n === 10 || n === 60 }); top = Math.max(top, t.y); }
  assert(top > 200 && top < T.FH, `reached ${top}`);
});
test('no gap is wider than a jump and flap', () => {
  for (let f = 1; f < 200; f++) { const r = T.row(f); for (let i = 1; i < r.isles.length; i++) { const a = r.isles[i - 1], b = r.isles[i]; assert(Math.abs(a.x - b.x) - a.w / 2 - b.w / 2 + a.amp + b.amp < 240, `floor ${f}`); } }
});
test('the tower remembers camps and tricky words earn more', () => {
  const t = new T.Tower({ ...T.newTower(), camp: 15, cleared: 1 }); assert.equal(t.y, 15 * T.FH);
  assert(T.fuelFor(true, T.isTricky('cat', { wrong: 1 })) > T.fuelFor(true, T.isTricky('cat')));
  const s = T.newTower(); T.addEnergy(s, 99); assert.equal(s.energy, T.MAX_ENERGY);
});
import * as S from '../www/js/sync.js';
const side = (o = {}) => ({ lists: [], deleted: {}, ...o, player: { id: 'me', name: 'A', level: 'a', setAt: 1, progress: {}, days: [], ...o.player } });
test('two devices merge without losing anything', () => {
  const a = side({ player: { days: ['2026-12-30'], progress: { cat: { box: 2, due: '2027-01-03', right: 2, wrong: 0 }, dog: { box: 0, due: '2026-12-31', right: 0, wrong: 1 } }, tower: { ...T.newTower(), at: 5, camp: 5, best: 7, got: [1, 2], gems: 2, energy: 3 } }, lists: [{ id: 'x', at: 1, title: 'old' }, { id: 'gone', at: 1 }] });
  const b = side({ player: { name: 'B', setAt: 9, days: ['2026-12-31'], progress: { cat: { box: 1, due: '2026-12-31', right: 1, wrong: 0 }, constructor: { box: 1, due: '2027-01-01', right: 1, wrong: 0 } }, tower: { ...T.newTower(), at: 9, camp: 10, best: 10, cleared: 1, got: [2, 3], flames: [0, 1], gems: 0, energy: 30 } }, lists: [{ id: 'x', at: 4, title: 'new' }], deleted: { gone: 3 } });
  const m = S.merge(a, b);
  assert.deepEqual(m, S.merge(b, a)); assert.deepEqual(S.merge(m, a), m); assert.deepEqual(S.merge(m, b), m);
  assert.equal(m.player.name, 'B'); assert.equal(m.player.progress.cat.right, 2); assert.equal(m.player.progress.constructor.right, 1); assert.equal(Object.keys(m.player.progress).length, 3); assert.equal(m.player.days.length, 2);
  assert.deepEqual([m.player.tower.camp, m.player.tower.cleared, m.player.tower.energy, m.player.tower.gems], [10, 1, 30, 0]);
  assert.deepEqual(m.lists.map(l => l.title), ['new']);
});
test('the first boss can always be beaten by fixing misses, and three words buy a long climb', () => {
  assert(T.bossHearts(0) < T.SHIELDS); assert(T.FIXED * T.FUEL_WORDS >= 20); assert(T.fuelFor(true, false) * T.FUEL_WORDS >= 36);
});
import * as G from '../www/js/swag.js';
import * as D from '../www/js/wardrobe.js';
test('each boss unlocks one more prize, and the newest outfit wins when devices merge', () => {
  assert.equal(new Set(D.REWARDS.map(r => r.id)).size, D.REWARDS.length); assert.deepEqual([D.owned(0).length, D.owned(2).length, D.owned(999).length], [0, 2, D.REWARDS.length]);
  for (const r of D.REWARDS) assert(D.SLOTS.includes(r.slot) && (r.slot === 'skin' ? r.colors.length === 4 : r.art), r.id);
  const m = S.merge(side({ player: { wear: { hat: 'cap' }, setAt: 5 } }), side({ player: { setAt: 2 } })); assert.deepEqual(m.player.wear, { hat: 'cap' });
});
test('weeks start on Monday, and the super boss pays out once a week even after a merge', () => {
  assert.equal(E.weekStart('2026-12-31'), '2026-12-28'); assert.equal(E.weekStart('2027-01-03'), '2026-12-28'); assert.equal(E.weekStart('2027-01-04'), '2027-01-04');
  assert.equal(E.weekNumber('2027-01-04') - E.weekNumber('2027-01-03'), 1); assert.equal(E.weekCount({ '2026-12-27': 9, '2026-12-28': 3, '2026-12-31': 4 }, '2026-12-31'), 7); assert.equal(E.weekCount(undefined, '2026-12-31'), 0);
  const won = { ...T.newTower(), supers: ['2026-12-28'], gems: T.SUPER_GEMS }, m = S.merge(side({ player: { tower: won, counts: { '2026-12-31': 5 } } }), side({ player: { tower: structuredClone(won), counts: { '2026-12-31': 8 } } }));
  assert.deepEqual([m.player.tower.supers.length, m.player.tower.gems, m.player.counts['2026-12-31']], [1, T.SUPER_GEMS + 8, 8]);
  const old = T.newTower(); delete old.supers; assert.deepEqual(S.merge(side({ player: { tower: old } }), side({ player: { tower: old } })).player.tower.supers, []);
  assert.equal(D.owned(1, 2).length, 3); assert.equal(new Set([...D.REWARDS, ...D.SUPER].map(r => r.id)).size, D.REWARDS.length + D.SUPER.length);
});
test('a half push on the thumbstick moves slower than a full push, both ways', () => {
  for (const make of [() => new T.Tower(T.newTower()), () => new Dive({ ...T.newTower(), cleared: 1, camp: 10, best: 10 })]) {
    const run = input => { const t = make(), x = t.x; for (let i = 0; i < 24; i++) t.step(1 / 120, input); return t.x - x; };
    const full = run({ right: 1 }), half = run({ right: .5 }); assert(half > 0 && half < full * .7); assert.equal(run({ right: true }), full); assert(run({ left: .5 }) < 0);
  }
});
test('the swag shop: every piece is sound, costs come off once, and purchases survive a merge', () => {
  const all = [...D.REWARDS, ...D.SUPER, ...G.SHOP]; assert.equal(new Set(all.map(r => r.id)).size, all.length); assert(G.SHOP.filter(r => /scarf/i.test(r.name)).length >= 2);
  for (const r of G.SHOP) { assert(D.SLOTS.includes(r.slot) && r.cost > 0 && (r.slot === 'skin' ? r.colors.length === 4 : r.art && !/NaN|undefined/.test(r.art)), r.id); assert.equal(D.reward(r.id), r); }
  for (const s of G.SETS) { assert(s.items.length >= 3, s.id); assert.equal(new Set(s.items.map(r => r.slot)).size, s.items.length, s.id); }
  const cost = id => D.reward(id).cost, base = { ...T.newTower(), cleared: 4, got: [1, 2, 3] };
  const a = side({ player: { counts: { '2026-12-30': 6 }, tower: { ...base, swag: ['tailbow', 'bunny'] } } }), b = side({ player: { counts: { '2026-12-31': 5 }, tower: { ...base, swag: ['bunny'] } } });
  const m = S.merge(a, b); assert.deepEqual(m.player.tower.swag, ['bunny', 'tailbow']); assert.equal(m.player.tower.gems, 3 + 40 + 11 - cost('bunny') - cost('tailbow')); assert.deepEqual(S.merge(b, a).player.tower.swag, m.player.tower.swag);
  assert.equal(D.owned(1, 0, ['bunny']).length, 2); assert(G.SHOP.filter(r => r.slot === 'hair').length > 5 && G.SHOP.filter(r => r.slot === 'bag').length > 5);
});
