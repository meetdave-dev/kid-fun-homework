// Merges two copies of one player's data, so work done on either device is kept. No screen or network code.
import { spent } from './swag.js';
import { FLAMES, SUPER_GEMS, newTower } from './tower.js';
const union = (a = [], b = []) => [...new Set([...a, ...b])].sort((x, y) => x < y ? -1 : x > y ? 1 : 0);
const tries = e => e.right + e.wrong;
const word = (a, b) => !a ? b : !b ? a : tries(b) > tries(a) || (tries(b) === tries(a) && (b.due > a.due || (b.due === a.due && b.box > a.box))) ? b : a;
const by = (a = {}, b = {}, pick) => Object.fromEntries(union(Object.keys(a), Object.keys(b)).map(k => [k, pick(Object.hasOwn(a, k) ? a[k] : undefined, Object.hasOwn(b, k) ? b[k] : undefined)]));
export const SETTINGS = ['name', 'level', 'dragon', 'dname', 'wear'];

function mergeTower(a, b, counts = {}) {
  if (!a || !b) return a || b;
  const newer = (b.at || 0) > (a.at || 0) ? b : a, got = union(a.got, b.got), flames = union(a.flames, b.flames), cleared = Math.max(a.cleared, b.cleared), supers = union(a.supers, b.supers), swag = union(a.swag, b.swag), words = Object.values(counts).reduce((n, x) => n + x, 0);
  // Gems are worked out from what was collected, won and spent, so nothing is counted twice.
  const gems = Math.max(0, got.length + 10 * cleared + SUPER_GEMS * supers.length + words - spent(swag) - flames.reduce((n, f) => n + FLAMES[f][2], 0));
  return { ...newTower(), ...newer, camp: Math.max(a.camp, b.camp), best: Math.max(a.best, b.best), horde: Math.max(a.horde || 0, b.horde || 0), cleared, got, flames, supers, swag, gems };
}
export function mergePlayer(a, b) {
  if (!a || !b) return a || b || null;
  const newer = (b.setAt || 0) > (a.setAt || 0) ? b : a, out = { id: 'me', setAt: newer.setAt || 0 };
  for (const k of SETTINGS) if (newer[k] !== undefined) out[k] = newer[k];
  out.progress = by(a.progress, b.progress, word); out.days = union(a.days, b.days);
  if (a.counts || b.counts) out.counts = by(a.counts, b.counts, (x, y) => Math.max(x || 0, y || 0));
  if (a.marks || b.marks) out.marks = by(a.marks, b.marks, (x, y) => Math.max(x || 0, y || 0));
  const tower = mergeTower(a.tower, b.tower, out.counts); if (tower) out.tower = tower;
  return out;
}
export function merge(a, b) { // each: { player, lists, deleted }
  if (!a || !b) return structuredClone(a || b);
  const deleted = by(a.deleted, b.deleted, (x, y) => Math.max(x || 0, y || 0)), lists = new Map();
  for (const l of [...a.lists, ...b.lists]) { const had = lists.get(l.id); if (!had || (l.at || 0) > (had.at || 0)) lists.set(l.id, l); }
  return structuredClone({ player: mergePlayer(a.player, b.player), lists: [...lists.values()].filter(l => !((deleted[l.id] || 0) >= (l.at || 0) && Object.hasOwn(deleted, l.id))).sort((x, y) => (y.at || 0) - (x.at || 0) || (x.id < y.id ? -1 : 1)), deleted });
}
// Stamps the parts that changed since the last save, so the newest choice wins.
export function stamp(d, seen, now = Date.now()) {
  const p = d.player; if (!p) return;
  const settings = JSON.stringify(SETTINGS.map(k => p[k])), play = p.tower && JSON.stringify([p.tower.energy, p.tower.flame]);
  if (seen.settings !== undefined && seen.settings !== settings) p.setAt = now;
  if (p.tower && seen.play !== play) p.tower.at = now;
  seen.settings = settings; seen.play = play;
}
// Takes a player and lists made on this device before signing in.
export function adopt(data, player, now) {
  const p = structuredClone(player); p.id = 'me'; p.setAt = now; if (p.tower) p.tower.at = now;
  return { player: p, deleted: {}, lists: structuredClone(data.lists.filter(l => l.player === player.id || l.player === 'all')).map(l => ({ ...l, player: 'me', at: l.at || 1 })) };
}
