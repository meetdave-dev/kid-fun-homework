// Dragon Tower rules and physics. No drawing or storage here. y points up; one floor is FH high.
// Each floor is a run of islands from one side to the other, ending in a gust or spring up to the next.
export const W = 1500, FH = 280, STAGE = 10, CAMP = 5, MAX_ENERGY = 60, SHIELDS = 5, FUEL_WORDS = 3, FIXED = 8, CAMP_BONUS = 10, FOE_BONUS = 2;
export const FLAMES = [['Sea fire', '#35d6c0', 0], ['Gold fire', '#ffc21a', 15], ['Rose fire', '#ff4f9a', 30], ['Ice fire', '#6fc8ff', 50], ['Shadow fire', '#7a3fd0', 80]]; // name, color, gems
export const PLACES = ['Ember Gate', 'Cactus Canyon', 'Snowfall Village', 'Frost Halls', 'The Dripping Dungeon', 'Sunken Stair', 'Dragon Ski Resort', 'Storm Spire', 'Goldenbough Ruins', 'Star Crown'];
export const BOSSES = ['Old Cinderjaw', 'Grimfrost', 'Inkmaw', 'Thunderhead', 'The Nightwarden'];
export const course = cleared => ['climb', 'dive', 'guard', 'dash'][cleared % 4]; // up to one boss, down to the next, hold the bridge, then run. Each comes up equally often
export const newTower = () => ({ camp: 0, best: 0, energy: 30, gems: 0, cleared: 0, got: [], flame: 0, flames: [0], supers: [], swag: [] });
// The super boss: wakes once a week, when enough words have counted toward the score
export const SUPERS = ['The Dreadmaw', 'The Hollow King', 'The Ash Queen', 'Old Midnight'], WEEK_GOAL = 40, WEEK_OMEN = 30, SUPER_HEARTS = 8, SUPER_GEMS = 25;
export const bossHearts = cleared => Math.min(4 + cleared, 8);
export const isTricky = (word, entry) => word.length >= 10 || (entry?.wrong || 0) > 0;
export const fuelFor = (right, tricky) => right ? (tricky ? 16 : 12) : 0;
export const addEnergy = (s, n) => { s.energy = Math.min(MAX_ENERGY, s.energy + n); };

