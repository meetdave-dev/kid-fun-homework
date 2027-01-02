import * as E from './engine.js';
import { room } from './shop-art.js';
import { SHOP, SETS } from './swag.js';
import { REWARDS, SUPER, reward, owned, putOn } from './wardrobe.js';
import { KINDS, STAGES, stageOf, dragon } from './dragon.js';
import * as T from './tower.js';
import { Dive, HEARTS } from './dive.js';
import { Guard, LIVES } from './guard.js';
import { battle } from './guard-art.js';
import { Dash } from './dash.js';
import { race } from './dash-art.js';
import { boss, superBoss, play, placeOf } from './tower-art.js';
import * as S from './sync.js';
import { cloud } from './cloud.js';
import { store, speech, sfx, roar } from './platform.js';

const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fresh = () => ({ version: 1, players: [], lists: [] });
let bank, data, view = 'gate', player, round, editing = null, note = '', arm = '';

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
  const a = acct, back = player && a.asked; if (back) go('home');
  await sync(); if (acct !== a) return;
  if (acct.denied) { await leave(); note = 'That Google account isn\'t on the list. Try the other one, or ask a grown-up.'; return draw(true); }
  if (back) return;
  if (!acct.reached && !player) { await leave(); note = 'Could not reach your saved game. Check the internet and try again.'; return draw(true); }
  if (!acct.asked && device.players.some(p => !p.claimed)) return go('link');
  acct.asked = true; if (player) keep(); go(player ? 'home' : 'newme');
}
async function leave() {
  if (acct) { clearTimeout(acct.timer); if (acct.dirty && !acct.denied) await Promise.race([sync(), new Promise(r => setTimeout(r, 4000))]); clearTimeout(acct.timer); }
  acct = null; climb = null; omen = ''; player = undefined; data = device; await cloud.signOut().catch(() => {}); go('gate');
}
const level = p => bank.levels.find(l => l.id === p.level) || bank.levels[0];
const gradeLists = p => [...bank.shared, ...level(p).lists]; // sound-alikes are for everyone
const every = () => [...bank.shared, ...bank.levels.flatMap(l => l.lists)];
const sentences = () => new Map(every().flatMap(x => x.words.map(([w, s]) => [E.id(w), s])));
const score = p => E.score(gradeLists(p).flatMap(l => l.words.map(([w]) => w)), p.progress);
const twins = w => bank.twins.find(t => t.includes(E.id(w))) || [];
function scoreCard(p) {
  const n = score(p), today = E.dayKey(), old = Object.keys(p.marks || {}).filter(k => k.startsWith(p.level + ':') && k.slice(2) <= E.addDays(today, -7)).sort().at(-1), up = old ? n - p.marks[old] : 0;
  return `<div class="score"><strong>${n.toFixed(1)}</strong><div><b>${level(p).name} speller score</b><div class="bar" role="img" aria-label="${n.toFixed(1)} out of 100"><i style="width:${n}%"></i></div><span>${n >= 100 ? 'You reached 100. What a speller!' : `${up >= .1 ? `Up ${up.toFixed(1)} this week. ` : ''}Goal: 100 by mid-June. That's about ${Math.max(.1, (100 - n) / E.weeksLeft(today)).toFixed(1)} points a week.`}</span></div></div>`;
}
const week = p => E.weekCount(p.counts, E.dayKey());
const superName = () => T.SUPERS[E.weekNumber(E.dayKey()) % T.SUPERS.length];
const superBeaten = p => (tower(p).supers || []).includes(E.weekStart(E.dayKey()));
const superReady = p => week(p) >= T.WEEK_GOAL && !superBeaten(p);
const outfits = p => owned(tower(p).cleared, (tower(p).supers || []).length, tower(p).swag);
// Fizzwick's Swag Shop: tap anything to try it on. Things you own stay on. Things you don't show a price.
let shop = { tab: 'sets', trial: '', line: '' };
const TABS = [['sets', 'Costumes'], ['hat', 'Hats'], ['hair', 'Hair'], ['face', 'Faces'], ['neck', 'Scarves'], ['bag', 'Bags'], ['tail', 'Tails'], ['skin', 'Scales']];
const HELLO = ['Welcome in! I promise not to eat the scarves.', 'Darling! Those scales! Let\'s find you a hat.', 'Four hands, six pockets, one tailor. What are we wearing?', 'Try on anything. Mirrors are free!'];
const OOH = ['Oh, that is SO you.', 'I got goosebumps. Moth bumps.', 'Give us a twirl! Tap your dragon.', 'The bosses will be jealous.', 'Stylish AND fireproof.', 'I stitched that one with all four hands.', 'Yes. Yes! YES!', 'Hmm... bold. I love it.'];
const pick = a => a[Math.floor(Math.random() * a.length)];
const line = id => id === 'chicken' ? pick(['Bawk bawk! Nobody will ever suspect a dragon.', 'The bosses will laugh. That is when you strike.', 'Please do not lay eggs in my shop.']) : id === 'cloak' ? pick(['Where did you go? I JUST had you!', 'Ta-da! Nobody is wearing it better. I think.', 'Careful. I lost a whole rack of these.']) : pick(OOH);
const setOf = id => id.startsWith('set:') && SETS.find(s => s.id === id.slice(4));
const pieces = id => !id ? [] : setOf(id)?.items || [reward(id)];
const wearing = (p, id) => putOn(p.wear, pieces(id));
const onNow = (p, id) => pieces(id).every(r => p.wear?.[r.slot] === r.id);
const missing = (p, id) => pieces(id).filter(r => !outfits(p).includes(r));
const price = list => list.reduce((n, r) => n + (r.cost || 0), 0);
const bossNeeded = r => REWARDS.includes(r) ? `Beat boss ${REWARDS.indexOf(r) + 1}` : SUPER.includes(r) ? `Beat super boss ${SUPER.indexOf(r) + 1}` : '';
const gemsText = n => `${n} ${n === 1 ? 'gem' : 'gems'}`;
function tag(p, id) { const need = missing(p, id); return onNow(p, id) ? 'Wearing' : !need.length ? 'Yours' : bossNeeded(need[0]) || gemsText(price(need)); }
function rack(p) {
  const list = shop.tab === 'sets' ? [...SHOP.filter(r => r.slot === 'suit').map(r => [r.id, r.name.replace(' costume', '')]), ...SETS.map(s => [`set:${s.id}`, s.name])].map(([id, name]) => ({ id, name, art: dragon(kind(p), 3, false, wearing({}, id)) })) : [...SHOP, ...REWARDS, ...SUPER].filter(r => r.slot === shop.tab).map(r => ({ id: r.id, name: r.name, art: item(r) }));
  return list.map(x => `<button class="pick ${missing(p, x.id).length ? '' : 'mine'} ${shop.trial === x.id ? 'trying' : ''}" data-act="try" data-id="${x.id}" aria-pressed="${shop.trial ? shop.trial === x.id : onNow(p, x.id)}">${x.art}<b>${x.name}</b><span>${tag(p, x.id)}</span></button>`).join('');
}
function deal(p) {
  const need = missing(p, shop.trial), cost = price(need), have = tower(p).gems, boss = need.map(bossNeeded).find(Boolean), name = setOf(shop.trial) ? `the ${setOf(shop.trial).name} costume` : pieces(shop.trial)[0]?.name;
  if (!shop.trial) return Object.values(p.wear || {}).some(Boolean) ? '<button data-act="bare">Take everything off</button>' : '<span>Tap something to try it on.</span>';
  if (boss) return `<span><b>${boss}</b> to win ${name}.</span>`;
  return have >= cost ? `<button class="go" data-act="buy">Buy ${name} for ${gemsText(cost)}</button>` : `<span><b>${gemsText(cost - have)} to go</b> for ${name}. Spell a new word for 1 gem, beat a boss for 10.</span>`;
}
function restock() { // redraws the shop but keeps the rack where it was scrolled
  const p = player, at = id => document.getElementById(id); if (view !== 'swag') return;
  const model = document.querySelector('.model'), holder = document.createElement('div'); holder.innerHTML = room(dragon(kind(p), stageOf(spelled(p)), false, wearing(p, shop.trial))); model.replaceWith(holder.querySelector('.model'));
  const focus = document.activeElement?.dataset?.id; at('rack').innerHTML = rack(p); if (focus) [...at('rack').children].find(b => b.dataset.id === focus)?.focus({ preventScroll: true });
  at('deal').innerHTML = deal(p); at('purse').textContent = gemsText(tower(p).gems); at('says').textContent = shop.line;
}
function superCard(p) {
  const n = week(p), left = T.WEEK_GOAL - n, near = n >= T.WEEK_OMEN;
  if (superBeaten(p)) return `<div class="hunt"><b>You beat ${superName()} this week!</b><span>A new super boss arrives on Monday.</span></div>`;
  if (left <= 0) return `<div class="hunt awake"><b>${superName()} is awake!</b><button class="go big" data-act="super">Fight the super boss</button></div>`;
  return `<div class="hunt ${near ? 'near' : ''}"><b>${near ? 'Something huge is waking up...' : 'Weekly super boss'}</b><div class="bar" role="img" aria-label="${n} of ${T.WEEK_GOAL} words this week"><i style="width:${100 * n / T.WEEK_GOAL}%"></i></div><span>${left} more ${left === 1 ? 'word' : 'words'} this week to wake ${superName()}.</span></div>`;
}
let omen = '', after = 'home'; // a super boss announcement waiting to be shown, and where to go next
const foe = r => r.super ? T.SUPERS[r.boss % T.SUPERS.length] : T.BOSSES[r.boss % T.BOSSES.length];
const foeArt = (r, state) => r.super ? superBoss(r.boss, `${state} ${r.hearts <= r.max / 2 ? 'mad' : ''}`) : boss(r.boss, state);
const gained = r => { const n = score(player), up = n - (r.before ?? n); return `<p>Speller score: <strong>${n.toFixed(1)}</strong> out of 100${up >= .05 ? `, up ${up.toFixed(1)}` : ''}.</p>`; };
const schoolLists = p => data.lists.filter(l => l.player === p.id || l.player === 'all');
const allLists = p => [...schoolLists(p), ...gradeLists(p).map(l => ({ ...l, words: l.words.map(([w, s]) => ({ w, s })) }))];
function known(p) { // every word this player could review, once each
  const m = new Map();
  for (const l of [...schoolLists(p), ...every().map(x => ({ words: x.words.map(([w, s]) => ({ w, s })) }))])
    for (const x of l.words) if (!m.has(E.id(x.w))) m.set(E.id(x.w), x);
  return [...m.values()];
}
const spelled = p => Object.values(p.progress).reduce((n, x) => n + x.right, 0); // every word spelled right on the first try, repeats too. This is what grows the dragon.
const kind = p => p.dragon || KINDS[Math.max(0, data.players.indexOf(p)) * 2 % KINDS.length][0];
const kindOptions = sel => KINDS.map(k => `<option value="${k[0]}" ${k[0] === sel ? 'selected' : ''}>${k[1]}</option>`).join('');
const pic = (p, fire) => dragon(kind(p), stageOf(spelled(p)), fire && T.FLAMES[tower(p).flame][1], p.wear);
const item = r => r.colors ? dragon(kind(player), 3, false, { skin: r.id }) : `<svg viewBox="${/helm$/.test(r.id) && r.slot === 'hat' && r.id !== 'knighthelm' ? '-52 -46 144 144' : { hat: '-62 -66 124 90', face: '-48 -40 96 80', neck: '-54 -54 108 122', tail: '-44 -74 100 130', hair: '-92 -66 184 172', bag: '-44 -12 88 88' }[r.slot]}" aria-hidden="true">${r.only ? '' : r.back || ''}${r.art}</svg>`;
const lower = r => r.name[0].toLowerCase() + r.name.slice(1), prize = r => `${r.colors ? '' : /s$/.test(r.name) ? 'some ' : 'a '}${lower(r)}`;
const tower = p => p.tower ||= T.newTower();
let climb = null, game = null; // the climb in progress, and the running canvas
const COURSE = { climb: ['Climb Dragon Tower', 'a climb up through', 'Keep climbing'], dive: ['Dive down Dragon Tower', 'a dive down through', 'Dive in'], guard: ['Defend Dragon Tower', 'a battle on the bridge in', 'Defend the bridge'], dash: ['Race through Dragon Tower', 'a race through', 'Start running'] };
const course = p => COURSE[T.course(tower(p).cleared)];
const bossName = p => T.BOSSES[tower(p).cleared % T.BOSSES.length];
const meter = (n, max, label) => `<div class="meter" role="img" aria-label="${label}: ${n} of ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
function towerWords(p, n, missed) { // mostly new words, school words first, with a few reviews mixed in
  const today = E.dayKey(), school = schoolLists(p).flatMap(l => l.words), pool = new Map();
  for (const x of [...school, ...gradeLists(p).flatMap(l => l.words.map(([w, s]) => ({ w, s }))), ...E.dueWords(known(p), p.progress, today)]) if (!pool.has(E.id(x.w))) pool.set(E.id(x.w), x);
  return E.mixRound([...pool.values()], p.progress, today, n, { first: new Set(school.map(x => E.id(x.w))), missed });
}
const untried = p => { const all = new Map(allLists(p).flatMap(l => l.words).map(x => [E.id(x.w), x])); return [...all.values()].filter(x => !Object.hasOwn(p.progress, E.id(x.w))); };
const dname = p => p.dname || KINDS.find(k => k[0] === kind(p))[1];
const peaks = '<svg class="peaks" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0 130L130 60L230 120L400 20L450 34L500 18L690 140L850 70L980 130L1110 50L1200 100V220H0Z" fill="#c43a35"/><path d="M400 20L450 34L500 18L560 58L510 78L470 56L440 96L410 60L350 50Z" fill="#ffd98a"/><path d="M0 190L180 120L330 186L560 110L760 190L960 120L1200 186V220H0Z" fill="#7a1b2c"/></svg>';
const levelOptions = sel => bank.levels.map(l => `<option value="${l.id}" ${l.id === sel ? 'selected' : ''}>${l.name}</option>`).join('');

const google = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.9 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-8-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z"/></svg>';
const screens = {
  gate() {
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Halt! Who goes there?</h1><div><button class="go big google" data-act="signin">${google} Sign in with Google</button></div>
      <p role="status" ${note ? '' : 'hidden'}>${esc(note)}</p></div>${dragon('cinder', 3)}</div></section>`;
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
  home() {
    const p = player, n = spelled(p), st = stageOf(n), up = STAGES[st + 1], today = E.dayKey(), due = E.dueWords(known(p), p.progress, today).length, fresh = untried(p).length;
    const tried = l => l.words.filter(x => Object.hasOwn(p.progress, E.id(x.w))).length; // lists with the most new words go first
    const week = [6, 5, 4, 3, 2, 1, 0].map(n => E.addDays(today, -n));
    const name = k => new Date(...k.split('-').map((v, i) => v - (i === 1))).toLocaleDateString('en-US', { weekday: 'long' });
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Hi, ${esc(p.name)}</h1>
      <p><strong>${esc(dname(p))}</strong>, ${STAGES[st][1].toLowerCase()}. ${up ? `${n} ${n === 1 ? 'word' : 'words'} spelled right so far. Spell ${up[0] - n} more ${up[0] - n === 1 ? 'word' : 'words'} right on the first try to ${st ? `become a ${up[1].toLowerCase()}` : 'hatch the egg'}.` : `${n} words spelled.`}</p>
      ${scoreCard(p)}
      ${superCard(p)}
      <div><button class="go big" data-act="climb">${tower(p).best ? `${course(p)[0]}: floor ${tower(p).camp}` : 'Climb Dragon Tower'}</button></div>
      <p>${due ? `${due} ${due === 1 ? 'word is' : 'words are'} ready to review.` : 'Nothing to review right now.'}${fresh ? ` ${fresh} new ${fresh === 1 ? 'word' : 'words'} waiting for you.` : ''}</p>
      <div class="row">${due ? '<button data-act="review">Review words</button>' : ''}${fresh ? '<button data-act="fresh">New words</button>' : ''}<button data-act="swag">Swag Shop</button><button data-act="den">Dragon den</button><button data-act="manage">Word lists</button><button data-act="signout">Sign out</button></div>${acct ? `<p id="sync" class="hint" role="status">${esc(acct.status)}</p>` : ''}
      <div class="week">${week.map(k => `<span class="${p.days.includes(k) ? 'on' : ''}" role="img" aria-label="${name(k)}: ${p.days.includes(k) ? 'practiced' : 'no practice'}">${name(k)[0]}</span>`).join('')}</div></div>${pic(p)}</div></section>
      <div class="wrap stack">${[['School lists', schoolLists(p)], ['Sound-alikes and mix-ups', bank.shared], [`${level(p).name} words`, level(p).lists]].filter(([, x]) => x.length).map(([title, group]) => `<h2>${title}</h2><div class="grid">${group.map(g => allLists(p).find(l => l.id === g.id)).sort((a, b) => tried(a) - tried(b)).map(l => { const m = E.mastered(l.words, p.progress); return `<article class="card"><h3>${esc(l.title)}</h3><p class="hint">${esc(l.tip || 'School list')}</p>
      <div class="bar"><i style="width:${100 * m / l.words.length}%"></i></div><p class="hint">${m} of ${l.words.length} mastered</p>
      <div class="row"><button class="go" data-act="practice" data-id="${l.id}">Practice</button><button data-act="test" data-id="${l.id}">Test</button></div></article>`; }).join('')}</div>`).join('')}
      <p class="hint">A word is mastered once you spell it right on three separate days, spaced apart. Each word adds to your score a little more every time you remember it, and Dragon Tower words count too. Missing a word takes some back until you get it again.</p></div>`;
  },
  den() {
    const p = player, n = spelled(p), st = stageOf(n);
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>Dragon den</h1><p>Your dragon grows each time you spell a new word right. You have ${n} so far.</p><label>Dragon name<input id="dname" data-dname="${p.id}" maxlength="20" value="${esc(dname(p))}"></label><div><button class="go" data-act="home">Done</button></div></div>${pic(p)}</div></section>
      <div class="wrap stack"><h2>Choose your dragon</h2><div class="grid small">${KINDS.map(k => `<button class="pick" data-act="kind" data-id="${k[0]}" aria-pressed="${k[0] === kind(p)}">${dragon(k[0], Math.max(st, 3))}${k[1]}</button>`).join('')}</div>
      <h2>Fire</h2><p>You have ${tower(p).gems} gems from Dragon Tower.</p><div class="grid small">${T.FLAMES.map(([t, c, cost], i) => { const has = tower(p).flames.includes(i); return `<button class="pick" data-act="flame" data-id="${i}" aria-pressed="${tower(p).flame === i}" ${has || tower(p).gems >= cost ? '' : 'disabled'}><svg viewBox="0 0 100 60" aria-hidden="true"><path d="M4 30Q40 -8 96 6Q76 24 94 52Q40 62 4 30Z" fill="#fff1dc"/><path d="M8 30Q40 8 76 16Q64 28 74 44Q40 50 8 30Z" fill="${c}"/></svg>${t}<br>${has ? (tower(p).flame === i ? 'In use' : 'Yours') : `${cost} gems`}</button>`; }).join('')}</div>
      <h2>Swag</h2><p>${outfits(p).length} of ${REWARDS.length + SUPER.length + SHOP.length} pieces collected. Buy them with gems or win them from bosses.</p><div><button class="go big" data-act="swag">Visit the Swag Shop</button></div>
      <h2>How it grows</h2><div class="grid small">${STAGES.map(([need, t], i) => `<div class="card grow ${i > st ? 'later' : ''}">${dragon(kind(p), i, false, p.wear)}<h3>${t}</h3><p class="hint">${i === st ? 'Now' : i < st ? 'Reached' : `${need} words`}</p></div>`).join('')}</div></div>`;
  },
  swag() {
    const p = player;
    return `<section class="swag"><div class="room">${room(dragon(kind(p), stageOf(spelled(p)), false, wearing(p, shop.trial)))}<div class="shoptop"><button data-act="home">Leave</button><p id="says" role="status">${shop.line}</p><strong id="purse">${gemsText(tower(p).gems)}</strong></div><div class="deal" id="deal">${deal(p)}</div></div>
      <div class="racks"><h1 class="sr">Fizzwick's Swag Shop</h1><div class="tabs">${TABS.map(([id, name]) => `<button data-act="tab" data-id="${id}" aria-pressed="${shop.tab === id}">${name}</button>`).join('')}</div><div class="rack" id="rack">${rack(p)}</div></div></section>`;
  },
  tower() {
    return `<section class="tower"><canvas id="sky" role="img" aria-label="Dragon Tower game"></canvas>
      <div class="hud"><button data-act="leave">Leave</button><div class="info"><strong id="floor"></strong><div class="fuel"><i id="fuel"></i></div><span id="gems"></span><span id="hearts"></span></div><button data-act="fuel">Get energy</button></div>
      <p id="toast" role="status"></p>
      <div class="pads" id="pads" hidden><div class="stick" id="stick" role="img" aria-label="Thumbstick: slide left or right to move"><i class="ring"><i class="knob"></i></i></div>
        <button data-pad="fire" aria-label="Fire"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="flame" d="M13 1C14 7 20 9 20 15.500A8 8 0 0 1 4 15.500C4 12 6 10 7 7C9 8 9.500 9.500 9.500 11C12 9 13 5 13 1Z"/><path class="down" d="M12 21L2 11H8V3H16V11H22Z"/></svg><span id="duck"></span></button>
        <button data-pad="jump" aria-label="Jump"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L22 13H16V21H8V13H2Z"/></svg><span id="move">Jump</span></button></div>
      <div class="over" id="over" hidden></div></section>`;
  },
  bossintro() {
    const n = tower(player).cleared, h = T.bossHearts(n);
    return `<section class="stage dark enter"><div class="wrap">${boss(n)}<h1>${bossName(player)}</h1><p>This boss guards floor ${(n + 1) * T.STAGE}. It has ${h} hearts, and you have ${T.SHIELDS} shields.</p><p>Spell a word right to breathe fire. Tricky words hit twice as hard. A miss costs a shield, but fixing the word still lands a hit.</p>${REWARDS[n] ? `<p><strong>Win to unlock ${prize(REWARDS[n])}!</strong></p>` : ''}
      <div class="row"><button class="go" data-act="fight">Fight</button><button data-act="home">Not yet</button></div></div></section>`;
  },
  omen() {
    const awake = omen === 'awake', n = E.weekNumber(E.dayKey()), prize1 = SUPER[(tower(player).supers || []).length];
    return `<section class="stage dark super enter"><div class="wrap">${superBoss(n, awake ? '' : 'shadow')}<h1>${awake ? `${superName()} is awake!` : 'The ground is shaking...'}</h1>
      <p>${awake ? `You spelled ${T.WEEK_GOAL} words this week, and it heard every one. It has ${T.SUPER_HEARTS} hearts. You have ${T.SHIELDS} shields. You can only beat it once this week.` : `Something huge is waking up. ${T.WEEK_GOAL - week(player)} more words this week, and you face the super boss.`}</p>${awake ? `<p><strong>Win ${T.SUPER_GEMS} gems${prize1 ? ` and ${prize(prize1)}` : ''}!</strong></p>` : ''}
      <div class="row">${awake ? '<button class="go big" data-act="super">Face it now</button><button data-act="later">Not yet</button>' : '<button class="go" data-act="later">I\'m not scared</button>'}</div></div></section>`;
  },
  bossend() {
    const r = round, won = r.hearts <= 0, got = won && (r.super ? SUPER[(tower(player).supers || []).length - 1] : REWARDS[r.boss]), on = got && player.wear?.[got.slot] === got.id, missed = r.results.filter(x => !x.right);
    const st = stageOf(spelled(player)), grew = st > (r.stage ?? st) ? `<p class="grew">${esc(dname(player))} ${st === 1 ? 'hatched!' : `is now a ${STAGES[st][1].toLowerCase()}!`}</p>` : '';
    return `<section class="stage"><div class="wrap">${won ? dragon(kind(player), stageOf(spelled(player)), T.FLAMES[tower(player).flame][1], got ? putOn(player.wear, [got]) : player.wear) : foeArt(r, '')}<h1>${won ? `You beat ${foe(r)}!` : `${foe(r)} won this time`}</h1>
      ${grew}${got ? `<p class="grew">You unlocked ${prize(got)}!</p><button ${on ? 'disabled' : 'class="go"'} data-act="wear" data-id="${got.id}">${on ? 'Looking good!' : 'Put it on'}</button>` : ''}<p>${won && r.super ? `You beat this week's super boss! You earned ${T.SUPER_GEMS} gems and a full tank. A new one arrives on Monday.` : r.super && !won ? 'It is still out there. Look over any words you missed, then try again.' : won ? `You earned 10 gems and a full tank. Next up: ${course(player)[1]} ${T.PLACES[placeOf(tower(player).cleared * T.STAGE + 1)].replace(/^The /, 'the ')}.` : 'Your spot in the tower is safe. Look over any words you missed, then try again.'}</p>${missed.length ? `<p>${missed.map(x => `<strong>${esc(x.w)}</strong>`).join(', ')}</p>` : ''}${gained(r)}
      <div class="row">${won ? `<button class="go" data-act="climb">${course(player)[2]}</button>` : `<button class="go" data-act="${r.super ? 'super' : 'fight'}">Fight again</button>`}<button data-act="home">Take a break</button></div></div></section>`;
  },
  round() {
    const r = round, x = r.words[r.i], s = x.s && E.blank(x.s, x.w);
    const shown = r.miss ? E.compare(x.w, r.miss).map(l => `<span class="${l.ok ? '' : 'miss'}">${esc(l.ch === ' ' ? '\u00a0' : l.ch)}</span>`).join('') : tray();
    const key = c => `<button type="button" data-key="${esc(c)}" aria-label="${c === "'" ? 'apostrophe' : c === '-' ? 'hyphen' : c}">${esc(c)}</button>`;
    return `<section class="stage ${r.mode === 'boss' ? `dark ${r.super ? 'super' : ''} ${r.miss ? 'bite' : ''}` : ''}"><div class="wrap"><div class="row between" style="width:100%"><button data-act="quit">Stop</button><span>${r.mode === 'boss' ? foe(r) : `${r.i + 1} of ${r.words.length}`}</span></div>
      ${r.mode === 'boss' ? `<div class="fight"><div>${pic(player, r.ok)}${meter(r.shield, T.SHIELDS, 'Your shields')}</div><div>${foeArt(r, r.ok ? 'hurt' : r.miss ? 'lunge' : '')}${meter(Math.max(0, r.hearts), r.max, 'Boss hearts')}</div></div>` : pic(player, r.ok)}${r.mode === 'fuel' ? `<div class="fuel"><i style="width:${100 * tower(player).energy / T.MAX_ENERGY}%"></i></div>` : ''}<div class="row" style="justify-content:center"><button class="go" data-act="say">Hear word</button><button data-act="slow">Slowly</button>${s ? '<button data-act="sentence">Sentence</button>' : ''}</div>
      ${s ? `<p>${esc(s).replaceAll('_____', '<span class="gap" role="img" aria-label="blank"></span>')}</p>` : ''}${speech.available || recorded(x) ? '' : '<p>This browser has no voice. Ask someone to read the words aloud.</p>'}
      <div class="tray" id="tray">${shown}</div>
      <p role="status" class="${r.ok ? 'cheer' : ''}">${r.miss ? `You wrote <strong>${esc(r.miss)}</strong>. ${twins(x.w).includes(E.id(r.miss)) ? 'That\'s a real word, but it means something else. Look at the sentence.' : 'Study the underlined letters.'}` : esc(r.msg)}</p>
      ${r.miss ? '<button class="go" data-act="retry">Hide it and try again</button>' : r.ok ? '<button class="go" data-act="next">Next word</button>' : ''}</div></section>
      ${r.miss || r.ok ? '' : `<section class="keys">${['qwertyuiop', 'asdfghjkl'].map(k => `<div>${[...k].map(key).join('')}</div>`).join('')}
      <div>${[..."zxcvbnm'-"].map(key).join('')}</div><div><button class="wide" data-key="Backspace">Backspace</button>${/ /.test(x.w) ? '<button class="wide" data-key=" ">Space</button>' : ''}<button class="wide go" data-key="Enter">Check</button></div></section>`}`;
  },
  done() {
    const r = round, right = r.results.filter(x => x.right).length, st = stageOf(spelled(player)), grew = st > (r.stage ?? st);
    return `<section class="hero scene">${peaks}<div class="wrap duo"><div class="stack"><h1>${right} of ${r.results.length} right</h1><p>${right === r.results.length ? 'Every word, first try.' : 'The ones you missed will come back tomorrow.'}</p>${gained(r)}${grew ? `<p class="grew">${esc(dname(player))} ${st === 1 ? 'hatched!' : `is now a ${STAGES[st][1].toLowerCase()}!`}</p>` : ''}
      <div class="row">${right < r.results.length ? '<button class="go" data-act="missed">Practice missed words</button>' : ''}<button class="${right < r.results.length ? '' : 'go'}" data-act="home">Back to lists</button></div></div>${pic(player, right > 0)}</div></section>
      <div class="wrap"><table>${r.results.map(x => `<tr><td><strong>${esc(x.w)}</strong></td><td>${x.right ? 'Right' : `<span class="bad">${esc(x.typed)}</span>`}</td></tr>`).join('')}</table></div>`;
  },
  manage() {
    const e = data.lists.find(l => l.id === editing);
    return `<section class="hero"><div class="wrap row between"><h1>Lists and progress</h1><button data-act="who">Done</button></div></section><div class="wrap stack">
      <h2>${e ? 'Edit list' : 'Add a school list'}</h2><form id="listform" class="stack"><div class="pair"><label>List name<input id="ltitle" maxlength="60" placeholder="Week of January 4" value="${esc(e?.title || '')}"></label>
      <label>For<select id="lplayer">${data.players.map(p => `<option value="${p.id}" ${e?.player === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label></div>
      <label>Words<textarea id="lwords" spellcheck="true" placeholder="One word per line">${esc(e ? e.words.map(x => x.s ? `${x.w}: ${x.s}` : x.w).join('\n') : '')}</textarea></label>
      <p class="hint">For sound-alikes, add a sentence after a colon, like: their: They lost their hats.</p>
      <div class="row"><button class="go">${e ? 'Save changes' : 'Add list'}</button>${e ? '<button type="button" data-act="canceledit">Cancel</button>' : ''}<span role="status">${esc(note)}</span></div></form>
      ${data.lists.length ? `<h2>School lists</h2><table>${data.lists.map(l => `<tr><td><strong>${esc(l.title)}</strong><br><span class="hint">${esc(data.players.find(p => p.id === l.player)?.name || 'Everyone')}, ${l.words.length} words</span></td><td><button data-act="edit" data-id="${l.id}">Edit</button> <button data-act="del" data-id="${l.id}">${arm === l.id ? 'Tap again to delete' : 'Delete'}</button></td></tr>`).join('')}</table>` : ''}
      <h2>Spellers</h2><div class="grid">${data.players.map(p => { const v = Object.entries(p.progress), hard = v.filter(([, x]) => x.wrong).sort((a, b) => b[1].wrong - a[1].wrong).slice(0, 8);
      return `<article class="card"><label>Name<input id="pn-${p.id}" data-name="${p.id}" maxlength="20" value="${esc(p.name)}"></label><label>Level<select id="pl-${p.id}" data-level="${p.id}">${levelOptions(p.level)}</select></label>
      <p>${v.length} words tried, ${v.filter(([, x]) => x.box >= E.MASTERED).length} mastered, ${p.days.length} ${p.days.length === 1 ? 'day' : 'days'} practiced</p><p class="hint">${hard.length ? 'Most missed: ' + hard.map(([w]) => esc(w)).join(', ') : 'No missed words yet.'}</p></article>`; }).join('')}</div>
      <p>Progress is saved to this Google account and follows it to other devices.</p>
      ${store.lasting ? '' : '<p class="bad">This browser is blocking storage, so progress will be lost when the app closes.</p>'}</div>`;
  }
};
const CHEERS = ['Roarsome!', 'Nailed it!', 'Red-hot spelling!', 'You crushed it!', 'Perfect!', 'Legendary!', 'Flawless!', 'On fire!'];
const cheer = r => r.streak > 2 ? `${r.streak} in a row! ${CHEERS[r.i % CHEERS.length]}` : CHEERS[Math.floor(Math.random() * CHEERS.length)];
// Letters bounce, the dragon hops and sparks fly. A first try gets the biggest show, and streaks get bigger still.
function celebrate(size) {
  const box = document.querySelector('.stage, .hero, .room'); if (!box) return;
  box.classList.add('yay');
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const from = (document.getElementById('tray') || box).getBoundingClientRect(), at = box.getBoundingClientRect(), sky = document.createElement('div'), colors = ['#35d6c0', '#ffd34d', '#ff4f9a', '#fff1dc', '#e8452f'];
  sky.className = 'sparks'; sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = Array.from({ length: size }, (_, i) => { const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 260; return `<i style="--x:${Math.cos(a) * d * 1.5 | 0}px;--y:${Math.sin(a) * d * .7 - 130 | 0}px;--r:${Math.random() * 900 - 450 | 0}deg;left:${from.left - at.left + from.width * (.3 + Math.random() * .4) | 0}px;top:${from.top - at.top + from.height / 2 | 0}px;background:${colors[i % 5]};animation-delay:${Math.random() * .15}s"></i>`; }).join('');
  sky.addEventListener('animationend', e => e.target.remove()); box.append(sky);
}
function twirl() { const m = document.querySelector('.model'); if (!m) return; m.classList.remove('spin'); m.getBoundingClientRect(); m.classList.add('spin'); }
function tray() { return [...round.typed].map((c, i, a) => `<span style="--i:${i}" class="${i === a.length - 1 ? 'new' : ''}">${esc(c === ' ' ? '\u00a0' : c)}</span>`).join('') + (round.ok ? '' : '<span class="cur"></span>'); }
function draw(top) {
  game?.stop(); game = null; const y = scrollY; app.innerHTML = screens[view](); scrollTo(0, top ? 0 : y);
  if (view === 'tower') runTower();
}
function runTower() {
  const s = tower(player), at = i => document.getElementById(i), toast = t => { at('toast').textContent = t; clearTimeout(toast.t); toast.t = setTimeout(() => { if (at('toast')) at('toast').textContent = ''; }, 2600); };
  if (climb?.stage !== s.cleared) climb = null;
  climb ||= new { climb: T.Tower, dive: Dive, guard: Guard, dash: Dash }[T.course(s.cleared)](s); climb.told = ''; climb.ready?.();
  const stage = stageOf(spelled(player));
  at('pads').classList.toggle('solo', !!climb.guard); if (climb.dash) { at('pads').classList.add('dash'); at('duck').textContent = 'Duck'; }
  game = (climb.guard ? battle : climb.dash ? race : play)(at('sky'), climb, { art: dragon(kind(player), stage, false, player.wear), kind: kind(player), wear: player.wear, flame: T.FLAMES[s.flame][1], egg: stage === 0,
    onFrame() { const f = climb.floor, z = placeOf(climb.guard ? climb.start + climb.now : climb.dash ? f + 1 : Math.max(1, climb.dive ? Math.max(climb.map.start + 1, f) : f)); if (climb.place !== undefined && climb.place !== z) toast(`Welcome to ${T.PLACES[z]}!`.replace('to The', 'to the')); climb.place = z; at('floor').textContent = climb.guard ? `Wave ${Math.min(T.STAGE, climb.now)} of ${T.STAGE}` : `Floor ${f}`; at('fuel').style.width = `${100 * s.energy / T.MAX_ENERGY}%`; at('gems').textContent = `${s.gems} gems`; at('pads').hidden = !game?.input.touch; const b = at('move'), t = climb.on || climb.dash ? 'Jump' : !climb.dive && climb.flap ? 'Double jump' : 'Float'; if (b.textContent !== t) b.textContent = t; if (climb.hearts !== undefined && at('hearts').dataset.n !== `${climb.hearts}`) { at('hearts').dataset.n = climb.hearts; at('hearts').innerHTML = meter(climb.hearts, Math.max(climb.hearts, climb.guard ? LIVES : HEARTS), 'Hearts'); } },
    onEvents(list) {
      for (const e of list) {
        if (view !== 'tower') return;
        sfx(e);
        if (e === 'camp') toast(`Camp reached! +${T.CAMP_BONUS} energy. You can't fall below floor ${s.camp}.`);
        if (e === 'rescue') toast('A breeze carries you back. Try a double jump, then hold to float!');
        if (e === 'gulped') toast('Chomp! Fold your wings and drop when the gulper gets close.');
        if (e === 'again') toast(climb.guard ? 'The horde broke through! More babies came to help. Try again!' : climb.dash ? 'Ouch! Back to the flag to try again.' : 'Ouch! Back to the ledge to try again.');
        if (e === 'breach') { save(); roar(false); game.pause(true); const n = climb.breach, one = n === 1; at('over').hidden = false; at('over').innerHTML = `<h2>The horde reached you!</h2><p>Spell ${one ? 'a word' : `${n} words`} right to blast it back and bring two babies home. Miss ${one ? 'it' : 'one'} and you lose a heart.</p><button class="go big" data-act="stand">Fight back!</button>`; at('over').querySelector('button').focus(); }
        if (e === 'boss') { save(); return go('bossintro'); }
        if (e === 'empty') { save(); game.pause(true); at('over').hidden = false; at('over').innerHTML = `<h2>Out of energy</h2><p>Spell ${T.FUEL_WORDS} words to keep going.</p><button class="go" data-act="fuel">Get energy</button>`; at('over').querySelector('button').focus(); }
        if (e === 'gem' || e === 'camp') save();
      }
    } });
  if (climb.guard) { if (climb.time < 1) toast('A horde is coming! Fry it before it crosses the white line.'); }
  else if (climb.dash) toast(game.input.touch ? 'Run! Tap to jump, and hold Duck to slide under bats.' : 'Run! Space or Up to jump, Down to duck.');
  else toast(climb.dive ? 'Step off the ledge! Hold jump to float, but your wings get tired. Let go to rest them, and don\'t let the gulper catch you!' : climb.y < 1 ? game.input.touch ? 'Follow the signs! Slide your left thumb to move. Tap the flame for fire.' : 'Follow the signs! Arrows to move, F for fire.' : T.PLACES[placeOf(climb.floor + 1)]);
  if (climb.size !== undefined && stage > climb.size) { toast(`${dname(player)} ${stage === 1 ? 'hatched!' : `is now a ${STAGES[stage][1].toLowerCase()}!`}`); sfx('fanfare'); celebrate(80); }
  climb.size = stage;
}
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'jump', w: 'jump', ' ': 'jump', f: 'fire', x: 'fire', ArrowDown: 'fire' };
function pad(name, down) { if (!game || game.paused) return; if (name !== 'left' && name !== 'right') game.input.blaze = down; if (name === 'fire') { game.input.duck = down; if (down) game.input.fire = true; } else if (name === 'jump') { if (down && !game.input.hold) game.input.press = true; game.input.hold = down; } else game.input[name] = down; }
function go(v) {
  if (omen && ['tower', 'home', 'done'].includes(v)) { after = v; v = 'omen'; }
  if (v === 'omen' || v === 'bossintro') roar(v === 'omen');
  view = v; note = ''; arm = ''; if (v !== 'round') speech.stop(); draw(true); }

