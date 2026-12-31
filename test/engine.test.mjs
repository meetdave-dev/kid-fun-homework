import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as E from '../www/js/engine.js';
const bank = JSON.parse(fs.readFileSync(new URL('../www/words.json', import.meta.url)));
test('every bank word is unique and hidden in its sentence', () => {
  const seen = new Set();
  for (const l of bank.levels.flatMap(x => x.lists)) { assert.equal(l.words.length, 10);
    for (const [w, s] of l.words) { assert(!seen.has(E.id(w)), w); seen.add(E.id(w)); const b = E.blank(s, w); assert(b.includes('_____') && !b.toLowerCase().includes(E.id(w)), w); } }
});
test('compare marks missed letters', () => assert.equal(E.compare('separate', 'seperate').filter(x => !x.ok).map(x => x.ch).join(''), 'a'));
test('schedule', () => {
  let e = E.record(null, true, '2026-12-30'); assert.deepEqual([e.box, e.due], [1, '2026-12-31']);
  assert.equal(E.record(e, true, '2026-12-30').box, 1);
  e = E.record(e, true, '2026-12-31'); assert.equal(e.due, '2027-01-03');
  e = E.record(e, true, '2027-01-03'); assert.equal(e.box, E.MASTERED);
  assert.deepEqual([E.record(e, false, '2027-01-03').box, E.record(e, false, '2027-01-03').due], [0, '2027-01-04']);
});
test('parse lists', () => assert.deepEqual(E.parseWords('1. cat, dog\ntheir: They lost their hats.\nCat\ndon\u2019t'), [{w:'cat',s:''},{w:'dog',s:''},{w:'their',s:'They lost their hats.'},{w:"don't",s:''}]));
test('every bank word and sentence has a recording', () => {
  for (const [w] of bank.levels.flatMap(x => x.lists.flatMap(l => l.words))) for (const end of ['', '-s'])
    assert(fs.statSync(new URL(`../www/audio/${w.toLowerCase()}${end}.mp3`, import.meta.url)).size > 2000, w + end);
});
import * as T from '../www/js/tower.js';
// A simple robot climbs the real physics. Every floor must be possible, and one tank must last a fair while.
test('a robot can climb 60 floors, and bosses block the way', () => {
  const s = T.newTower(); let t = new T.Tower(s), used = 0, stuck = 0, last = 0;
  while (s.best < 60) {
    assert(stuck++ < 120 * 60 * 20, `stuck near floor ${s.best}`);
    if (s.energy < 1) { s.energy = 40; }
    const on = t.on, aim = (last = on ?? last) + 1, goal = T.platform(on === null && t.vy < 0 && t.y < aim * T.FH - 50 && !t.flap ? Math.max(0, Math.floor(t.y / T.FH)) : aim), here = on !== null && T.platform(on), gx = goal.type === 'camp' ? t.x : t.px(goal);
    const dx = gx - t.x, reach = goal.w / 2 + 75, i = { left: dx < -6, right: dx > 6, hold: true, press: false };
    if (on !== null) {
      if (Math.abs(dx) < reach || here.type === 'crumble') i.press = true;
      else { const e = here.w / 2 - 8, off = t.x - t.px(here); if ((dx > 0 && off > e) || (dx < 0 && off < -e)) { i.left = i.right = false; if (goal.type !== 'moving' || Math.abs(dx) < reach + 45) i.press = true; } }
    } else if (t.vy < 60 && t.flap && t.y < goal.f * T.FH + 20) i.press = true;
    const was = s.energy, ev = t.step(1 / 120, i); if (s.energy < was) used++;
    assert(t.y <= t.lock * T.FH + 96);
    if (ev.includes('spring')) last = Math.round(t.y / T.FH);
    if (ev.includes('boss')) { assert.equal(t.on, t.lock); s.cleared++; }
  }
  console.log(`# robot: ${used} energy for 60 floors, ${s.gems} gems`);
  assert(used < 60 * 5);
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
