import * as E from './engine.js';
import { KINDS, STAGES, stageOf, dragon } from './dragon.js';
import * as T from './tower.js';
import { boss, play, placeOf } from './tower-art.js';
import * as S from './sync.js';
import { cloud } from './cloud.js';
import { store, gate, speech, sfx, copy } from './platform.js';

const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fresh = () => ({ version: 1, players: [], lists: [] });
let bank, data, view = 'who', player, round, editing = null, note = '', arm = '';

// Signed in: acct is set and data holds just that one player. Otherwise data is this device's own.
let acct = null, device;
const save = () => {
  if (!acct) return store.save(data);
  S.stamp({ player }, acct.seen); keep(); acct.dirty = true; setStatus('Saving…'); later(1500);
};
const pack = () => ({ player: player || null, lists: data.lists, deleted: data.deleted });
const keep = () => store.saveAccount(acct.uid, { ...pack(), asked: acct.asked });
const later = ms => { clearTimeout(acct.timer); acct.timer = setTimeout(sync, ms); };
function setStatus(t) { acct.status = t; const s = document.getElementById('sync'); if (s) s.textContent = t; }
function absorb(remote) { // in place, because a climb may be holding on to the tower
  const m = S.merge(pack(), remote); if (!m.player) return;
  if (player) { const t = player.tower; Object.assign(player, m.player); if (t) player.tower = Object.assign(t, m.player.tower); }
  else player = m.player;
  data.players = [player]; data.lists = m.lists; data.deleted = m.deleted; S.stamp({ player }, acct.seen = {}, player.tower?.at); keep();
}
async function sync() {
  const a = acct; if (!a) return;
  if (a.busy) { a.again = true; return a.busy; }
  clearTimeout(a.timer);
  a.busy = (async () => {
    try {
      a.dirty = false; const m = await cloud.sync(a.uid, remote => S.merge(pack(), remote));
      if (acct !== a) return;
      const before = JSON.stringify(pack()); if (m) absorb(m); a.last = Date.now(); a.reached = true; setStatus(a.dirty ? 'Saving…' : 'Saved to your account');
      if (view === 'home' && JSON.stringify(pack()) !== before) draw();
    } catch (e) {
      if (acct !== a) return; a.dirty = true;
      if (e.code === 'permission-denied') { a.denied = true; setStatus('This Google account can\'t save here'); }
      else { setStatus('Saved on this device. Will sync when online.'); a.timer = setTimeout(sync, 30000); }
    }
  })();
  await a.busy; a.busy = null; if (a.again && acct === a) { a.again = false; return sync(); }
}
async function enter(uid) { // after signing in, or on opening the app while signed in
  const had = store.loadAccount(uid);
  acct = { uid, seen: {}, asked: had?.asked, status: 'Saving…' }; climb = null;
  data = { version: 1, players: had?.player ? [had.player] : [], lists: had?.lists || [], deleted: had?.deleted || {} }; player = data.players[0];
  if (player) S.stamp({ player }, acct.seen, player.tower?.at);
  if (player && acct.asked) { go('home'); return sync(); }
  await sync();
  if (acct.denied) { await leave(); note = 'That Google account isn\'t on the list. Try the other one, or ask a grown-up.'; return draw(true); }
  if (!acct.reached && !player) { await leave(); note = 'Could not reach your saved game. Check the internet and try again.'; return draw(true); }
  if (!acct.asked && device.players.some(p => !p.claimed)) return go('link');
  acct.asked = true; if (player) keep(); go(player ? 'home' : 'newme');
}
async function leave() {
  if (acct) { clearTimeout(acct.timer); if (acct.dirty && !acct.denied) await Promise.race([sync(), new Promise(r => setTimeout(r, 4000))]); clearTimeout(acct.timer); }
  acct = null; climb = null; player = undefined; data = device; await cloud.signOut().catch(() => {}); go('gate');
}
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
const pic = (p, fire) => dragon(kind(p), stageOf(spelled(p)), fire && T.FLAMES[tower(p).flame][1]);
const tower = p => p.tower ||= T.newTower();
let climb = null, game = null; // the climb in progress, and the running canvas
const bossName = p => T.BOSSES[tower(p).cleared % T.BOSSES.length];
const meter = (n, max, label) => `<div class="meter" role="img" aria-label="${label}: ${n} of ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
function towerWords(p, n, fight) { // due words, then school words, then new ones. Bosses go for missed words first.
  const today = E.dayKey(), mine = [...schoolLists(p).flatMap(l => l.words), ...level(p).lists.flatMap(l => l.words.map(([w, s]) => ({ w, s })))], own = new Set(schoolLists(p).flatMap(l => l.words.map(x => E.id(x.w))));
  const pool = new Map(); for (const x of [...mine, ...E.dueWords(known(p), p.progress, today)]) if (!pool.has(E.id(x.w))) pool.set(E.id(x.w), x);
  const rank = x => { const e = p.progress[E.id(x.w)]; if (fight && e?.wrong && e.box < E.MASTERED) return -1; return !e ? (own.has(E.id(x.w)) ? 1 : 2) : e.due <= today ? 0 : 3 + e.box; };
  return E.shuffle(E.shuffle([...pool.values()]).sort((a, b) => rank(a) - rank(b)).slice(0, n));
}
const dname = p => p.dname || KINDS.find(k => k[0] === kind(p))[1];
const peaks = '<svg class="peaks" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0 130L130 60L230 120L400 20L450 34L500 18L690 140L850 70L980 130L1110 50L1200 100V220H0Z" fill="#c43a35"/><path d="M400 20L450 34L500 18L560 58L510 78L470 56L440 96L410 60L350 50Z" fill="#ffd98a"/><path d="M0 190L180 120L330 186L560 110L760 190L960 120L1200 186V220H0Z" fill="#7a1b2c"/></svg>';
const blocks = w => `<div class="blocks" aria-hidden="true">${[...w].map(c => `<span>${c}</span>`).join('')}</div>`;
const levelOptions = sel => bank.levels.map(l => `<option value="${l.id}" ${l.id === sel ? 'selected' : ''}>${l.name}</option>`).join('');

const google = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.9 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-8-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z"/></svg>';
const screens = {
  gate() {
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Halt! Who goes there?</h1><div><button class="go big google" data-act="signin">${google} Sign in with Google</button></div>
      <p role="status" ${note ? '' : 'hidden'}>${esc(note)}</p><div><button data-act="local">Play on this device only</button></div></div>${dragon('cinder', 3)}</div></section>`;
  },
  link() {
    return `<section class="hero scene">${peaks}<div class="wrap stack"><h1>Which one is you?</h1><p>These players are saved on this device. Pick yours to add it to your account.</p></div></section>
      <div class="wrap stack"><div class="grid">${device.players.map((p, i) => p.claimed ? '' : `<button class="go flyer" data-act="claim" data-id="${i}">${dragon(p.dragon || KINDS[i * 2 % KINDS.length][0], stageOf(spelled(p)))}<h2>${esc(p.name)}</h2>${spelled(p)} words spelled</button>`).join('')}</div><div><button data-act="claim">None of these</button></div></div>`;
  },
  newme() {
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Welcome, dragon rider</h1><p>Set up your player.</p></div>${dragon('cinder', 0)}</div></section>
      <form id="newme" class="wrap stack"><div class="pair"><label>Name or nickname<input id="mname" maxlength="20" autocomplete="off"></label><label>Level<select id="mlevel">${levelOptions('a')}</select></label><label>Dragon<select id="mdragon">${kindOptions(KINDS[0][0])}</select></label></div>
      <div class="row"><button class="go">Start</button><button type="button" data-act="signout">Sign out</button><span role="status" class="bad"></span></div></form>`;
  },
  word() {
    return `<section class="hero scene">${peaks}<div class="wrap duo"><form id="gate" class="stack"><h1>Halt! Who goes there?</h1><label>Secret word<input id="secret" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
      <div class="row"><button class="go">Enter</button><button type="button" data-act="signinscreen">Back</button></div><p role="status" hidden></p></form>${dragon('cinder', 3)}</div></section>`;
  },
  who() {
    if (!data.players.length) return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Who's flying today?</h1>${blocks('spell')}</div>${dragon('cinder', 3, true)}</div></section>
      <form id="setup" class="wrap stack"><p>Add a name for each speller. Names stay on this device.</p>
      ${bank.levels.map((l, i) => `<div class="pair"><label>${i ? 'Second speller' : 'First speller'}<input id="n${i}" maxlength="20" autocomplete="off"></label><label>Level<select id="l${i}">${levelOptions(l.id)}</select></label><label>Dragon<select id="d${i}">${kindOptions(KINDS[i * 2][0])}</select></label></div>`).join('')}
      <div class="row"><button class="go">Start spelling</button><span role="status" class="bad">${esc(note)}</span></div></form>`;
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Who's flying today?</h1>${blocks('spell')}</div>${dragon('cinder', 3, true)}</div></section>
      <div class="wrap stack"><div class="grid">${data.players.map(p => `<button class="go flyer" data-act="pick" data-id="${p.id}">${pic(p)}<h2>${esc(p.name)}</h2>${level(p).name}</button>`).join('')}</div>
      <div class="row"><button data-act="manage">Word lists and progress</button><button data-act="signinscreen">Sign in with Google</button></div></div>`;
  },
  home() {
    const p = player, n = spelled(p), st = stageOf(n), up = STAGES[st + 1], today = E.dayKey(), due = E.dueWords(known(p), p.progress, today).length;
    const week = [6, 5, 4, 3, 2, 1, 0].map(n => E.addDays(today, -n));
    const name = k => new Date(...k.split('-').map((v, i) => v - (i === 1))).toLocaleDateString('en-US', { weekday: 'long' });
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Hi, ${esc(p.name)}</h1>
      <p><strong>${esc(dname(p))}</strong>, ${STAGES[st][1].toLowerCase()}. ${up ? `Spell ${up[0] - n} more ${up[0] - n === 1 ? 'word' : 'words'} right to ${st ? 'grow' : 'hatch the egg'}.` : `${n} words spelled.`}</p>
      <div><button class="go big" data-act="climb">${tower(p).best ? `Climb Dragon Tower: floor ${tower(p).camp}` : 'Climb Dragon Tower'}</button></div>
      <p>${due ? `${due} ${due === 1 ? 'word is' : 'words are'} ready to review.` : 'Nothing to review right now. Pick a list below.'}</p>
      <div class="row">${due ? '<button data-act="review">Review words</button>' : ''}<button data-act="den">Dragon den</button>${acct ? '<button data-act="manage">Word lists</button><button data-act="signout">Sign out</button>' : '<button data-act="who">Switch speller</button>'}</div>${acct ? `<p id="sync" class="hint" role="status">${esc(acct.status)}</p>` : ''}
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
      <h2>Fire</h2><p>You have ${tower(p).gems} gems from Dragon Tower.</p><div class="grid small">${T.FLAMES.map(([t, c, cost], i) => { const has = tower(p).flames.includes(i); return `<button class="pick" data-act="flame" data-id="${i}" aria-pressed="${tower(p).flame === i}" ${has || tower(p).gems >= cost ? '' : 'disabled'}><svg viewBox="0 0 100 60" aria-hidden="true"><path d="M4 30Q40 -8 96 6Q76 24 94 52Q40 62 4 30Z" fill="#fff1dc"/><path d="M8 30Q40 8 76 16Q64 28 74 44Q40 50 8 30Z" fill="${c}"/></svg>${t}<br>${has ? (tower(p).flame === i ? 'In use' : 'Yours') : `${cost} gems`}</button>`; }).join('')}</div>
      <h2>How it grows</h2><div class="grid small">${STAGES.map(([need, t], i) => `<div class="card grow ${i > st ? 'later' : ''}">${dragon(kind(p), i)}<h3>${t}</h3><p class="hint">${i === st ? 'Now' : i < st ? 'Reached' : `${need} words`}</p></div>`).join('')}</div></div>`;
  },
  tower() {
    return `<section class="tower"><canvas id="sky" role="img" aria-label="Dragon Tower game"></canvas>
      <div class="hud"><button data-act="leave">Leave</button><div class="info"><strong id="floor"></strong><div class="fuel"><i id="fuel"></i></div><span id="gems"></span></div><button data-act="fuel">Get energy</button></div>
      <p id="toast" role="status"></p>
      <div class="pads"><button data-pad="left" aria-label="Left">◀</button><button data-pad="right" aria-label="Right">▶</button><button data-pad="fire" class="flame">Fire</button><button data-pad="jump" class="go">Jump</button></div>
      <div class="over" id="over" hidden></div></section>`;
  },
  bossintro() {
    const n = tower(player).cleared, h = T.bossHearts(n);
    return `<section class="stage"><div class="wrap">${boss(n)}<h1>${bossName(player)}</h1><p>This boss guards floor ${(n + 1) * T.STAGE}. It has ${h} hearts, and you have ${T.SHIELDS} shields.</p><p>Spell a word right to breathe fire. Tricky words hit twice as hard. A miss costs a shield, but fixing the word still lands a hit.</p>
      <div class="row"><button class="go" data-act="fight">Fight</button><button data-act="home">Not yet</button></div></div></section>`;
  },
  bossend() {
    const r = round, won = r.hearts <= 0, missed = r.results.filter(x => !x.right);
    return `<section class="stage"><div class="wrap">${won ? pic(player, true) : boss(r.boss)}<h1>${won ? `You beat ${T.BOSSES[r.boss % 5]}!` : `${T.BOSSES[r.boss % 5]} won this time`}</h1>
      <p>${won ? `You earned 10 gems and a full tank. Next up: ${T.PLACES[tower(player).cleared % 5]}.` : 'Your spot in the tower is safe. Look these over, then try again.'}</p>${missed.length ? `<p>${missed.map(x => `<strong>${esc(x.w)}</strong>`).join(', ')}</p>` : ''}
      <div class="row">${won ? '<button class="go" data-act="climb">Keep climbing</button>' : '<button class="go" data-act="fight">Fight again</button>'}<button data-act="home">Take a break</button></div></div></section>`;
  },
  round() {
    const r = round, x = r.words[r.i], s = x.s && E.blank(x.s, x.w);
    const shown = r.miss ? E.compare(x.w, r.miss).map(l => `<span class="${l.ok ? '' : 'miss'}">${esc(l.ch === ' ' ? '\u00a0' : l.ch)}</span>`).join('') : tray();
    const key = c => `<button type="button" data-key="${esc(c)}" aria-label="${c === "'" ? 'apostrophe' : c === '-' ? 'hyphen' : c}">${esc(c)}</button>`;
    return `<section class="stage"><div class="wrap"><div class="row between" style="width:100%"><button data-act="quit">Stop</button><span>${r.mode === 'boss' ? T.BOSSES[r.boss % 5] : `${r.i + 1} of ${r.words.length}`}</span></div>
      ${r.mode === 'boss' ? `<div class="fight"><div>${pic(player, r.ok)}${meter(r.shield, T.SHIELDS, 'Your shields')}</div><div>${boss(r.boss, r.ok)}${meter(Math.max(0, r.hearts), r.max, 'Boss hearts')}</div></div>` : pic(player, r.ok)}${r.mode === 'fuel' ? `<div class="fuel"><i style="width:${100 * tower(player).energy / T.MAX_ENERGY}%"></i></div>` : ''}<div class="row" style="justify-content:center"><button class="go" data-act="say">Hear word</button><button data-act="slow">Slowly</button>${s ? '<button data-act="sentence">Sentence</button>' : ''}</div>
      ${s ? `<p>${esc(s)}</p>` : ''}${speech.available || recorded(x) ? '' : '<p>This browser has no voice. Ask someone to read the words aloud.</p>'}
      <div class="tray" id="tray">${shown}</div>
      <p role="status" class="${r.ok ? 'cheer' : ''}">${r.miss ? `You wrote <strong>${esc(r.miss)}</strong>. Study the underlined letters.` : esc(r.msg)}</p>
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
      <label>For<select id="lplayer">${data.players.map(p => `<option value="${p.id}" ${e?.player === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}${acct ? '' : `<option value="all" ${e?.player === 'all' ? 'selected' : ''}>Everyone</option>`}</select></label></div>
      <label>Words<textarea id="lwords" spellcheck="true" placeholder="One word per line">${esc(e ? e.words.map(x => x.s ? `${x.w}: ${x.s}` : x.w).join('\n') : '')}</textarea></label>
      <p class="hint">For sound-alikes, add a sentence after a colon, like: their: They lost their hats.</p>
      <div class="row"><button class="go">${e ? 'Save changes' : 'Add list'}</button>${e ? '<button type="button" data-act="canceledit">Cancel</button>' : ''}<span role="status">${esc(note)}</span></div></form>
      ${data.lists.length ? `<h2>School lists</h2><table>${data.lists.map(l => `<tr><td><strong>${esc(l.title)}</strong><br><span class="hint">${esc(data.players.find(p => p.id === l.player)?.name || 'Everyone')}, ${l.words.length} words</span></td><td><button data-act="edit" data-id="${l.id}">Edit</button> <button data-act="del" data-id="${l.id}">${arm === l.id ? 'Tap again to delete' : 'Delete'}</button></td></tr>`).join('')}</table>` : ''}
      <h2>Spellers</h2><div class="grid">${data.players.map(p => { const v = Object.entries(p.progress), hard = v.filter(([, x]) => x.wrong).sort((a, b) => b[1].wrong - a[1].wrong).slice(0, 8);
      return `<article class="card"><label>Name<input id="pn-${p.id}" data-name="${p.id}" maxlength="20" value="${esc(p.name)}"></label><label>Level<select id="pl-${p.id}" data-level="${p.id}">${levelOptions(p.level)}</select></label>
      <p>${v.length} words tried, ${v.filter(([, x]) => x.box >= E.MASTERED).length} mastered, ${p.days.length} ${p.days.length === 1 ? 'day' : 'days'} practiced</p><p class="hint">${hard.length ? 'Most missed: ' + hard.map(([w]) => esc(w)).join(', ') : 'No missed words yet.'}</p></article>`; }).join('')}</div>
      ${acct ? '<p>Progress is saved to this Google account and follows it to other devices.</p>' : `<div><button data-act="addplayer">Add a speller</button></div>
      <h2>Backup</h2><p>Progress lives on this device only. Copy a backup into Notes, or paste one here to restore it. Restoring replaces everything in the app.</p>
      <label>Backup text<textarea id="backup" style="min-height:90px"></textarea></label><div class="row"><button data-act="backup">Copy backup</button><button data-act="restore">${arm === 'restore' ? 'Tap again to replace everything' : 'Restore'}</button></div>`}
      ${store.lasting ? '' : '<p class="bad">This browser is blocking storage, so progress will be lost when the app closes.</p>'}</div>`;
  }
};
const CHEERS = ['Roarsome!', 'Nailed it!', 'Red-hot spelling!', 'You crushed it!', 'Perfect!', 'Legendary!', 'Flawless!', 'On fire!'];
const cheer = r => r.streak > 2 ? `${r.streak} in a row! ${CHEERS[r.i % CHEERS.length]}` : CHEERS[Math.floor(Math.random() * CHEERS.length)];
// Letters bounce, the dragon hops and sparks fly. A first try gets the biggest show, and streaks get bigger still.
function celebrate(size) {
  const box = document.querySelector('.stage, .hero'); if (!box) return;
  box.classList.add('yay');
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const from = (document.getElementById('tray') || box).getBoundingClientRect(), at = box.getBoundingClientRect(), sky = document.createElement('div'), colors = ['#35d6c0', '#ffd34d', '#ff4f9a', '#fff1dc', '#e8452f'];
  sky.className = 'sparks'; sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = Array.from({ length: size }, (_, i) => { const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 260; return `<i style="--x:${Math.cos(a) * d * 1.5 | 0}px;--y:${Math.sin(a) * d * .7 - 130 | 0}px;--r:${Math.random() * 900 - 450 | 0}deg;left:${from.left - at.left + from.width * (.3 + Math.random() * .4) | 0}px;top:${from.top - at.top + from.height / 2 | 0}px;background:${colors[i % 5]};animation-delay:${Math.random() * .15}s"></i>`; }).join('');
  sky.addEventListener('animationend', e => e.target.remove()); box.append(sky);
}
function tray() { return [...round.typed].map((c, i, a) => `<span style="--i:${i}" class="${i === a.length - 1 ? 'new' : ''}">${esc(c === ' ' ? '\u00a0' : c)}</span>`).join('') + (round.ok ? '' : '<span class="cur"></span>'); }
function draw(top) {
  game?.stop(); game = null; const y = scrollY; app.innerHTML = screens[view](); scrollTo(0, top ? 0 : y);
  if (view === 'tower') runTower();
}
function runTower() {
  const s = tower(player), at = i => document.getElementById(i), toast = t => { at('toast').textContent = t; clearTimeout(toast.t); toast.t = setTimeout(() => { if (at('toast')) at('toast').textContent = ''; }, 2600); };
  climb ||= new T.Tower(s); climb.told = '';
  const stage = stageOf(spelled(player));
  game = play(at('sky'), climb, { art: dragon(kind(player), stage), kind: kind(player), flame: T.FLAMES[s.flame][1], egg: stage === 0,
    onFrame() { const f = climb.floor; at('floor').textContent = `Floor ${f}`; at('fuel').style.width = `${100 * s.energy / T.MAX_ENERGY}%`; at('gems').textContent = `${s.gems} gems`; },
    onEvents(list) {
      for (const e of list) {
        if (view !== 'tower') return;
        sfx(e);
        if (e === 'camp') toast(`Camp reached! +${T.CAMP_BONUS} energy. You can't fall below floor ${s.camp}.`);
        if (e === 'boss') { save(); return go('bossintro'); }
        if (e === 'empty') { save(); game.pause(true); at('over').hidden = false; at('over').innerHTML = `<h2>Out of energy</h2><p>Spell ${T.FUEL_WORDS} words to climb higher.</p><button class="go" data-act="fuel">Get energy</button>`; at('over').querySelector('button').focus(); }
        if (e === 'gem' || e === 'camp') save();
      }
    } });
  toast(climb.y < 1 ? 'Follow the signs! Arrows to move, space to jump, F for fire. Jump again in the air to flap, and hold to glide.' : T.PLACES[placeOf(climb.floor + 1)]);
}
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'jump', w: 'jump', ' ': 'jump', f: 'fire', x: 'fire', ArrowDown: 'fire' };
function pad(name, down) { if (!game || game.paused) return; if (name === 'fire') { if (down) game.input.fire = true; } else if (name === 'jump') { if (down && !game.input.hold) game.input.press = true; game.input.hold = down; } else game.input[name] = down; }
function go(v) { view = v; note = ''; arm = ''; if (v !== 'round') speech.stop(); draw(true); }

