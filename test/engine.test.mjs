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
import { dragon } from '../www/js/dragon.js';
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
  for (const r of G.SHOP) { assert(D.SLOTS.includes(r.slot) && r.cost > 0 && (r.slot === 'skin' ? r.colors.length === 4 : r.slot === 'suit' ? (r.see < 1 || r.colors.length === 4) && r.parts.hat && !/NaN|undefined/.test(Object.values(r.parts)) : r.art && !/NaN|undefined/.test(r.art)), r.id); assert.equal(D.reward(r.id), r); }
  assert.deepEqual(D.putOn({ hat: 'cap', bag: 'tacobag', skin: 'gold' }, [D.reward('chicken')]), { bag: 'tacobag', suit: 'chicken' });
  assert.deepEqual(D.putOn({ suit: 'chicken' }, [D.reward('cap')]), { suit: '', hat: 'cap' }); assert.deepEqual(D.putOn({ suit: 'chicken' }, [D.reward('tacobag')]), { suit: 'chicken', bag: 'tacobag' }); assert.deepEqual(D.putOn(undefined, []), {});
  const cloak = { suit: 'cloak' }, plain = dragon('reef', 3, true), faint = dragon('reef', 3, true, cloak); assert(!/opacity="0?.17"/.test(plain)); for (const n of [0, 1, 4]) assert(dragon('reef', n, false, cloak).includes('<g opacity="0.17">')); assert(faint.indexOf('class="fire"') > faint.indexOf('M302 58Q318'), 'fire stays bright'); assert.equal(faint.split('class="fire"').length, 2); assert.equal(faint.split('<g').length, faint.split('</g>').length); assert.deepEqual(D.palette(['a', 'b', 'c'], cloak), ['a', 'b', 'c']);
  for (const s of G.SETS) { assert(s.items.length >= 3, s.id); assert.equal(new Set(s.items.map(r => r.slot)).size, s.items.length, s.id); }
  const cost = id => D.reward(id).cost, base = { ...T.newTower(), cleared: 4, got: [1, 2, 3] };
  const a = side({ player: { counts: { '2026-12-30': 6 }, tower: { ...base, swag: ['tailbow', 'bunny'] } } }), b = side({ player: { counts: { '2026-12-31': 5 }, tower: { ...base, swag: ['bunny'] } } });
  const m = S.merge(a, b); assert.deepEqual(m.player.tower.swag, ['bunny', 'tailbow']); assert.equal(m.player.tower.gems, 3 + 40 + 11 - cost('bunny') - cost('tailbow')); assert.deepEqual(S.merge(b, a).player.tower.swag, m.player.tower.swag);
  assert.equal(D.owned(1, 0, ['bunny']).length, 2); assert(G.SHOP.filter(r => r.slot === 'hair').length > 5 && G.SHOP.filter(r => r.slot === 'bag').length > 5);
});

import { Guard, wave, LIVES } from '../www/js/guard.js';
const hold = (cleared, aim) => { // plays a bridge battle the way a fairly quick kid might: looks twice a second or so, and is a bit off
  const s = { ...T.newTower(), cleared, camp: cleared * 10, best: cleared * 10, energy: 60 }, t = new Guard(s), n = { again: 0, boss: 0, lost: 0 }; let i = 0, used = 0, to = 0;
  for (; !n.boss && n.again < 3 && i < 120 * 900; i++) {
    if (i % 45 === 0) to = aim(t) + Math.sin(i) * 45;
    const was = s.energy, ev = t.step(1 / 120, { left: to < t.x - 8, right: to > t.x + 8, blaze: aim !== idle && i % 480 < 400 }); used += Math.max(0, was - s.energy); if (s.energy <= 0) s.energy = 36;
    for (const e of ev) if (e in n) n[e]++;
    if (t.breach) { n.words = (n.words || 0) + t.breach; t.rescue((n.words * 7) % 10 < 6); } // spells about six in ten stands right
  }
  return { ...n, won: t.won, crew: t.crew, secs: Math.round(i / 120), used: Math.round(used), camp: s.camp, gems: s.gems, got: s.got };
};
const idle = () => 0, first = l => l.slice().sort((a, b) => a.z - b.z)[0];
const both = t => { const f = first(t.foes), b = first(t.barrels); return b && b.z < 850 && (!f || f.z > 520) ? 100 : f ? f.x : -90; };
test('the bridge can be held at every stage, costs about a tank, gives a fight, and doing nothing loses', () => {
  let words = 0; const all = [2, 6, 10, 14, 22, 42];
  for (const cleared of all) { const r = hold(cleared, both); words += r.words || 0; console.log(`# bridge ${cleared}: ${JSON.stringify({ ...r, got: r.got.length })}`); assert(r.boss && r.again <= 1, `bridge ${cleared}`); assert.equal(r.camp, (cleared + 1) * 10); assert(r.used < 120); }
  assert(hold(2, both).words >= 3, 'even the first bridge breaks through a few times'); assert(words / all.length < 15, 'but it is not a wall');
  assert.equal(hold(2, idle).again, 3); assert.deepEqual(wave(20, 3), wave(20, 3));
});
test('when the horde reaches her, the battle waits, and perfect spelling blasts it back', () => {
  const s = { ...T.newTower(), cleared: 2, camp: 20, best: 20, energy: 60 }, t = new Guard(s); t.step(1 / 120, {}); t.rest = 0; t.busy = true; t.crew = 0;
  const foe = (type, z, hp) => ({ type, x: 0, z, hp, max: hp, speed: 90, r: 24, step: 0 }); t.foes = [foe('grunt', .1, 1), foe('grunt', 200, 9), foe('giant', 300, 80), foe('grunt', 900, 2)];
  assert(t.step(1 / 120, {}).includes('breach')); assert.equal(t.breach, 1); const z = t.foes[0].z; t.step(1, {}); assert.equal(t.foes[0].z, z);
  t.crew = 0; t.rescue(true); assert.equal(t.crew, 2); t.crew = 0; assert.equal(t.hearts, LIVES); assert.deepEqual(t.foes.map(f => [f.type, f.hp]), [['giant', 55], ['grunt', 2]]); assert(t.step(1 / 120, {}).includes('boom'));
  t.safe = 0; t.foes = [foe('giant', .1, 60)]; t.step(1 / 120, {}); assert.equal(t.breach, 2); t.rescue(false); assert.equal(t.hearts, LIVES - 1); assert.equal(t.foes[0].z, 700);
});
test('a run out of energy on the bridge waits for spelling, and a full loss keeps the camp', () => {
  const s = { ...T.newTower(), cleared: 2, camp: 25, best: 25, energy: .01 }, t = new Guard(s); assert.equal(t.now, 6); let empty = 0;
  for (let i = 0; i < 600; i++) if (t.step(1 / 120, { blaze: true }).includes('empty')) empty++; assert.equal(empty, 1);
  let again = false; const asked = []; for (let i = 0; i < 12000 && !again; i++) { again = t.step(1 / 120, {}).includes('again'); if (t.breach) { asked.push(t.breach); t.rescue(false); } } assert(again); assert.deepEqual(asked, [1, 2, 3]); assert.equal(t.now, 6); assert.equal(t.hearts, LIVES); assert.equal(s.camp, 25);
  const done = new Guard({ ...T.newTower(), cleared: 2, camp: 30, best: 30 }); assert.deepEqual(done.step(1 / 120, {}), ['boss']);
});