function begin(words, mode, extra) {
  if (!words.length) return;
  round = { before: score(player), stage: stageOf(spelled(player)), words, mode, i: 0, typed: '', msg: '', miss: '', ok: false, failed: false, results: [], streak: 0, ...extra };
  go('round'); say();
  speech.prepare(words.flatMap(x => [recorded(x), recordedSentence(x)]).filter(Boolean));
}
const recorded = x => sentences().has(E.id(x.w)) ? E.id(x.w) : undefined;
const recordedSentence = x => recorded(x) && sentences().get(E.id(x.w)) === x.s ? `${E.id(x.w)}-s` : undefined;
const say = rate => { const x = round.words[round.i]; speech.say(x.w, { rate, name: recorded(x), then: !rate && twins(x.w).length ? recordedSentence(x) : undefined }); }; // a sound-alike needs its sentence
function mark(right) {
  const x = round.words[round.i], k = E.id(x.w), today = E.dayKey();
  round.results.push({ w: x.w, s: x.s, typed: round.typed, right });
  const worth = E.credit(Object.hasOwn(player.progress, k) ? player.progress[k] : null);
  player.progress[k] = E.record(Object.hasOwn(player.progress, k) ? player.progress[k] : null, right, today);
  if (!player.days.includes(today)) player.days.push(today);
  (player.marks ||= {})[`${player.level}:${today}`] = Math.round(score(player) * 100) / 100;
  const tricky = round.tricky?.includes(k);
  if (E.credit(player.progress[k]) > worth) { // this word moved the score, so it counts toward the super boss
    const n = week(player); (player.counts ||= {})[today] = (player.counts[today] || 0) + 1; tower(player).gems++;
    if (!superBeaten(player)) { if (n + 1 === T.WEEK_OMEN) omen = 'near'; if (n + 1 === T.WEEK_GOAL) omen = 'awake'; }
  }
  round.gain = '';
  if (round.mode === 'fuel') { const g = T.fuelFor(right, tricky); T.addEnergy(tower(player), g); round.gain = right ? ` +${g} energy${tricky ? ' for a tricky word' : ''}.` : ''; }
  if (round.mode === 'boss') { if (right) { round.hearts -= tricky ? 2 : 1; round.gain = tricky ? ' Double damage!' : ' Direct hit!'; sfx('hit'); } else { round.shield--; roar(false); } }
  save();
}
function next() {
  Object.assign(round, { i: round.i + 1, typed: '', msg: '', miss: '', ok: false, failed: false });
  if (round.mode === 'boss' && (round.hearts <= 0 || round.shield <= 0)) {
    if (round.hearts <= 0) { const s = tower(player); if (round.super) { s.supers = [...(s.supers || []), E.weekStart(E.dayKey())]; s.gems += T.SUPER_GEMS; } else { s.cleared = round.boss + 1; s.gems += 10; } s.energy = T.MAX_ENERGY; save(); }
    go('bossend'); if (round.hearts <= 0) { sfx('fanfare'); celebrate(80); } return;
  }
  if (round.i >= round.words.length) {
    if (round.stand) { climb?.rescue?.(round.results.every(x => x.right)); save(); }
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
  who: () => { editing = null; go('home'); }, home: () => { go('home'); if (acct && Date.now() - (acct.last || 0) > 30000) sync(); },
  signout: () => leave(),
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
  }, den: () => go('den'), kind: i => { if (!player.dname || KINDS.some(k => k[1] === player.dname)) player.dname = ''; player.dragon = i; if (player.wear) player.wear = { ...player.wear, skin: '' }; save(); draw(); }, manage: () => go('manage'), quit: () => { if (round.stand) { climb?.rescue?.(false); save(); } go(round.mode === 'fuel' ? 'tower' : round.mode === 'boss' || !round.results.length ? 'home' : 'done'); },
  swag: () => { shop = { tab: shop.tab, trial: '', line: pick(HELLO) }; go('swag'); },
  tab: i => { shop.tab = i; shop.trial = ''; document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === i)); restock(); document.getElementById('rack').scrollTop = 0; },
  try: i => {
    if (missing(player, i).length) { shop.trial = shop.trial === i ? '' : i; if (shop.trial) shop.line = line(i); sfx(i === 'chicken' ? 'cluck' : 'land'); return restock(); }
    const off = !shop.trial && onNow(player, i); player.wear = off ? { ...player.wear, ...Object.fromEntries(pieces(i).map(r => [r.slot, ''])) } : wearing(player, i);
    shop.trial = ''; if (!off) shop.line = line(i); sfx(!off && i === 'chicken' ? 'cluck' : 'gem'); save(); restock();
  },
  buy: () => {
    const need = missing(player, shop.trial), cost = price(need), s = tower(player); if (!need.length || need.some(r => !r.cost) || s.gems < cost) return;
    s.gems -= cost; s.swag = [...(s.swag || []), ...need.map(r => r.id)]; player.wear = wearing(player, shop.trial); shop.line = shop.trial === 'cloak' ? 'Sold! To the... is anyone there?' : setOf(shop.trial) || shop.trial === 'chicken' ? 'The WHOLE costume! I may cry on the fabric.' : 'Sold! It looks better on you than on the rack.'; shop.trial = ''; save(); restock(); sfx('fanfare'); celebrate(50); twirl();
  },
  bare: () => { player.wear = {}; shop.line = 'The natural look. A classic.'; sfx('land'); save(); restock(); },
  twirl: () => { twirl(); sfx(player.wear?.suit === 'chicken' || shop.trial === 'chicken' ? 'cluck' : 'flap'); },
  wear: i => { const r = reward(i); if (!outfits(player).includes(r)) return; player.wear = player.wear?.[r.slot] === i ? { ...player.wear, [r.slot]: '' } : putOn(player.wear, [r]); sfx('gem'); save(); draw(); },
  climb: () => go('tower'), leave: () => { save(); go('home'); },
  fuel: () => { save(); const words = towerWords(player, T.FUEL_WORDS); begin(words, 'fuel', { tricky: words.filter(x => T.isTricky(x.w, player.progress[E.id(x.w)])).map(x => E.id(x.w)) }); },
  stand: () => { const words = towerWords(player, climb.breach); begin(words, 'fuel', { stand: true, tricky: words.filter(x => T.isTricky(x.w, player.progress[E.id(x.w)])).map(x => E.id(x.w)) }); },
  fight: () => { const n = tower(player).cleared, h = T.bossHearts(n), words = towerWords(player, h + 2, true); begin(words, 'boss', { boss: n, hearts: h, max: h, shield: T.SHIELDS, tricky: words.filter(x => T.isTricky(x.w, player.progress[E.id(x.w)])).map(x => E.id(x.w)) }); },
  super: () => { omen = ''; if (!superReady(player)) return go('home'); const h = T.SUPER_HEARTS, words = towerWords(player, h + T.SHIELDS - 1, true); roar(true); begin(words, 'boss', { super: true, boss: E.weekNumber(E.dayKey()), hearts: h, max: h, shield: T.SHIELDS, tricky: words.filter(x => T.isTricky(x.w, player.progress[E.id(x.w)])).map(x => E.id(x.w)) }); },
  later: () => { omen = ''; go(after); },
  flame: i => { const s = tower(player), n = +i; if (!s.flames.includes(n)) { if (s.gems < T.FLAMES[n][2]) return; s.gems -= T.FLAMES[n][2]; s.flames.push(n); sfx('gem'); } s.flame = n; save(); draw(); },
  review: () => { const t = E.dayKey(); begin(E.pickRound(E.dueWords(known(player), player.progress, t), player.progress, t), 'practice'); },
  fresh: () => begin(E.shuffle(untried(player)).slice(0, 10), 'practice'),
  practice: i => begin(E.pickRound(allLists(player).find(l => l.id === i).words, player.progress, E.dayKey()), 'practice'),
  test: i => begin(E.shuffle(allLists(player).find(l => l.id === i).words), 'test'),
  missed: () => begin(round.results.filter(x => !x.right).map(({ w, s }) => ({ w, s })), 'practice'),
  say: () => say(), slow: () => say(0.65), sentence: () => speech.say(round.words[round.i].s, { name: recordedSentence(round.words[round.i]) }), next,
  retry: () => { round.miss = ''; round.typed = ''; round.msg = 'Now spell it from memory.'; draw(true); say(); },
  edit: i => { editing = i; go('manage'); }, canceledit: () => { editing = null; go('manage'); },
  del: i => { if (arm !== i) arm = i; else { data.lists = data.lists.filter(l => l.id !== i); if (acct) data.deleted[i] = Date.now(); if (editing === i) editing = null; arm = ''; save(); } redraw(); }
};
// Redraw the lists page without losing half-typed text.
function redraw() {
  const keep = ['ltitle', 'lplayer', 'lwords'].map(i => [i, document.getElementById(i)?.value]);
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
  const val = i => document.getElementById(i).value.trim();
  if (e.target.id === 'newme') {
    const name = document.getElementById('mname').value.trim(); if (!name) { document.querySelector('.wrap [role=status].bad').textContent = 'Add a name.'; return; }
    player = { id: 'me', name, level: document.getElementById('mlevel').value, dragon: document.getElementById('mdragon').value, progress: {}, days: [], setAt: Date.now() };
    data.players = [player]; save(); return go('home');
  }
  const s = sentences(), words = E.parseWords(val('lwords')).map(x => ({ w: x.w, s: x.s || s.get(E.id(x.w)) || '' }));
  if (!words.length) { document.querySelector('[role=status]').textContent = 'Add at least one word.'; return; }
  const rec = { id: editing || uid(), title: val('ltitle') || `School words, ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`, player: val('lplayer'), words, at: Date.now() };
  const at = data.lists.findIndex(l => l.id === rec.id); if (at < 0) data.lists.unshift(rec); else data.lists[at] = rec;
  save(); editing = null; go('manage'); document.querySelector('[role=status]').textContent = `Saved ${words.length} words.`;
});
// A thumbstick like the one in Roblox: it appears wherever a thumb lands on the left side, and follows if the thumb slides too far.
let stick = null; const REACH = 50, DEAD = .22;
function slide(e) {
  const { ring } = stick; let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const far = Math.hypot(dx, dy);
  if (far > REACH) { const over = 1 - REACH / far; stick.x += dx * over; stick.y += dy * over; dx -= dx * over; dy -= dy * over; }
  const box = ring.parentElement.getBoundingClientRect(); ring.style.left = `${stick.x - box.left}px`; ring.style.top = `${stick.y - box.top}px`; ring.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
  const push = dx / REACH, speed = Math.abs(push) < DEAD ? 0 : Math.min(1, Math.abs(push) / .7); pad('left', push < 0 ? speed : 0); pad('right', push > 0 ? speed : 0);
}
function letGo() { if (!stick) return; const { ring } = stick; stick = null; ring.classList.remove('held'); ring.style.left = ring.style.top = ring.firstElementChild.style.transform = ''; pad('left', 0); pad('right', 0); }
app.addEventListener('pointerdown', e => {
  if (view !== 'tower' || !game) return; if (e.pointerType !== 'mouse') game.input.touch = true;
  const zone = e.target.closest?.('.stick'); if (!zone || stick?.ring.isConnected) return;
  e.preventDefault(); zone.setPointerCapture(e.pointerId); stick = { id: e.pointerId, x: e.clientX, y: e.clientY, ring: zone.firstElementChild }; stick.ring.classList.add('held'); slide(e);
});
app.addEventListener('pointermove', e => { if (stick?.id === e.pointerId && stick.ring.isConnected) slide(e); });
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) app.addEventListener(type, e => { if (stick?.id === e.pointerId) letGo(); });
for (const [type, down] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false], ['lostpointercapture', false]]) app.addEventListener(type, e => {
  const b = e.target.closest?.('[data-pad]'); if (!b) return;
  if (down) { e.preventDefault(); b.setPointerCapture(e.pointerId); if (game) game.input.touch = true; } pad(b.dataset.pad, down);
});
// On a run, a tap anywhere jumps.
for (const [type, down] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) app.addEventListener(type, e => { if (view === 'tower' && climb?.dash && e.target.id === 'sky') pad('jump', down); });
// Never zoom. iPads ignore the viewport setting, so pinches and double taps are refused here and by touch-action in the CSS.
for (const type of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(type, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
app.addEventListener('contextmenu', e => { if (view === 'tower') e.preventDefault(); });
addEventListener('keyup', e => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) pad(k, false); });
addEventListener('blur', () => { letGo(); for (const k of ['left', 'right', 'jump', 'fire']) pad(k, false); });
addEventListener('pagehide', () => { if (view === 'tower') save(); });
addEventListener('online', () => { if (acct) sync(); });
document.addEventListener('visibilitychange', () => { if (!acct || !player) return; if (document.hidden) { if (view === 'tower') save(); if (acct.dirty) sync(); } else if (Date.now() - (acct.last || 0) > 5000) sync(); });
addEventListener('keydown', e => {
  if (view === 'tower' && game && !game.paused) {
    const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!k || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault(); document.activeElement?.blur?.(); if (game) game.input.touch = false; if (!e.repeat) pad(k, true); return;
  }
  if (view !== 'round' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest?.('button') && (e.key === 'Enter' || e.key === ' ') && e.target.matches(':focus-visible')) return;
  if (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace') { e.preventDefault(); press(e.key === '\u2019' ? "'" : e.key); }
});

async function start() {
  bank = await (await fetch('words.json')).json();
  data = device = await store.load() || fresh();
  const uid = await cloud.user().catch(() => null);
  if (uid) return enter(uid);
  view = 'gate';
  draw(true);
}
start().catch(() => { app.innerHTML = '<p class="wrap">The word lists did not load. Check the connection and open the app again.</p>'; });
if (self === top && 'serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});
