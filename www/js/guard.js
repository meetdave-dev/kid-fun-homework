// The bridge: hordes march down the left lane, barrels roll down the right. Hold fire, slide to aim, and burst barrels for help.
// Same shape as Tower in tower.js, so the game can run any of them. x is across the bridge, z is how far away something is.
import { rng, addEnergy, STAGE, CAMP, CAMP_BONUS } from './tower.js';
export const HALF = 200, FAR = 1050, LIVES = 3, CREW = 10, BURN = .6, RELOAD = .24, SHOT = 1150, REACH = 600; // BURN is energy for each second of fire, REACH is how far it goes
const SPEED = { grunt: 1, imp: 1.55, brute: .72, giant: .55 }, WIDE = { grunt: 24, imp: 20, brute: 46, giant: 78 };
export const SEATS = [[0, 0], [-46, -16], [46, -16], [-84, -2], [84, -2], [-28, -46], [28, -46], [-66, -44], [66, -44], [-104, -40], [104, -40]]; // where she and her crew fly
const level = start => Math.min(3, Math.floor(start / STAGE / 3)); // how hard this bridge is
export function wave(start, n, endless) { // the same wave every time, on every device. n counts from 1
  const r = rng(start * 977 + n * 31 + (endless ? 9 : 3)), d = n + (endless ? 0 : level(start) * 2), foes = [], barrels = [], big = n % CAMP === 0;
  const count = Math.min(56, 7 + 3 * d), hp = 1 + Math.floor(d / 5); let z = FAR;
  for (let i = 0; i < count;) { const row = 3 + Math.floor(r() * 2); for (let c = 0; c < row && i < count; c++, i++) { const imp = d > 2 && r() < .16; foes.push({ type: imp ? 'imp' : 'grunt', x: -172 + (c + .5) * 144 / row + r() * 16 - 8, z: z + r() * 26, hp: imp ? 1 : hp, step: r() * 6 }); } z += 64; }
  for (let i = 0; i < (big ? 1 : Math.floor(d / 4)); i++) foes.push({ type: big ? 'giant' : 'brute', x: -100 + (i % 2 ? 30 : -30) * !big, z: FAR + 90 + i * 210, hp: big ? 45 + 13 * d : 9 + 3 * d, step: i });
  for (const f of foes) { f.max = f.hp; f.speed = (104 + Math.min(36, d * 2)) * SPEED[f.type]; f.r = WIDE[f.type]; }
  for (let i = 0; i < 3; i++) { const k = r(), kind = i === 0 ? 'crew' : i === 1 ? (k < .6 ? 'crew' : 'gem') : k < .45 ? 'boom' : k < .7 ? 'heart' : 'crew', h = 5 + 2 * d; barrels.push({ kind, id: endless ? 0 : 1000 * (start + n) + 900 + i, x: 100, z: FAR - 150 + i * 330, hp: h, max: h, speed: 118 }); }
  return { foes, barrels };
}
export class Guard {
  constructor(saved, endless = false) {
    this.s = saved; this.guard = true; this.endless = endless; this.stage = saved.cleared; this.width = HALF * 2; this.start = endless ? 0 : this.stage * STAGE; this.lock = endless ? Infinity : this.start + STAGE;
    if (!endless && saved.camp < this.start) saved.camp = this.start;
    this.time = 0; this.told = ''; this.over = false; this.news = []; this.pops = []; this.face = 1; this.tries = 0; this.setup(0);
  }
  setup(safe) { // back to the last camp, with a few babies already there, and more after every loss
    this.won = this.endless ? 0 : this.s.camp - this.start; this.crew = this.endless ? 0 : Math.min(CREW, 1 + level(this.start) * 2 + (this.won ? 3 : 0) + this.tries * 2); this.hearts = LIVES; this.x = -90; this.vx = 0; this.safe = safe; this.cool = 0; this.rest = 1.8; this.foes = []; this.barrels = []; this.shots = []; this.busy = false; this.flame = 0; this.breach = 0; this.breaches = 0;
  }
  // The horde reached her: the game waits while she spells `breach` words. All right on the first try blasts it back for free. A miss costs a heart.
  rescue(perfect) {
    this.breach = 0; this.safe = 2; if (!perfect) this.hearts--; this.news.push('boom');
    if (this.hearts <= 0) { if (this.endless) { this.hearts = 0; this.over = true; this.news = ['over']; } else { this.tries++; this.setup(1); this.news = ['again']; } return; }
    for (const f of this.foes) if (f.z < 700) { if (f.type === 'giant') { f.hp -= 25; f.z = 700; } else f.hp = 0; if (f.hp <= 0) this.slay(f, this.news); }
    this.foes = this.foes.filter(f => f.hp > 0);
  }
  get floor() { return this.start + this.won; }
  get now() { return this.won + 1; } // the wave being fought
  seat(i) { return this.x + SEATS[i][0]; }
  slay(f, out) { f.hp = 0; this.pops.push({ x: f.x, z: f.z, r: f.r, type: f.type }); if (!out.includes('pop')) out.push('pop'); if (f.type === 'giant') out.push('boom'); }
  burst(b, out) {
    this.pops.push({ x: b.x, z: b.z, r: 46, type: b.kind, barrel: true }); const s = this.s;
    if (b.kind === 'crew') { this.crew = Math.min(CREW, this.crew + 1); out.push('crew'); }
    if (b.kind === 'heart') { this.hearts = Math.min(LIVES + 1, this.hearts + 1); out.push('heart'); }
    if (b.kind === 'gem') { if (b.id && !s.got.includes(b.id)) { s.got.push(b.id); s.gems++; out.push('gem'); } else { addEnergy(s, 4); out.push('spark'); } }
    if (b.kind === 'boom') { out.push('boom'); for (const f of this.foes) if (f.z < FAR) { f.hp -= 12; if (f.hp <= 0) this.slay(f, out); } }
  }
  step(dt, input) {
    const out = this.news.splice(0), s = this.s; if (this.over || this.breach) return out; this.time += dt; this.cool -= dt; this.safe -= dt; this.flame -= dt;
    if (this.floor === this.lock) { out.push('boss'); return out; }
    const dir = (+input.right || 0) - (+input.left || 0); // a thumbstick can push part way
    this.vx += (dir * 400 - this.vx) * Math.min(1, dt * 14); this.x = Math.max(-165, Math.min(165, this.x + this.vx * dt));
    if (this.rest > 0) { this.rest -= dt; if (this.rest <= 0) { const w = wave(this.start, this.now, this.endless); this.foes = w.foes; this.barrels = w.barrels; this.busy = true; out.push('wave'); } }
    if (s.energy <= 0) { if (this.told !== 'empty') { this.told = 'empty'; out.push('empty'); } } else this.told = '';
    if (input.blaze && s.energy > 0) {
      if (this.busy) s.energy = Math.max(0, s.energy - BURN * dt);
      this.flame = .1; if (this.cool <= 0) { this.cool = RELOAD; for (let i = 0; i <= this.crew; i++) this.shots.push({ x: this.seat(i), z: 30 - SEATS[i][1] * .5, i }); out.push('fire'); }
    }
    for (const f of this.foes) f.z -= f.speed * dt; for (const b of this.barrels) b.z -= b.speed * dt;
    for (const q of this.shots) { // each fireball stops at the first thing it meets
      const from = q.z; q.z += SHOT * dt; let hit = null;
      for (const list of [this.foes, this.barrels]) for (const f of list) if (f.hp > 0 && f.z >= from - 14 && f.z <= q.z && Math.abs(f.x - q.x) < (f.r || 52) + 9 && (!hit || f.z < hit.z)) hit = f;
      if (!hit) continue;
      q.z = Infinity; hit.hp--; hit.hurt = this.time; if (hit.hp <= 0) hit.kind ? this.burst(hit, out) : this.slay(hit, out);
    }
    for (const f of this.foes) if (f.hp > 0 && f.z <= 0) { // one got through: a baby dragon is scared off, or the horde has reached her
      if (f.type !== 'giant') { f.hp = 0; if (this.safe > 0) continue; this.safe = .8; }
      if (this.crew > 0 && f.type !== 'giant') { this.crew--; out.push('lost'); continue; }
      if (f.type === 'giant') f.z = 1; // it is still there, and only words will push it back
      this.breach = Math.min(3, ++this.breaches); this.foes = this.foes.filter(f => f.hp > 0); out.push('breach'); return out;
    }
    this.foes = this.foes.filter(f => f.hp > 0); this.barrels = this.barrels.filter(b => b.hp > 0 && b.z > -60); this.shots = this.shots.filter(q => q.z < REACH);
    if (this.busy && !this.foes.length && !this.barrels.some(b => b.z > 120)) { // wave cleared
      this.busy = false; this.won++; this.rest = 2;
      if (this.endless) { if (this.won > (s.horde || 0)) { s.horde = this.won; s.got.push(5e6 + this.won); s.gems++; out.push('gem'); } out.push('clear'); return out; }
      const f = this.floor; if (f > s.best) s.best = f;
      if (this.won % CAMP === 0) { s.camp = Math.max(s.camp, f); addEnergy(s, CAMP_BONUS); this.hearts = Math.max(this.hearts, LIVES); this.breaches = 0; out.push('camp'); } else out.push('clear');
      if (f === this.lock) { this.rest = 0; out.push('boss'); }
    }
    return out;
  }
}
