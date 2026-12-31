import * as E from './engine.js';
import { KINDS, STAGES, stageOf, dragon } from './dragon.js';
import { store, gate, speech, copy } from './platform.js';

const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fresh = () => ({ version: 1, players: [], lists: [] });
let bank, data, view = 'who', player, round, editing = null, note = '', arm = '';

const save = () => store.save(data);
const level = p => bank.levels.find(l => l.id === p.level) || bank.levels[0];
const sentences = () => new Map(bank.levels.flatMap(l => l.lists.flatMap(x => x.words.map(([w, s]) => [E.id(w), s]))));
const schoolLists = p => data.lists.filter(l => l.player === p.id || l.player === 'all');
const allLists = p => [...schoolLists(p), ...level(p).lists.map(l => ({ ...l, words: l.words.map(([w, s]) => ({ w, s })) }))];
function known(p) { // every word this player could review, once each
  const m = new Map();
  for (const l of [...schoolLists(p), ...bank.levels.flatMap(v => v.lists.map(x => ({ words: x.words.map(([w, s]) => ({ w, s })) })))])
    for (const x of l.words) if (!m.has(E.id(x.w))) m.set(E.id(x.w), x);
  return [...m.values()];
}
const spelled = p => Object.values(p.progress).filter(x => x.right > 0).length;
const kind = p => p.dragon || KINDS[Math.max(0, data.players.indexOf(p)) * 2 % KINDS.length][0];
const kindOptions = sel => KINDS.map(k => `<option value="${k[0]}" ${k[0] === sel ? 'selected' : ''}>${k[1]}</option>`).join('');
const pic = (p, fire) => dragon(kind(p), stageOf(spelled(p)), fire);
const dname = p => p.dname || KINDS.find(k => k[0] === kind(p))[1];
const peaks = '<svg class="peaks" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0 130L130 60L230 120L400 20L450 34L500 18L690 140L850 70L980 130L1110 50L1200 100V220H0Z" fill="#c43a35"/><path d="M400 20L450 34L500 18L560 58L510 78L470 56L440 96L410 60L350 50Z" fill="#ffd98a"/><path d="M0 190L180 120L330 186L560 110L760 190L960 120L1200 186V220H0Z" fill="#7a1b2c"/></svg>';
const blocks = w => `<div class="blocks" aria-hidden="true">${[...w].map(c => `<span>${c}</span>`).join('')}</div>`;
const levelOptions = sel => bank.levels.map(l => `<option value="${l.id}" ${l.id === sel ? 'selected' : ''}>${l.name}</option>`).join('');

