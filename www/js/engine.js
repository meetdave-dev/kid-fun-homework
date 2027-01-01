// Pure spelling logic. No screen, storage or speech code, so it can move to any platform.
export const GAPS = [0, 1, 3, 7, 14, 30]; // days until a word returns, by box
export const MASTERED = 3;

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}
export const clean = s => s.normalize('NFC').replace(/[\u2018\u2019]/g, "'").trim().replace(/\s+/g, ' ');
export const id = w => clean(w).toLowerCase();
export const isRight = (word, typed) => id(word) === id(typed);

// Each letter of the word, marked true where the attempt had it in order.
export function compare(word, typed) {
  const a = id(word), b = id(typed);
  const t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const ok = Array(a.length).fill(false);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { ok[i] = true; i++; j++; }
    else if (t[i + 1][j] >= t[i][j + 1]) i++;
    else j++;
  }
  return [...clean(word)].map((ch, i) => ({ ch, ok: ok[i] }));
}

// Repeats on the same day do not raise a word: it has to be remembered later.
export function record(entry, right, today) {
  const e = entry || { box: 0, due: today, right: 0, wrong: 0 };
  let { box, due } = e;
  if (!right) { box = 0; due = addDays(today, 1); }
  else if (!entry || due <= today) { box = Math.min(box + 1, GAPS.length - 1); due = addDays(today, GAPS[box]); }
  return { box, due, right: e.right + (right ? 1 : 0), wrong: e.wrong + (right ? 0 : 1) };
}
export const dueWords = (words, progress, today) =>
  words.filter(x => progress[id(x.w)] && progress[id(x.w)].due <= today);
export const mastered = (words, progress) =>
  words.filter(x => (progress[id(x.w)]?.box || 0) >= MASTERED).length;

// The speller score, 0 to 100. A word counts more each time it is remembered on a later day, and in full once mastered.
export const credit = e => !e ? 0 : [e.right ? .2 : 0, .4, .7, 1][Math.min(e.box, MASTERED)];
// The goal is a number of mastered words, so adding words to the bank never lowers anyone's score.
export const GOAL = 300;
export const score = (words, progress) => Math.min(100, 100 * words.reduce((n, w) => n + credit(Object.hasOwn(progress, id(w)) ? progress[id(w)] : null), 0) / GOAL);
export const weekStart = day => { const [y, m, d] = day.split('-').map(Number); return addDays(day, -((new Date(y, m - 1, d).getDay() + 6) % 7)); }; // Monday
export const weekNumber = day => { const [y, m, d] = weekStart(day).split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 6048e5); };
export const weekCount = (counts = {}, today) => { const from = weekStart(today); return Object.keys(counts).reduce((n, k) => n + (k >= from && k <= today ? counts[k] : 0), 0); };
export function weeksLeft(today) { // until the school year ends, in the middle of June
  const [y, m, d] = today.split('-').map(Number), end = Date.UTC(y + (m > 6 || (m === 6 && d >= 15) ? 1 : 0), 5, 15);
  return Math.max(1, (end - Date.UTC(y, m - 1, d)) / 6048e5);
}

export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Due words first, then new ones, then the rest.
export function pickRound(words, progress, today, size = 10, rnd) {
  const rank = x => { const p = progress[id(x.w)]; return !p ? 1 : p.due <= today ? 0 : 2 + p.box; };
  return shuffle(shuffle(words, rnd).sort((a, b) => rank(a) - rank(b)).slice(0, size), rnd);
}
// A game round: mostly words never tried before, plus a few that are due for review.
// `first` holds ids to offer before other new words. `missed` puts missed words at the front of the reviews.
export const REVIEWS = .4; // the most of a round that reviews may fill while there are new words left
export function mixRound(words, progress, today, size, { first = new Set(), missed = false, rnd } = {}) {
  const at = x => Object.hasOwn(progress, id(x.w)) ? progress[id(x.w)] : null, by = f => (a, b) => f(a) - f(b);
  const justSeen = e => e.due === addDays(today, e.box ? GAPS[e.box] : 1); // tried today
  const all = shuffle(words, rnd), fresh = all.filter(x => !at(x)).sort(by(x => first.has(id(x.w)) ? 0 : 1));
  const due = all.filter(x => at(x) && at(x).due <= today).sort(by(x => missed && at(x).wrong ? 0 : 1));
  const rest = all.filter(x => at(x) && at(x).due > today).sort(by(x => (justSeen(at(x)) ? 10 : 0) + at(x).box));
  const some = due.slice(0, Math.floor(size * REVIEWS));
  return shuffle([...some, ...fresh, ...due.slice(some.length), ...rest].slice(0, size), rnd);
}
// One word per line, or commas. "their: They lost their hats." adds a sentence.
export function parseWords(text) {
  const seen = new Set(), out = [];
  for (const line of text.split(/\n/)) {
    const at = line.indexOf(':');
    const parts = at > 0 ? [[line.slice(0, at), line.slice(at + 1)]] : line.split(/[,;]/).map(w => [w, '']);
    for (let [w, s] of parts) {
      w = clean(w.replace(/^\s*(\d+[.)]|[-*\u2022])\s*/, '')).replace(/[^\p{L}' -]/gu, '').trim();
      if (!w || w.length > 40 || seen.has(id(w))) continue;
      seen.add(id(w)); out.push({ w, s: clean(s) });
    }
  }
  return out;
}
export function blank(sentence, word) {
  const esc = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return sentence.replace(new RegExp(`(?<!\\p{L})${esc}(?!\\p{L})`, 'giu'), '_____');
}
