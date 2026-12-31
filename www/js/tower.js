// Dragon Tower rules and physics. No drawing or storage here. y points up; one floor is FH high.
export const W = 480, FH = 110, STAGE = 10, CAMP = 5, MAX_ENERGY = 60, SHIELDS = 5, FUEL_WORDS = 3, FIXED = 8, CAMP_BONUS = 10;
export const FLAMES = [['Sea fire', '#35d6c0', 0], ['Gold fire', '#ffc21a', 15], ['Rose fire', '#ff4f9a', 30], ['Ice fire', '#6fc8ff', 50], ['Shadow fire', '#7a3fd0', 80]]; // name, color, gems
export const PLACES = ['Ember Gate', 'Frost Halls', 'Sunken Stair', 'Storm Spire', 'Star Crown'];
export const BOSSES = ['Old Cinderjaw', 'Grimfrost', 'Inkmaw', 'Thunderhead', 'The Nightwarden'];
export const newTower = () => ({ camp: 0, best: 0, energy: 30, gems: 0, cleared: 0, got: [], flame: 0, flames: [0] });
export const bossHearts = cleared => Math.min(4 + cleared, 8);
export const isTricky = (word, entry) => word.length >= 10 || (entry?.wrong || 0) > 0;
export const fuelFor = (right, tricky) => right ? (tricky ? 16 : 12) : 0;
export const addEnergy = (s, n) => { s.energy = Math.min(MAX_ENERGY, s.energy + n); };

function rng(seed) { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const made = new Map();
export function platform(f) { // the same tower every time, on every device
  if (made.has(f)) return made.get(f);
  let p;
  if (f % CAMP === 0) p = { f, x: W / 2, w: W, type: 'camp', amp: 0, speed: 0, phase: 0, gem: false };
  else {
    const r = rng(f + 7), hard = Math.min(5, Math.floor((f - 1) / STAGE)), prev = platform(f - 1);
    const w = Math.max(88, 156 - hard * 10 - r() * 26), edge = w / 2 + 14;
    let x;
    if (prev.type === 'camp') x = edge + r() * (W - 2 * edge);
    else { const d = 70 + r() * 95; x = prev.x + (r() < .5 ? -d : d); if (x < edge || x > W - edge) x = prev.x - (x - prev.x); x = Math.max(edge, Math.min(W - edge, x)); }
    const k = r(), moves = .12 + hard * .06, breaks = moves + .08 + hard * .05;
    const type = f < 3 ? 'plain' : k < moves ? 'moving' : k < breaks ? 'crumble' : k < breaks + .1 && f % STAGE < 8 ? 'spring' : 'plain';
    const amp = type === 'moving' ? Math.min(55, x - edge, W - edge - x) : 0;
    p = { f, x, w, type, amp, speed: 1.1 + hard * .15, phase: r() * 6, gem: r() < .6 };
  }
  made.set(f, p); return p;
}

export class Tower {
  constructor(saved) {
    this.s = saved; this.x = W / 2; this.y = saved.camp * FH; this.vx = this.vy = 0; this.face = 1;
    this.on = saved.camp; this.time = 0; this.flap = true; this.crumbled = new Map(); this.air = 0; this.want = 0; this.told = ''; this.begun = false;
  }
  get lock() { return (this.s.cleared + 1) * STAGE; } // the boss floor still closed
  px(p, t = this.time) { return p.x + p.amp * Math.sin(p.speed * t + p.phase); }
  gone(f) { const t = this.crumbled.get(f); return t !== undefined && this.time - t > .7; }
  gemAt(f) { const p = platform(f); return p.gem && !this.s.got.includes(f); }
  land(f, out) {
    this.y = f * FH; this.vy = 0; this.on = f; this.flap = true; this.air = 0;
    const p = platform(f);
    if (f > this.s.best) this.s.best = f;
    if (p.type === 'crumble' && !this.crumbled.has(f)) this.crumbled.set(f, this.time);
    if (p.type === 'camp' && f > this.s.camp) { this.s.camp = f; addEnergy(this.s, CAMP_BONUS); out.push('camp'); }
    if (p.type === 'spring') { this.vy = 880; this.on = null; out.push('spring'); } else out.push('land');
    if (f === this.lock) out.push('boss');
  }
  step(dt, input) { // input: left, right, hold (jump held), press (jump just pressed). Returns event names.
    const out = [], s = this.s; this.time += dt;
    if (!this.begun) { this.begun = true; if (this.on === this.lock) out.push('boss'); }
    for (const [f, t] of this.crumbled) if (this.time - t > 3) this.crumbled.delete(f);
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0); if (dir) this.face = dir;
    this.vx += (dir * 235 - this.vx) * Math.min(1, dt * (this.on === null ? 9 : 14));
    if (this.on !== null) {
      const p = platform(this.on), now = this.px(p); this.x += now - this.px(p, this.time - dt); this.air = 0;
      if (Math.abs(this.x - now) > p.w / 2 + 12 || this.gone(p.f)) this.on = null;
    } else this.air += dt;
    this.want = input.press ? .13 : Math.max(0, this.want - dt);
    if (this.want > 0) {
      const ground = this.on !== null || (this.air < .1 && this.vy <= 0);
      if (ground ? s.energy >= 1 : this.flap) {
        this.vy = ground ? 630 : 500; if (!ground) this.flap = false;
        this.on = null; this.air = 1; this.want = 0; if (ground) s.energy -= 1; out.push(ground ? 'jump' : 'flap'); // flaps are free
      }
    }
    if (this.on !== null && s.energy < 1 && this.told !== 'empty') { this.told = 'empty'; out.push('empty'); }
    if (s.energy >= 1) this.told = '';
    this.x = Math.max(32, Math.min(W - 32, this.x + this.vx * dt));
    if (this.on === null) {
      const before = this.y;
      this.vy = Math.max(this.vy - 1500 * dt, input.hold && this.vy < 0 ? -170 : -640); this.y += this.vy * dt;
      const roof = this.lock * FH + 95; if (this.y > roof) { this.y = roof; this.vy = Math.min(0, this.vy); }
      if (this.vy <= 0) for (let f = Math.floor(before / FH + 1e-6); f >= 0 && f * FH >= this.y; f--) {
        const p = platform(f); if (this.gone(f) || Math.abs(this.x - this.px(p)) > p.w / 2 + 12) continue;
        this.land(f, out); break;
      }
    }
    for (let f = Math.max(1, Math.floor(this.y / FH) - 1); f <= this.y / FH + 1; f++) if (this.gemAt(f)) {
      const dx = this.px(platform(f)) - this.x, dy = f * FH + 30 - (this.y + 24);
      if (dx * dx + dy * dy < 1100) { s.got.push(f); s.gems++; out.push('gem'); }
    }
    return out;
  }
}
