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