const screens = {
  gate() {
    return `<section class="hero scene">${peaks}<div class="wrap duo"><form id="gate" class="stack"><h1>Halt! Who goes there?</h1><label>Secret word<input id="secret" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
      <div><button class="go">Enter</button></div><p role="status" hidden></p></form>${dragon('cinder', 3)}</div></section>`;
  },
  who() {
    if (!data.players.length) return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Who's flying today?</h1>${blocks('spell')}</div>${dragon('cinder', 3, true)}</div></section>
      <form id="setup" class="wrap stack"><p>Add a name for each speller. Names stay on this device.</p>
      ${bank.levels.map((l, i) => `<div class="pair"><label>${i ? 'Second speller' : 'First speller'}<input id="n${i}" maxlength="20" autocomplete="off"></label><label>Level<select id="l${i}">${levelOptions(l.id)}</select></label><label>Dragon<select id="d${i}">${kindOptions(KINDS[i * 2][0])}</select></label></div>`).join('')}
      <div class="row"><button class="go">Start spelling</button><span role="status" class="bad">${esc(note)}</span></div></form>`;
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Who's flying today?</h1>${blocks('spell')}</div>${dragon('cinder', 3, true)}</div></section>
      <div class="wrap stack"><div class="grid">${data.players.map(p => `<button class="go flyer" data-act="pick" data-id="${p.id}">${pic(p)}<h2>${esc(p.name)}</h2>${level(p).name}</button>`).join('')}</div>
      <div><button data-act="manage">Word lists and progress</button></div></div>`;
  },
  home() {
    const p = player, n = spelled(p), st = stageOf(n), up = STAGES[st + 1], today = E.dayKey(), due = E.dueWords(known(p), p.progress, today).length;
    const week = [6, 5, 4, 3, 2, 1, 0].map(n => E.addDays(today, -n));
    const name = k => new Date(...k.split('-').map((v, i) => v - (i === 1))).toLocaleDateString('en-US', { weekday: 'long' });
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Hi, ${esc(p.name)}</h1>
      <p><strong>${esc(dname(p))}</strong>, ${STAGES[st][1].toLowerCase()}. ${up ? `Spell ${up[0] - n} more ${up[0] - n === 1 ? 'word' : 'words'} right to ${st ? 'grow' : 'hatch the egg'}.` : `${n} words spelled.`}</p>
      <p>${due ? `${due} ${due === 1 ? 'word is' : 'words are'} ready to review.` : 'Nothing to review right now. Pick a list below.'}</p>
      <div class="row">${due ? '<button class="go" data-act="review">Review words</button>' : ''}<button data-act="den">Dragon den</button><button data-act="who">Switch speller</button></div>
      <div class="week">${week.map(k => `<span class="${p.days.includes(k) ? 'on' : ''}" role="img" aria-label="${name(k)}: ${p.days.includes(k) ? 'practiced' : 'no practice'}">${name(k)[0]}</span>`).join('')}</div></div>${pic(p)}</div></section>
      <div class="wrap stack"><h2>Word lists</h2><div class="grid">${allLists(p).map(l => { const m = E.mastered(l.words, p.progress); return `<article class="card"><h3>${esc(l.title)}</h3><p class="hint">${esc(l.tip || 'School list')}</p>
      <div class="bar"><i style="width:${100 * m / l.words.length}%"></i></div><p class="hint">${m} of ${l.words.length} mastered</p>
      <div class="row"><button class="go" data-act="practice" data-id="${l.id}">Practice</button><button data-act="test" data-id="${l.id}">Test</button></div></article>`; }).join('')}</div>
      <p class="hint">A word is mastered once you spell it right on three separate days, spaced apart.</p></div>`;
  },
  den() {
    const p = player, n = spelled(p), st = stageOf(n);
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Dragon den</h1><p>Your dragon grows each time you spell a new word right. You have ${n} so far.</p><label>Dragon name<input id="dname" data-dname="${p.id}" maxlength="20" value="${esc(dname(p))}"></label><div><button class="go" data-act="home">Done</button></div></div>${pic(p)}</div></section>
      <div class="wrap stack"><h2>Choose your dragon</h2><div class="grid small">${KINDS.map(k => `<button class="pick" data-act="kind" data-id="${k[0]}" aria-pressed="${k[0] === kind(p)}">${dragon(k[0], Math.max(st, 3))}${k[1]}</button>`).join('')}</div>
      <h2>How it grows</h2><div class="grid small">${STAGES.map(([need, t], i) => `<div class="card grow ${i > st ? 'later' : ''}">${dragon(kind(p), i)}<h3>${t}</h3><p class="hint">${i === st ? 'Now' : i < st ? 'Reached' : `${need} words`}</p></div>`).join('')}</div></div>`;
  },
  round() {
    const r = round, x = r.words[r.i], s = x.s && E.blank(x.s, x.w);
    const shown = r.miss ? E.compare(x.w, r.miss).map(l => `<span class="${l.ok ? '' : 'miss'}">${esc(l.ch === ' ' ? '\u00a0' : l.ch)}</span>`).join('') : tray();
    const key = c => `<button type="button" data-key="${esc(c)}" aria-label="${c === "'" ? 'apostrophe' : c === '-' ? 'hyphen' : c}">${esc(c)}</button>`;
    return `<section class="stage"><div class="wrap"><div class="row between" style="width:100%"><button data-act="quit">Stop</button><span>${r.i + 1} of ${r.words.length}</span></div>
      ${pic(player, r.ok)}<div class="row" style="justify-content:center"><button class="go" data-act="say">Hear word</button><button data-act="slow">Slowly</button>${s ? '<button data-act="sentence">Sentence</button>' : ''}</div>
      ${s ? `<p>${esc(s)}</p>` : ''}${speech.available || recorded(x) ? '' : '<p>This browser has no voice. Ask someone to read the words aloud.</p>'}
      <div class="tray" id="tray">${shown}</div>
      <p role="status">${r.miss ? `You wrote <strong>${esc(r.miss)}</strong>. Study the underlined letters.` : esc(r.msg)}</p>
      ${r.miss ? '<button class="go" data-act="retry">Hide it and try again</button>' : r.ok ? '<button class="go" data-act="next">Next word</button>' : ''}</div></section>
      ${r.miss || r.ok ? '' : `<section class="keys">${['qwertyuiop', 'asdfghjkl'].map(k => `<div>${[...k].map(key).join('')}</div>`).join('')}
      <div>${[..."zxcvbnm'-"].map(key).join('')}</div><div><button class="wide" data-key="Backspace">Delete</button>${/ /.test(x.w) ? '<button class="wide" data-key=" ">Space</button>' : ''}<button class="wide go" data-key="Enter">Check</button></div></section>`}`;
  },
  done() {
    const r = round, right = r.results.filter(x => x.right).length, st = stageOf(spelled(player)), grew = st > (r.stage ?? st);
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>${right} of ${r.results.length} right</h1><p>${right === r.results.length ? 'Every word, first try.' : 'The ones you missed will come back tomorrow.'}</p>${grew ? `<p class="grew">${esc(dname(player))} ${st === 1 ? 'hatched!' : `is now a ${STAGES[st][1].toLowerCase()}!`}</p>` : ''}
      <div class="row">${right < r.results.length ? '<button class="go" data-act="missed">Practice missed words</button>' : ''}<button class="${right < r.results.length ? '' : 'go'}" data-act="home">Back to lists</button></div></div>${pic(player, right > 0)}</div></section>
      <div class="wrap"><table>${r.results.map(x => `<tr><td><strong>${esc(x.w)}</strong></td><td>${x.right ? 'Right' : `<span class="bad">${esc(x.typed)}</span>`}</td></tr>`).join('')}</table></div>`;
  },
  manage() {
    const e = data.lists.find(l => l.id === editing);
    return `<section class="hero"><div class="wrap row between"><h1>Lists and progress</h1><button data-act="who">Done</button></div></section><div class="wrap stack">
      <h2>${e ? 'Edit list' : 'Add a school list'}</h2><form id="listform" class="stack"><div class="pair"><label>List name<input id="ltitle" maxlength="60" placeholder="Week of January 4" value="${esc(e?.title || '')}"></label>
      <label>For<select id="lplayer">${data.players.map(p => `<option value="${p.id}" ${e?.player === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}<option value="all" ${e?.player === 'all' ? 'selected' : ''}>Everyone</option></select></label></div>
      <label>Words<textarea id="lwords" spellcheck="true" placeholder="One word per line">${esc(e ? e.words.map(x => x.s ? `${x.w}: ${x.s}` : x.w).join('\n') : '')}</textarea></label>
      <p class="hint">For sound-alikes, add a sentence after a colon, like: their: They lost their hats.</p>
      <div class="row"><button class="go">${e ? 'Save changes' : 'Add list'}</button>${e ? '<button type="button" data-act="canceledit">Cancel</button>' : ''}<span role="status">${esc(note)}</span></div></form>
      ${data.lists.length ? `<h2>School lists</h2><table>${data.lists.map(l => `<tr><td><strong>${esc(l.title)}</strong><br><span class="hint">${esc(data.players.find(p => p.id === l.player)?.name || 'Everyone')}, ${l.words.length} words</span></td><td><button data-act="edit" data-id="${l.id}">Edit</button> <button data-act="del" data-id="${l.id}">${arm === l.id ? 'Tap again to delete' : 'Delete'}</button></td></tr>`).join('')}</table>` : ''}
      <h2>Spellers</h2><div class="grid">${data.players.map(p => { const v = Object.entries(p.progress), hard = v.filter(([, x]) => x.wrong).sort((a, b) => b[1].wrong - a[1].wrong).slice(0, 8);
      return `<article class="card"><label>Name<input id="pn-${p.id}" data-name="${p.id}" maxlength="20" value="${esc(p.name)}"></label><label>Level<select id="pl-${p.id}" data-level="${p.id}">${levelOptions(p.level)}</select></label>
      <p>${v.length} words tried, ${v.filter(([, x]) => x.box >= E.MASTERED).length} mastered, ${p.days.length} ${p.days.length === 1 ? 'day' : 'days'} practiced</p><p class="hint">${hard.length ? 'Most missed: ' + hard.map(([w]) => esc(w)).join(', ') : 'No missed words yet.'}</p></article>`; }).join('')}</div>
      <div><button data-act="addplayer">Add a speller</button></div>
      <h2>Backup</h2><p>Progress lives on this device only. Copy a backup into Notes, or paste one here to restore it. Restoring replaces everything in the app.</p>
      <label>Backup text<textarea id="backup" style="min-height:90px"></textarea></label><div class="row"><button data-act="backup">Copy backup</button><button data-act="restore">${arm === 'restore' ? 'Tap again to replace everything' : 'Restore'}</button></div>
      ${store.lasting ? '' : '<p class="bad">This browser is blocking storage, so progress will be lost when the app closes.</p>'}</div>`;
  }
};
function tray() { return [...round.typed].map((c, i, a) => `<span class="${i === a.length - 1 ? 'new' : ''}">${esc(c === ' ' ? '\u00a0' : c)}</span>`).join('') + (round.ok ? '' : '<span class="cur"></span>'); }
function draw(top) {
  const y = scrollY; app.innerHTML = screens[view](); scrollTo(0, top ? 0 : y);
}
function go(v) { view = v; note = ''; arm = ''; if (v !== 'round') speech.stop(); draw(true); }

function begin(words, mode) {
  if (!words.length) return;
  round = { stage: stageOf(spelled(player)), words, mode, i: 0, typed: '', msg: '', miss: '', ok: false, failed: false, results: [] };
  go('round'); say();
  speech.prepare(words.flatMap(x => [recorded(x), recordedSentence(x)]).filter(Boolean));
}
const recorded = x => sentences().has(E.id(x.w)) ? E.id(x.w) : undefined;
const recordedSentence = x => recorded(x) && sentences().get(E.id(x.w)) === x.s ? `${E.id(x.w)}-s` : undefined;
const say = rate => { const x = round.words[round.i]; speech.say(x.w, { rate, name: recorded(x) }); };
function mark(right) {
  const x = round.words[round.i], k = E.id(x.w), today = E.dayKey();
  round.results.push({ w: x.w, s: x.s, typed: round.typed, right });
  player.progress[k] = E.record(Object.hasOwn(player.progress, k) ? player.progress[k] : null, right, today);
  if (!player.days.includes(today)) player.days.push(today);
  save();
}
function next() {
  Object.assign(round, { i: round.i + 1, typed: '', msg: '', miss: '', ok: false, failed: false });
  if (round.i >= round.words.length) return go('done');
  draw(true); say();
}
function press(k) {
  const r = round;
  if (r.miss) { if (k === 'Enter') acts.retry(); return; }
  if (r.ok) { if (k === 'Enter') next(); return; }
  if (k === 'Enter') {
    if (!r.typed.trim()) return;
    const right = E.isRight(r.words[r.i].w, r.typed);
    if (r.mode === 'test') { mark(right); return next(); }
    if (!r.failed) mark(right);
    if (right) { r.ok = true; r.msg = r.failed ? 'You got it. This word comes back tomorrow.' : 'Right, first try!'; }
    else { r.failed = true; r.miss = r.typed; }
    return draw(true);
  }
  if (k === 'Backspace') r.typed = r.typed.slice(0, -1);
  else if (/^[\p{L}' -]$/u.test(k) && r.typed.length < 40) r.typed += k.toLowerCase();
  document.getElementById('tray').innerHTML = tray();
}
const acts = {
  who: () => { editing = null; go('who'); }, home: () => go('home'), den: () => go('den'), kind: i => { if (!player.dname || KINDS.some(k => k[1] === player.dname)) player.dname = ''; player.dragon = i; save(); draw(); }, manage: () => go('manage'), quit: () => go(round.results.length ? 'done' : 'home'),
  pick: i => { player = data.players.find(p => p.id === i); go('home'); },
  review: () => { const t = E.dayKey(); begin(E.pickRound(E.dueWords(known(player), player.progress, t), player.progress, t), 'practice'); },
  practice: i => begin(E.pickRound(allLists(player).find(l => l.id === i).words, player.progress, E.dayKey()), 'practice'),
  test: i => begin(E.shuffle(allLists(player).find(l => l.id === i).words), 'test'),
  missed: () => begin(round.results.filter(x => !x.right).map(({ w, s }) => ({ w, s })), 'practice'),
  say: () => say(), slow: () => say(0.65), sentence: () => speech.say(round.words[round.i].s, { name: recordedSentence(round.words[round.i]) }), next,
  retry: () => { round.miss = ''; round.typed = ''; round.msg = 'Now spell it from memory.'; draw(true); say(); },
  edit: i => { editing = i; go('manage'); }, canceledit: () => { editing = null; go('manage'); },
  del: i => { if (arm !== i) arm = i; else { data.lists = data.lists.filter(l => l.id !== i); if (editing === i) editing = null; arm = ''; save(); } redraw(); },
  addplayer: () => { data.players.push({ id: uid(), name: `Speller ${data.players.length + 1}`, level: 'a', progress: {}, days: [] }); save(); redraw(); },
  backup: async () => { const f = document.getElementById('backup'); f.value = JSON.stringify(data); let m; try { await copy(f.value); m = 'Copied'; } catch { f.select(); m = 'Select the text and copy it'; } document.querySelector('[data-act=backup]').textContent = m; },
  restore: () => {
    let d; try { d = JSON.parse(document.getElementById('backup').value); } catch { }
    const ok = d?.version === 1 && Array.isArray(d.lists) && d.lists.every(l => l.id && Array.isArray(l.words) && l.words.length && l.words.every(x => typeof x.w === 'string')) && Array.isArray(d.players) && d.players.every(p => p.id && typeof p.name === 'string' && p.progress && Array.isArray(p.days));
    if (!ok) { document.querySelector('[data-act=restore]').textContent = 'That is not a backup'; return; }
    if (arm !== 'restore') { arm = 'restore'; return redraw(); }
    data = d; save(); editing = null; go('who');
  }
};
// Redraw the lists page without losing half-typed text.
function redraw() {
  const keep = ['ltitle', 'lplayer', 'lwords', 'backup'].map(i => [i, document.getElementById(i)?.value]);
  draw(); for (const [i, v] of keep) { const f = document.getElementById(i); if (f && v !== undefined) f.value = v; }
}
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.key) press(b.dataset.key); else if (b.dataset.act) acts[b.dataset.act](b.dataset.id);
});
app.addEventListener('change', e => {
  if (e.target.dataset.dname) { player.dname = e.target.value.trim(); save(); return; }
  const n = e.target.dataset.name, l = e.target.dataset.level, p = data.players.find(x => x.id === (n || l)); if (!p) return;
  if (l) p.level = e.target.value; else if (e.target.value.trim()) p.name = e.target.value.trim(); else e.target.value = p.name;
  save();
});
app.addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id === 'gate') {
    const f = document.getElementById('secret'), s = document.querySelector('[role=status]');
    if (await gate.tryWord(f.value)) return go('who');
    s.hidden = false; s.textContent = 'The dragon shakes its head. Try again.'; f.select(); return;
  }
  const val = i => document.getElementById(i).value.trim();
  if (e.target.id === 'setup') {
    const made = bank.levels.map((_, i) => ({ id: uid(), name: val('n' + i), level: val('l' + i), dragon: val('d' + i), progress: {}, days: [] })).filter(p => p.name);
    if (!made.length) { document.querySelector('[role=status]').textContent = 'Add at least one name.'; return; }
    data.players = made; save(); return go('who');
  }
  const s = sentences(), words = E.parseWords(val('lwords')).map(x => ({ w: x.w, s: x.s || s.get(E.id(x.w)) || '' }));
  if (!words.length) { document.querySelector('[role=status]').textContent = 'Add at least one word.'; return; }
  const rec = { id: editing || uid(), title: val('ltitle') || `School words, ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`, player: val('lplayer'), words };
  const at = data.lists.findIndex(l => l.id === rec.id); if (at < 0) data.lists.unshift(rec); else data.lists[at] = rec;
  save(); editing = null; go('manage'); document.querySelector('[role=status]').textContent = `Saved ${words.length} words.`;
});
addEventListener('keydown', e => {
  if (view !== 'round' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest?.('button') && (e.key === 'Enter' || e.key === ' ') && e.target.matches(':focus-visible')) return;
  if (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace') { e.preventDefault(); press(e.key === '\u2019' ? "'" : e.key); }
});

async function start(state) {
  bank = await (await fetch('words.json')).json();
  data = await store.load() || fresh();
  player = data.players.find(p => p.id === state?.player);
  if (player && state.round) { round = state.round; view = 'round'; }
  else if (state?.view === 'manage') view = 'manage'; else if (player && state?.view !== 'who') view = state?.view === 'den' ? 'den' : 'home';
  if (state?.editing && data.lists.some(l => l.id === state.editing)) editing = state.editing;
  if (!gate.isOpen()) view = 'gate';
  draw(true);
  for (const [i, v] of state?.fields || []) { const f = document.getElementById(i); if (f) f.value = v; }
}
const boot = s => start(s).catch(() => { app.innerHTML = '<p class="wrap">The word lists did not load. Check the connection and open the app again.</p>'; });
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ view, player: player?.id, editing, round: view === 'round' ? round : null, fields: [...document.querySelectorAll('input,select,textarea')].map(f => [f.id, f.value]) }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
if (self === top && 'serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});