import { Dash, track, AIR, HEARTS as RUN_HEARTS } from '../www/js/dash.js';
const run = (cleared, late, pilot) => { // plays one run, jumping up to `late` seconds early or late
  const s = { ...T.newTower(), cleared, camp: cleared * 10, best: cleared * 10, energy: 60 }, t = new Dash(s), n = { bump: 0, again: 0, boss: 0 }, r = T.rng(5); let i = 0, used = 0, held = 0, last, off = 0;
  for (; !n.boss && n.again < 3 && i < 120 * 300; i++) {
    const o = t.map.things.find(o => t.at(o) + o.w / 2 + 20 > t.x); if (o !== last) { last = o; off = (r() * 2 - 1) * late; }
    const d = o ? (t.at(o) - t.x) / (t.speed + (o.type === 'ball' ? 130 : 0)) : 9, press = !!o && o.type !== 'high' && t.on && d < AIR / 2 + off; if (press) held = 60;
    const was = s.energy, ev = t.step(1 / 120, pilot || { press, hold: held-- > 0, duck: o?.type === 'high' && d < .35 }); used += Math.max(0, was - s.energy); if (s.energy <= 0) s.energy = 36;
    for (const e of ev) if (e in n) n[e]++;
  }
  return { ...n, secs: Math.round(i / 120), used: Math.round(used), camp: s.camp, lock: t.lock };
};
test('every run can be finished, even with sloppy jumps, and standing still or only jumping loses', () => {
  for (const cleared of [3, 7, 11, 15, 19, 43]) { const r = run(cleared, .12); console.log(`# run ${cleared}: ${JSON.stringify(r)}`); assert(r.boss && r.again === 0 && r.bump <= 1, `run ${cleared}`); assert.equal(r.camp, r.lock); assert(r.used < 60); assert.deepEqual(new Set(track(cleared).things.map(o => o.type)).has('high'), true); }
  assert.equal(run(3, 0, {}).again, 3); assert.equal(run(3, 0, { press: true, hold: true }).again, 3);
});
test('a run waits when energy is gone, goes back to the flag after three hits, and never pays a gem twice', () => {
  const s = { ...T.newTower(), cleared: 3, camp: 35, best: 35, energy: 0 }, t = new Dash(s), x = t.x; let empty = 0; for (let i = 0; i < 300; i++) if (t.step(1 / 120, {}).includes('empty')) empty++;
  assert.equal(empty, 1); assert.equal(t.x, x); s.energy = 60; t.ready(); let hits = 0, again = false; for (let i = 0; i < 9000 && !again; i++) { const ev = t.step(1 / 120, {}); hits += ev.includes('bump'); again = ev.includes('again'); }
  assert(again); assert.equal(hits, RUN_HEARTS); assert.equal(t.x, x); assert.equal(s.camp, 35); const ids = Array.from({ length: 40 }, (_, i) => track(i).gems.map(g => g.id)).flat(); assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(new Dash({ ...T.newTower(), cleared: 3, camp: 40, best: 40 }).step(1 / 120, {}), ['boss']);
});
test('climbs, dives, bridges and runs come up equally often', () => { const n = {}; for (let i = 0; i < 40; i++) n[T.course(i)] = (n[T.course(i)] || 0) + 1; assert.deepEqual(n, { climb: 10, dive: 10, guard: 10, dash: 10 }); });