export function rng(seed) { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const made = new Map(), EDGE = 120;
export const entry = f => f % 2 ? W - EDGE : EDGE; // even floors run right, odd floors run left
export function row(f) { // the same tower every time, on every device
  if (made.has(f)) return made.get(f);
  const r = rng(f + 7), hard = Math.min(5, Math.floor(Math.max(0, f - 1) / STAGE)), dir = f % 2 ? -1 : 1, camp = f % CAMP === 0, isles = [], gems = [], foes = [];
  const isle = (x, w, dy, type) => isles.push({ f, i: isles.length, x, w, y: f * FH + dy, type, amp: 0, speed: 0, phase: 0 });
  if (camp) {
    isle(W / 2, W, 0, 'camp');
    for (const i of [0, 1]) gems.push({ id: 1000 * f + i, x: W / 2 + dir * (i * 260 - 60), y: f * FH + 105 });
    if (f) foes.push({ id: 1000 * f, isle: isles[0], at: W / 2 + dir * 160, amp: 130, phase: r() * 6 });
  } else {
    isle(entry(f), 210, 0, 'plain');
    const n = 3, wide = Math.max(140, 190 - hard * 9), gap = (W - 2 * EDGE - 210 - n * wide) / (n + 1);
    for (let i = 0; i < n; i++) {
      const k = r(), moves = f < 4 ? 0 : .1 + hard * .05, breaks = moves + (f < 6 ? 0 : .08 + hard * .04), hops = breaks + .14;
      const type = f < 2 ? 'plain' : k < moves ? 'moving' : k < breaks ? 'crumble' : k < hops ? 'bounce' : 'plain';
      isle(entry(f) + dir * (105 + gap * (i + 1) + wide * (i + .5)), wide, r() * 36 - 18, type);
      const p = isles.at(-1); if (type === 'moving') { p.amp = Math.min(34, gap / 4); p.speed = .8 + hard * .1; p.phase = r() * 6; }
      if (f > 2 && type === 'plain' && r() < .3 + hard * .06) foes.push({ id: 1000 * f + i, isle: p, at: null, amp: wide / 2 - 24, phase: r() * 6 });
    }
    isle(W - entry(f), 210, 0, 'plain');
    for (let i = 0; i <= n; i++) if (r() < .4) gems.push({ id: 1000 * f + i, x: entry(f) + dir * (105 + gap * (i + .5) + wide * i), y: f * FH + 95 + r() * 40 });
  }
  const out = { f, dir, camp, isles, gems, foes, lift: { x: W - entry(f), type: r() < .55 ? 'wind' : 'spring' } };
  made.set(f, out); return out;
}

export class Tower {
  constructor(saved) {
    this.s = saved; this.stage = saved.cleared; this.width = W; this.x = entry(saved.camp); this.y = saved.camp * FH; this.vx = this.vy = 0; this.face = row(saved.camp).dir;
    this.on = this.home = row(saved.camp).isles[0]; this.open = false; this.time = 0; this.flap = true; this.crumbled = new Map(); this.air = 0; this.want = 0; this.told = ''; this.begun = false;
    this.popped = new Set(); this.pops = []; this.cool = 0; this.safe = 0; this.flame = 0;
  }
  get lock() { return (this.s.cleared + 1) * STAGE; } // the boss floor still closed
  get floor() { return Math.max(0, Math.floor((this.y + 45) / FH)); }
  px(p, t = this.time) { return p.x + p.amp * Math.sin(p.speed * t + p.phase); }
  foeX(e) { return (e.at ?? this.px(e.isle)) + e.amp * Math.sin(this.time * 1.1 + e.phase); }
  gone(p) { const t = this.crumbled.get(p); return t !== undefined && this.time - t > .8; }
  rows() { const f = this.floor; return [f - 1, f, f + 1].filter(n => n >= 0).map(row); }
  land(p, out) {
    this.y = p.y; this.vy = 0; this.on = p; this.flap = true; this.air = 0; if (p.type !== 'crumble') this.home = p;
    if (p.f > this.s.best) this.s.best = p.f;
    if (p.type === 'crumble' && !this.crumbled.has(p)) this.crumbled.set(p, this.time);
    if (p.type === 'camp' && p.f > this.s.camp) { this.s.camp = p.f; addEnergy(this.s, CAMP_BONUS); out.push('camp'); }
    if (p.type === 'bounce') { this.vy = 720; this.on = null; this.air = 1; out.push('spring'); } else out.push('land');
    if (p.f === this.lock) out.push('boss');
  }
  pop(e, out) { this.popped.add(e.id); this.pops.push({ x: this.foeX(e), y: e.isle.y + 18 }); addEnergy(this.s, FOE_BONUS); out.push('pop'); }
  step(dt, input) { // input: left, right, hold (jump held), press and fire (just pressed). Returns event names.
    const out = [], s = this.s; this.time += dt; this.cool -= dt; this.safe -= dt; this.flame -= dt;
    if (!this.begun) { this.begun = true; if (this.on?.f === this.lock) out.push('boss'); }
    for (const [p, t] of this.crumbled) if (this.time - t > 3) this.crumbled.delete(p);
    const dir = (+input.right || 0) - (+input.left || 0); if (dir) this.face = Math.sign(dir); // a thumbstick can push part way
    if (this.safe < .45) this.vx += (dir * 265 - this.vx) * Math.min(1, dt * (this.on ? 14 : 8));
    if (this.on) {
      const p = this.on, now = this.px(p); this.x += now - this.px(p, this.time - dt); this.air = 0;
      if (Math.abs(this.x - now) > p.w / 2 + 12 || this.gone(p)) this.on = null;
    } else this.air += dt;
    this.want = input.press ? .2 : Math.max(0, this.want - dt);
    if (this.want > 0) {
      const ground = !!this.on || (this.air < .2 && this.vy <= 0);
      if (ground ? s.energy >= 1 : this.flap) {
        this.vy = ground ? 650 : 580; if (!ground) this.flap = false;
        this.on = null; this.air = 1; this.want = 0; if (ground) s.energy -= 1; out.push(ground ? 'jump' : 'flap'); // flaps are free
      }
    }
    if (this.on && s.energy < 1 && this.told !== 'empty') { this.told = 'empty'; out.push('empty'); }
    if (s.energy >= 1) this.told = '';
    this.x = Math.max(32, Math.min(W - 32, this.x + this.vx * dt));
    // The way up: a gust carries you, a spring throws you
    const here = row(this.floor), l = here.lift, base = here.f * FH, near = Math.abs(this.x - l.x) < (l.type === 'wind' ? 52 : 34);
    if (near && here.f < this.lock) {
      if (l.type === 'spring' && this.on?.f === here.f) { this.vy = 1010; this.on = null; this.air = 1; this.flap = true; out.push('lift'); }
      if (l.type === 'wind' && this.y >= base && this.y < base + FH - 12) { if (this.on) { out.push('lift'); this.on = null; this.air = 1; } this.flap = true; this.vy = Math.min(480, Math.max(this.vy, 60) + 2600 * dt); }
    }
    const was = this.open; this.open = false;
    if (!this.on) {
      const before = this.y, wind = near && l.type === 'wind' && here.f < this.lock && this.y >= base && this.y < base + FH - 12;
      this.open = !wind && !!input.hold && this.vy < 0; if (this.open && !was) out.push('glide');
      if (!wind) this.vy = Math.max(this.vy - 1500 * dt, this.open ? -110 : -640);
      this.y += this.vy * dt;
      const roof = this.lock * FH + 220; if (this.y > roof) { this.y = roof; this.vy = Math.min(0, this.vy); }
      if (this.vy <= 0) {
        let hit = null;
        for (let f = Math.max(0, Math.floor(this.y / FH) - 1); f <= Math.ceil(before / FH) + 1; f++) for (const p of row(f).isles)
          if (before >= p.y - 1e-6 && this.y <= p.y && !this.gone(p) && Math.abs(this.x - this.px(p)) <= p.w / 2 + 12 && (!hit || p.y > hit.y)) hit = p;
        if (hit) this.land(hit, out);
      }
      if (!this.on && this.y < this.home.y - 170) { // missed: a breeze carries you back to the last island
        this.x = this.px(this.home); this.y = this.home.y + 80; this.vx = this.vy = 0; this.flap = true; this.open = false; this.safe = .4; out.push('rescue');
      }
    }
    if (input.fire && this.cool <= 0) { this.cool = .4; this.flame = .28; out.push('fire'); }
    for (const r of this.rows()) {
      for (const e of r.foes) if (!this.popped.has(e.id) && !this.gone(e.isle)) {
        const dx = this.foeX(e) - this.x, dy = this.y - e.isle.y;
        if (this.flame > 0 && dx * this.face > -10 && dx * this.face < 170 && Math.abs(dy) < 75) this.pop(e, out);
        else if (Math.abs(dx) < 36 && dy > -20 && dy < 36) {
          if (this.vy < -40 && dy > 6) { this.pop(e, out); this.vy = 600; this.on = null; this.air = 1; this.flap = true; }
          else if (this.safe <= 0) { this.safe = .9; this.vx = dx > 0 ? -330 : 330; this.vy = 300; this.on = null; this.air = 1; out.push('bump'); }
        }
      }
      for (const g of r.gems) if (!s.got.includes(g.id)) { const dx = g.x - this.x, dy = g.y - (this.y + 26); if (dx * dx + dy * dy < 1900) { s.got.push(g.id); s.gems++; out.push('gem'); } }
    }
    return out;
  }
}
