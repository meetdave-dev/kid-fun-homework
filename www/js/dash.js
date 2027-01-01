// The run: she gallops by herself, faster and faster. Jump over what is on the ground, duck under what is in the air.
// Same shape as Tower in tower.js, so the game can run any of them. x is how far along, y is how high her feet are.
import { rng, addEnergy, STAGE, CAMP, CAMP_BONUS } from './tower.js';
export const LEG = 3500, HEARTS = 3, COST = .6, TALL = 62, LOW = 32, HALF = 20; // LEG is how long a floor is, COST is energy each second, and the rest is her size
const JUMP = 800, PULL = 2250, ROLL = 130, NOTICE = 950; // boulders roll at her once she is this close
export const AIR = 2 * JUMP / PULL;
// How wide, how tall and how far off the ground
export const SHAPES = { small: [34, 44, 0], tall: [36, 70, 0], pair: [78, 46, 0], row: [116, 44, 0], ball: [54, 52, 0], low: [54, 34, 12], high: [58, 40, 46] };
const level = stage => Math.min(4, Math.floor(stage / 4)); // how hard this run is
export const pace = (stage, far) => 360 + Math.min(STAGE, far / LEG) * 20 + level(stage) * 24;
const made = new Map();
export function track(stage) { // the same run every time, on every device
  if (made.has(stage)) return made.get(stage);
  const r = rng(stage * 57 + 11), hard = level(stage), things = [], gems = [], start = stage * STAGE, count = {}; let x = 1000, last = '';
  while (x < STAGE * LEG - 700) {
    const n = Math.floor(x / LEG), v = pace(stage, x), kinds = ['small', 'pair', ...(n > 0 ? ['tall', 'high'] : []), ...(n > 1 ? ['low', 'row', 'high'] : []), ...(n > 2 || hard ? ['ball'] : [])].filter(t => t !== last);
    const type = things.length === 2 ? 'high' : kinds[Math.floor(r() * kinds.length)], [w, h, up] = SHAPES[type]; last = type;
    if (type === 'ball') x += ROLL * NOTICE / v; // it comes to meet her, so leave it room
    things.push({ type, x, w, h, up, step: r() * 6 });
    const gem = (gx, y) => { const f = Math.floor(gx / LEG), i = count[f] = (count[f] || 0) + 1; gems.push({ id: 1000 * (start + f) + 700 + i, x: gx, y }); };
    if (r() < .22) gem(x, type === 'high' ? 16 : up + h + 52); // a prize for doing it right
    x += v * (AIR + .36 + r() * (.72 - hard * .08)) + w;
    if (x % LEG < 500 && Math.floor(x / LEG) === CAMP) x += 500; // a breather after the camp
  }
  const out = { start, things, gems }; made.set(stage, out); return out;
}
export class Dash {
  constructor(saved) {
    this.s = saved; this.dash = true; this.stage = saved.cleared; this.map = track(this.stage); this.lock = this.map.start + STAGE;
    if (saved.camp < this.map.start) saved.camp = this.map.start;
    this.time = 0; this.told = ''; this.pops = []; this.face = 1; this.spawn();
  }
  spawn() { // back to the last camp, with every boulder back in its place
    this.x = (this.s.camp - this.map.start) * LEG; this.y = this.vy = 0; this.on = true; this.hearts = HEARTS; this.safe = 0; this.rest = 1; this.want = 0; this.slow = 0; this.duck = false; this.rolled = new Map();
  }
  ready() { this.rest = Math.max(this.rest, 1); this.safe = Math.max(this.safe, 1.8); } // coming back from spelling
  get floor() { return Math.min(this.lock, this.map.start + Math.floor(this.x / LEG)); }
  get speed() { return pace(this.stage, this.x) * (this.slow > 0 ? .55 : 1); }
  at(o) { return o.x - (this.rolled.get(o) || 0); } // where it is now
  step(dt, input) { // input: press (jump just pressed), hold (still held) and duck
    const out = [], s = this.s; this.time += dt; this.safe -= dt; this.slow -= dt;
    if (this.floor === this.lock) { out.push('boss'); return out; }
    if (s.energy <= 0) { if (this.told !== 'empty') { this.told = 'empty'; out.push('empty'); } return out; }
    this.told = '';
    if (this.rest > 0) { this.rest -= dt; return out; }
    s.energy = Math.max(0, s.energy - COST * dt); this.x += this.speed * dt;
    this.want = input.press ? .14 : Math.max(0, this.want - dt); // a jump pressed a moment early still counts
    if (this.on && this.want > 0) { this.on = false; this.vy = JUMP; this.want = 0; out.push('jump'); }
    this.duck = !!input.duck && this.on;
    if (!this.on) {
      if (!input.hold && this.vy > 380) this.vy = 380; // a tap is a hop, a hold is a leap
      this.vy -= PULL * (input.duck ? 2.4 : 1) * dt; this.y += this.vy * dt; // ducking in the air brings her down fast
      if (this.y <= 0) { this.y = this.vy = 0; this.on = true; out.push('land'); }
    }
    const tall = this.duck ? LOW : TALL;
    for (const o of this.map.things) {
      if (o.type === 'ball' && o.x - this.x < NOTICE && this.at(o) > this.x - 600) this.rolled.set(o, (this.rolled.get(o) || 0) + ROLL * dt);
      if (this.safe > 0 || Math.abs(this.at(o) - this.x) > o.w / 2 + HALF - 6 || this.y > o.up + o.h - 6 || this.y + tall < o.up + 4) continue;
      this.hearts--; this.safe = 1.5; this.slow = .5; out.push('bump');
      if (this.hearts <= 0) { this.spawn(); this.safe = 1.5; out.push('again'); return out; }
    }
    for (const g of this.map.gems) if (Math.abs(g.x - this.x) < 34 && g.y > this.y - 14 && g.y < this.y + tall + 22 && !s.got.includes(g.id)) { s.got.push(g.id); s.gems++; this.pops.push({ x: g.x, y: g.y }); out.push('gem'); }
    const f = this.floor; if (f > s.best) s.best = f;
    const camp = this.map.start + Math.floor((f - this.map.start) / CAMP) * CAMP;
    if (camp > s.camp) { s.camp = camp; addEnergy(s, CAMP_BONUS); this.hearts = HEARTS; out.push('camp'); }
    if (f === this.lock) out.push('boss');
    return out;
  }
}
