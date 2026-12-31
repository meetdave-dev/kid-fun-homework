// The dives: every other stage goes down. Same shape as Tower in tower.js, so the game can run either one.
// y is 0 at the top ledge and goes negative on the way to the boss at the bottom.
import { rng, addEnergy, STAGE, CAMP, CAMP_BONUS, FOE_BONUS } from './tower.js';
export const DW = 900, DH = 520, HEARTS = 3, GLIDE = 135, DROP = 340, WING_COST = .8; // energy each second with wings open
export const WINGS = 3, REST = .9, READY = .3; // seconds until wings tire, seconds to rest them fully, and how rested they must be to open again
export const CHASE = 185, LEAD = 460; // the gulper falls faster than open wings but slower than a drop, and starts this far above
const made = new Map();
export function shaft(stage) { // the same dive every time, on every device
  if (made.has(stage)) return made.get(stage);
  const r = rng(stage * 91 + 5), hard = Math.min(4, Math.floor(stage / 2)), hazards = [], gems = [], start = stage * STAGE; let c = DW / 2, last = '';
  for (let n = 0; n < STAGE; n++) for (const off of [190, 430]) {
    if ((n === 0 && off < 200) || (n === CAMP && off < 200) || (n === STAGE - 1 && off > 400)) continue; // room to land and to start
    const y = -(n * DH + off), kinds = n < 1 ? ['spikes'] : ['spikes', 'jaws', 'fire', 'ball', 'bat'].filter(t => t !== last), type = kinds[Math.floor(r() * kinds.length)], h = { id: 1000 * (start + n) + 500 + off, type, y, phase: r() * 6 }; last = type;
    const next = () => Math.max(170, Math.min(DW - 170, c + (r() < .5 ? -1 : 1) * (110 + r() * (110 + hard * 35))));
    if (type === 'fire') { h.side = c > DW / 2 ? -1 : 1; h.reach = DW * .6; h.safe = h.side < 0 ? DW - 170 : 170; } // comes out of the wall she is further from
    else if (type === 'ball') { h.x = DW / 2 + (r() - .5) * 200; h.amp = 90 + hard * 15; h.safe = c > h.x ? DW - 130 : 130; }
    else if (type === 'bat') { h.x = DW / 2; h.amp = 230; h.safe = c > DW / 2 ? DW - 110 : 110; }
    else { h.x = next(); h.gap = type === 'spikes' ? 240 - hard * 14 : 380; h.safe = h.x; }
    c = h.safe; hazards.push(h); if (r() < .4) gems.push({ id: 1000 * (start + n) + off, x: c, y: y - 60 });
  }
  const out = { start, hazards, gems }; made.set(stage, out); return out;
}
export const jawGap = (h, t) => 62 + (h.gap / 2 - 62) * (.5 + .5 * Math.sin(t * 2.1 + h.phase)); // never shuts all the way
export const fireOn = (h, t) => ((t * .42 + h.phase) % 1) < .42;
export const fireSoon = (h, t) => ((t * .42 + h.phase) % 1) > .8;
export const swing = (h, t) => h.x + h.amp * Math.sin(t * (h.type === 'bat' ? 1.3 : 1.1) + h.phase);