function begin(words, mode, extra) {
  if (!words.length) return;
  round = { stage: stageOf(spelled(player)), words, mode, i: 0, typed: '', msg: '', miss: '', ok: false, failed: false, results: [], streak: 0, ...extra };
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
  const tricky = round.tricky?.includes(k);
  round.gain = '';
  if (round.mode === 'fuel') { const g = T.fuelFor(right, tricky); T.addEnergy(tower(player), g); round.gain = right ? ` +${g} energy${tricky ? ' for a tricky word' : ''}.` : ''; }
  if (round.mode === 'boss') { if (right) { round.hearts -= tricky ? 2 : 1; round.gain = tricky ? ' Double damage!' : ' Direct hit!'; sfx('hit'); } else { round.shield--; sfx('hurt'); } }
  save();
}
function next() {
  Object.assign(round, { i: round.i + 1, typed: '', msg: '', miss: '', ok: false, failed: false });
  if (round.mode === 'boss' && (round.hearts <= 0 || round.shield <= 0)) {
    if (round.hearts <= 0) { const s = tower(player); s.cleared = round.boss + 1; s.gems += 10; s.energy = T.MAX_ENERGY; save(); }
    go('bossend'); if (round.hearts <= 0) { sfx('fanfare'); celebrate(80); } return;
  }
  if (round.i >= round.words.length) {
    go(round.mode === 'fuel' ? 'tower' : 'done');
    if (view === 'done' && (round.results.every(x => x.right) || stageOf(spelled(player)) > round.stage)) { sfx('fanfare'); celebrate(80); }
    return;
  }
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
    if (!r.failed) { mark(right); r.streak = right ? r.streak + 1 : 0; }
    if (right) {
      r.ok = true; if (r.failed && r.mode === 'fuel') { T.addEnergy(tower(player), T.FIXED); save(); r.gain = ` +${T.FIXED} energy.`; }
      if (r.failed && r.mode === 'boss') { r.hearts--; r.gain = ' Your fire still hits!'; }
      r.msg = (r.failed ? 'You got it! Way to stick with it. This word comes back tomorrow.' : cheer(r)) + r.gain;
    }
    else { r.failed = true; r.miss = r.typed; }
    draw(true);
    if (right) { r.failed ? sfx('retry') : sfx('right', Math.min(r.streak - 1, 7)); celebrate(r.failed ? 14 : Math.min(26 + r.streak * 6, 70)); }
    return;
  }
  if (k === 'Backspace') r.typed = r.typed.slice(0, -1);
  else if (/^[\p{L}' -]$/u.test(k) && r.typed.length < 40) r.typed += k.toLowerCase();
  document.getElementById('tray').innerHTML = tray();
}
const acts = {
  who: () => { editing = null; go(acct ? 'home' : 'who'); }, home: () => { go('home'); if (acct && Date.now() - (acct.last || 0) > 30000) sync(); },
  signinscreen: () => go('gate'), local: () => go(gate.isOpen() ? 'who' : 'word'), signout: () => leave(),
  signin: async () => {
    const b = document.querySelector('[data-act=signin]'), s = document.querySelector('[role=status]'); b.disabled = true; s.hidden = true;
    try { const uid = await cloud.signIn(); s.hidden = false; s.textContent = 'Finding your dragon…'; await enter(uid); }
    catch (e) {
      b.disabled = false; if (/popup-closed|cancelled-popup/.test(e.code)) return; s.hidden = false;
      s.textContent = /popup-blocked/.test(e.code) ? 'The sign-in window was blocked. Allow pop-ups for this page, then try again.' : /network/.test(e.code) ? 'No internet. Connect and try again.' : /admin-restricted/.test(e.code) ? 'New sign-ins are turned off in Firebase.' : `Sign-in did not work (${e.code || 'unknown'}). Try again.`;
    }
  },
  claim: async i => {
    acct.asked = true;
    if (i !== undefined) {
      const p = device.players[+i], mine = !!player; absorb(S.adopt(device, p, mine ? 0 : Date.now()));
      p.claimed = true; store.save(device); go('home'); return sync();
    }
    if (player) keep(); go(player ? 'home' : 'newme');
  }, den: () => go('den'), kind: i => { if (!player.dname || KINDS.some(k => k[1] === player.dname)) player.dname = ''; player.dragon = i; save(); draw(); }, manage: () => go('manage'), quit: () => go(round.mode === 'fuel' ? 'tower' : round.mode === 'boss' || !round.results.length ? 'home' : 'done'),
  climb: () => go('tower'), leave: () => { save(); go('home'); },
  fuel: () => { save(); const words = towerWords(player, T.FUEL_WORDS); begin(words, 'fuel', { tricky: words.filter(x => T.isTricky(x.w, player.progress[E.id(x.w)])).map(x => E.id(x.w)) }); },
  fight: () => { const n = tower(player).cleared, h = T.bossHearts(n), words = towerWords(player, h + 2, true); begin(words, 'boss', { boss: n, hearts: h, max: h, shield: T.SHIELDS, tricky: words.filter(x => T.isTricky(x.w, player.progress[E.id(x.w)])).map(x => E.id(x.w)) }); },
  flame: i => { const s = tower(player), n = +i; if (!s.flames.includes(n)) { if (s.gems < T.FLAMES[n][2]) return; s.gems -= T.FLAMES[n][2]; s.flames.push(n); sfx('gem'); } s.flame = n; save(); draw(); },
  pick: i => { climb = null; player = data.players.find(p => p.id === i); go('home'); },
  review: () => { const t = E.dayKey(); begin(E.pickRound(E.dueWords(known(player), player.progress, t), player.progress, t), 'practice'); },
  practice: i => begin(E.pickRound(allLists(player).find(l => l.id === i).words, player.progress, E.dayKey()), 'practice'),
  test: i => begin(E.shuffle(allLists(player).find(l => l.id === i).words), 'test'),
  missed: () => begin(round.results.filter(x => !x.right).map(({ w, s }) => ({ w, s })), 'practice'),
  say: () => say(), slow: () => say(0.65), sentence: () => speech.say(round.words[round.i].s, { name: recordedSentence(round.words[round.i]) }), next,
  retry: () => { round.miss = ''; round.typed = ''; round.msg = 'Now spell it from memory.'; draw(true); say(); },
  edit: i => { editing = i; go('manage'); }, canceledit: () => { editing = null; go('manage'); },
  del: i => { if (arm !== i) arm = i; else { data.lists = data.lists.filter(l => l.id !== i); if (acct) data.deleted[i] = Date.now(); if (editing === i) editing = null; arm = ''; save(); } redraw(); },
  addplayer: () => { data.players.push({ id: uid(), name: `Speller ${data.players.length + 1}`, level: 'a', progress: {}, days: [] }); save(); redraw(); },
  backup: async () => { const f = document.getElementById('backup'); f.value = JSON.stringify(data); let m; try { await copy(f.value); m = 'Copied'; } catch { f.select(); m = 'Select the text and copy it'; } document.querySelector('[data-act=backup]').textContent = m; },
  restore: () => {
    let d; try { d = JSON.parse(document.getElementById('backup').value); } catch { }
    const ok = d?.version === 1 && Array.isArray(d.lists) && d.lists.every(l => l.id && Array.isArray(l.words) && l.words.length && l.words.every(x => typeof x.w === 'string')) && Array.isArray(d.players) && d.players.every(p => p.id && typeof p.name === 'string' && p.progress && Array.isArray(p.days));
    if (!ok) { document.querySelector('[data-act=restore]').textContent = 'That is not a backup'; return; }
    if (arm !== 'restore') { arm = 'restore'; return redraw(); }
    data = device = d; climb = null; save(); editing = null; go('who');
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
  if (e.target.id === 'newme') {
    const name = document.getElementById('mname').value.trim(); if (!name) { document.querySelector('.wrap [role=status].bad').textContent = 'Add a name.'; return; }
    player = { id: 'me', name, level: document.getElementById('mlevel').value, dragon: document.getElementById('mdragon').value, progress: {}, days: [], setAt: Date.now() };
    data.players = [player]; save(); return go('home');
  }
  if (e.target.id === 'setup') {
    const made = bank.levels.map((_, i) => ({ id: uid(), name: val('n' + i), level: val('l' + i), dragon: val('d' + i), progress: {}, days: [] })).filter(p => p.name);
    if (!made.length) { document.querySelector('[role=status]').textContent = 'Add at least one name.'; return; }
    data.players = made; save(); return go('who');
  }
  const s = sentences(), words = E.parseWords(val('lwords')).map(x => ({ w: x.w, s: x.s || s.get(E.id(x.w)) || '' }));
  if (!words.length) { document.querySelector('[role=status]').textContent = 'Add at least one word.'; return; }
  const rec = { id: editing || uid(), title: val('ltitle') || `School words, ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`, player: val('lplayer'), words, at: Date.now() };
  const at = data.lists.findIndex(l => l.id === rec.id); if (at < 0) data.lists.unshift(rec); else data.lists[at] = rec;
  save(); editing = null; go('manage'); document.querySelector('[role=status]').textContent = `Saved ${words.length} words.`;
});
for (const [type, down] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false], ['lostpointercapture', false]]) app.addEventListener(type, e => {
  const b = e.target.closest?.('[data-pad]'); if (!b) return;
  if (down) { e.preventDefault(); b.setPointerCapture(e.pointerId); } pad(b.dataset.pad, down);
});
app.addEventListener('contextmenu', e => { if (view === 'tower') e.preventDefault(); });
addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) pad(k, false); });
addEventListener('blur', () => { for (const k of ['left', 'right', 'jump']) pad(k, false); });
addEventListener('pagehide', () => { if (view === 'tower') save(); });
addEventListener('online', () => { if (acct) sync(); });
document.addEventListener('visibilitychange', () => { if (!acct || !player) return; if (document.hidden) { if (view === 'tower') save(); if (acct.dirty) sync(); } else if (Date.now() - (acct.last || 0) > 5000) sync(); });
addEventListener('keydown', e => {
  if (view === 'tower' && game && !game.paused) {
    const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!k || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault(); document.activeElement?.blur?.(); if (!e.repeat) pad(k, true); return;
  }
  if (view !== 'round' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest?.('button') && (e.key === 'Enter' || e.key === ' ') && e.target.matches(':focus-visible')) return;
  if (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace') { e.preventDefault(); press(e.key === '\u2019' ? "'" : e.key); }
});

async function start(state) {
  bank = await (await fetch('words.json')).json();
  data = device = await store.load() || fresh();
  const uid = await cloud.user().catch(() => null);
  if (uid) return enter(uid);
  player = data.players.find(p => p.id === state?.player);
  if (player && state.round) { round = state.round; view = 'round'; }
  else if (state?.view === 'manage') view = 'manage'; else if (player && state?.view !== 'who') view = state?.view === 'den' ? 'den' : 'home';
  if (state?.editing && data.lists.some(l => l.id === state.editing)) editing = state.editing;
  view = 'gate';
  draw(true);
  for (const [i, v] of state?.fields || []) { const f = document.getElementById(i); if (f) f.value = v; }
}
const boot = s => start(s).catch(() => { app.innerHTML = '<p class="wrap">The word lists did not load. Check the connection and open the app again.</p>'; });
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ view, player: player?.id, editing, round: view === 'round' ? round : null, fields: [...document.querySelectorAll('input,select,textarea')].map(f => [f.id, f.value]) }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
if (self === top && 'serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});