export class Dive {
  constructor(saved) {
    this.s = saved; this.dive = true; this.width = DW; this.stage = saved.cleared; this.map = shaft(this.stage); this.lock = this.map.start + STAGE;
    if (saved.camp < this.map.start) saved.camp = this.map.start;
    this.time = 0; this.told = ''; this.begun = false; this.popped = new Set(); this.pops = []; this.cool = this.flame = 0; this.face = 1; this.spawn();
  }
  campY(f) { return -(f - this.map.start) * DH; }
  spawn() { this.x = DW / 2; this.y = this.campY(this.s.camp); this.vx = this.vy = 0; this.on = { f: this.s.camp }; this.hearts = HEARTS; this.safe = 0; this.open = false; this.wings = 1; this.spent = false; this.gulper = null; }
  get floor() { return Math.max(this.map.start, Math.min(this.lock, this.map.start + Math.floor((5 - this.y) / DH))); }
  touches(h) {
    const dy = Math.abs(h.y - (this.y + 30)), t = this.time;
    if (h.type === 'spikes') return dy < 40 && Math.abs(this.x - h.x) > h.gap / 2 - 18;
    if (h.type === 'jaws') return dy < 44 && Math.abs(this.x - h.x) > jawGap(h, t) - 14;
    if (h.type === 'fire') return dy < 38 && fireOn(h, t) && (h.side < 0 ? this.x < h.reach : this.x > DW - h.reach);
    if (h.type === 'bat' && this.popped.has(h.id)) return false;
    return Math.hypot(swing(h, t) - this.x, h.y - (this.y + 30)) < (h.type === 'bat' ? 46 : 66);
  }
  step(dt, input) { // the same controls as the tower: here, holding jump opens the wings
    const out = [], s = this.s; this.time += dt; this.cool -= dt; this.flame -= dt; this.safe -= dt;
    if (!this.begun) { this.begun = true; if (this.on?.f === this.lock) out.push('boss'); }
    const dir = (+input.right || 0) - (+input.left || 0); if (dir) this.face = Math.sign(dir); // a thumbstick can push part way
    this.vx += (dir * 290 - this.vx) * Math.min(1, dt * (this.on ? 14 : 7)); this.x = Math.max(34, Math.min(DW - 34, this.x + this.vx * dt));
    if (s.energy < 1) { if (this.told !== 'empty') { this.told = 'empty'; out.push('empty'); } } else this.told = '';
    if (this.on) {
      if (input.press) { this.vy = 420; this.on = null; out.push('jump'); }
      else if (this.on.f !== this.lock && Math.abs(this.x - DW / 2) > 162) this.on = null;
    }
    if (!this.on) {
      if (!input.hold && this.wings >= READY) this.spent = false;
      const open = !!input.hold && !this.spent && this.vy < 60 && s.energy > 0; if (open && !this.open) out.push('flap'); this.open = open;
      if (open) { s.energy = Math.max(0, s.energy - WING_COST * dt); this.wings = Math.max(0, this.wings - dt / WINGS); if (!this.wings) { this.spent = true; out.push('tired'); } }
      else this.wings = Math.min(1, this.wings + dt / REST);
      const top = open ? -GLIDE : -DROP; this.vy = this.vy < top ? Math.min(top, this.vy + 1500 * dt) : Math.max(top, this.vy - (open ? 500 : 900) * dt);
      const before = this.y; this.y += this.vy * dt;
      if (this.vy <= 0) for (let f = this.map.start; f <= this.lock; f += CAMP) { const y = this.campY(f); if (before >= y && this.y <= y && (f === this.lock || Math.abs(this.x - DW / 2) < 162)) { this.y = y; this.vy = 0; this.on = { f }; this.open = false; this.wings = 1; this.spent = false; this.gulper = null; out.push('land'); } }
      if (this.y > 260) { this.y = 260; this.vy = Math.min(0, this.vy); }
    }
    if (!this.on) { // the gulper: chases from above, and rests while she is on a ledge
      const g = this.gulper ||= { x: this.x, y: this.y + LEAD, near: false };
      g.y = Math.min(g.y - CHASE * dt, this.y + LEAD); g.x += Math.max(-150 * dt, Math.min(150 * dt, this.x - g.x));
      const gap = g.y - this.y; if (gap < 300 && !g.near) { g.near = true; out.push('growl'); } if (gap > 380) g.near = false;
      if (gap < 95 && Math.abs(g.x - this.x) < 95 && this.safe <= 0) { this.hearts--; this.safe = 1.3; this.vy = -DROP; g.y = this.y + LEAD; out.push('bump', 'gulped'); if (this.hearts <= 0) { this.spawn(); this.safe = 1; out.push('again'); return out; } }
      else if (gap < 60) g.y = this.y + 60;
    }
    const f = this.floor; if (f > s.best) s.best = f;
    const camp = this.map.start + Math.floor((f - this.map.start) / CAMP) * CAMP;
    if (camp > s.camp && (camp < this.lock || this.on)) { s.camp = camp; addEnergy(s, CAMP_BONUS); this.hearts = HEARTS; out.push('camp'); }
    if (this.on?.f === this.lock && out.includes('land')) out.push('boss');
    if (input.fire && this.cool <= 0) { this.cool = .4; this.flame = .28; out.push('fire'); }
    for (const h of this.map.hazards) {
      if (Math.abs(h.y - this.y) > 200) continue;
      if (h.type === 'bat' && this.flame > 0 && !this.popped.has(h.id)) { const dx = swing(h, this.time) - this.x; if (dx * this.face > -20 && dx * this.face < 190 && Math.abs(h.y - this.y - 30) < 110) { this.popped.add(h.id); this.pops.push({ x: this.x + dx, y: h.y }); addEnergy(s, FOE_BONUS); out.push('pop'); continue; } }
      if (this.safe <= 0 && this.touches(h)) {
        this.hearts--; this.safe = 1.3; this.vy = 170; this.vx = 0; this.on = null; out.push('bump');
        if (this.hearts <= 0) { this.spawn(); this.safe = 1; out.push('again'); break; }
      }
    }
    for (const g of this.map.gems) if (!s.got.includes(g.id) && Math.hypot(g.x - this.x, g.y - this.y - 30) < 50) { s.got.push(g.id); s.gems++; out.push('gem'); }
    return out;
  }
}
