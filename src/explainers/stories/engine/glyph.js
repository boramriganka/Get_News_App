/* eslint-disable */
// From the Dear Memory focus timers, unchanged: src/components/journey/language/glyph.js
// A writing system that nobody speaks. Every session is one sentence of it, and a sentence is one
// ring of ink: no beginning, no end, all of it said at once.
//
// What a sentence looks like follows from the session and from nothing else: when it began, how
// long it is, and what kind of thing it was spent on. The same session is the same drawing for
// ever, on any screen and in any size, so none of them is ever stored.
//
// The grammar:
//   the ring     strands of ink, sometimes together and sometimes apart, a little out of true
//   the words    thickenings of it; how many depends on how long the session is
//   plumes       ink that was carried away from a word before it settled
//   branches     finer and finer lines that divide
//   marks        short strokes and small rings beside the great one; how many depends on the day
//
// It is made of a few hundred thousand soft touches of ink. Each has a moment, 0 to 1, at which
// it appears: the ring grows out of several places at once, in both directions, and the last of
// its gaps closes at the very end. Written nowhere is what is drawn at 40 per cent; it is simply
// the touches whose moment has come.

import { hash } from './mark';

export const REACH = 1.72; // how far from the middle any of it goes; the ring itself is 1

const TAU = Math.PI * 2;
export const dice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v); const lerp = (a, b, t) => a + (b - a) * t; const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const gaussian = (roll) => Math.sqrt(-2 * Math.log(1 - roll() * 0.99999)) * Math.cos(TAU * roll());

// How each kind of work writes: heavy words, plumes, branches, long strokes, marks.
const HANDS = {
  'deep-work': [1.25, 1.0, 0.8, 0.8, 0.8], learning: [0.85, 0.8, 1.7, 0.9, 1.2], exercise: [0.95, 1.2, 0.5, 1.8, 0.7], meetings: [0.9, 0.8, 0.9, 0.9, 1.9], rest: [0.7, 1.7, 0.6, 1.0, 0.6],
  social: [0.95, 1.2, 1.0, 1.0, 1.5], admin: [0.9, 0.7, 0.9, 1.1, 1.7], chores: [1.05, 0.8, 0.8, 1.3, 1.0], leisure: [0.8, 1.5, 1.2, 1.1, 1.0], unplanned: [1.1, 1.4, 1.3, 0.7, 0.9],
};

// `start` in milliseconds, `minutes`, `kind` the category of what it was for.
export const seedOf = ({ start = 0, minutes = 25, kind = 'deep-work' }) => hash(`${Math.round(start / 1000)}|${Math.round(minutes)}|${kind}`);

// What there is to be said, before a single touch of ink: enough to tell two sentences apart.
export function sentence(session) {
  const { start = 0, minutes = 25, kind = 'deep-work' } = session; const roll = dice(seedOf(session)); const day = new Date(start || 0).getDate(); const hand = HANDS[kind] || HANDS['deep-work']; const about = (a) => (roll() - 0.5) * 2 * a;
  const words = []; const many = clamp(2 + Math.floor(roll() * 2.4) + Math.round(Math.log2(Math.max(1, minutes / 14))), 2, 8); const turn = roll() * TAU; const wind = roll() < 0.5 ? -1 : 1;
  // They keep clear of each other, but not evenly.
  for (let i = 0; i < many; i += 1) words.push({ at: turn + ((i + about(0.30)) / many) * TAU, size: hand[0] * (i === 0 ? 1 : 0.34 + 0.62 * roll() ** 1.4), side: about(1) });
  words.forEach((w) => { const parts = 2 + Math.floor(roll() * 3); w.wide = 0.10 + 0.14 * roll(); w.lobes = Array.from({ length: parts }, (_, i) => ({ at: w.at + (i ? gaussian(roll) * w.wide * 0.95 : 0), much: i ? 0.25 + 0.75 * roll() : 1, wide: w.wide * (i ? 0.16 + 0.34 * roll() : 0.42 + 0.3 * roll()), lean: 0.45 + 1.4 * roll(), side: clamp(w.side + about(0.9), -1.2, 1.2) })); });
  const wave = [2, 3, 5, 8].map((n, i) => ({ n, much: [0.030, 0.020, 0.010, 0.005][i] * (0.4 + roll()), from: roll() * TAU }));
  // Where it begins to be written, and where those beginnings will meet.
  const starts = 4 + Math.floor(roll() * 3); const from = roll() * TAU; const anchors = Array.from({ length: starts }, (_, i) => ({ at: from + ((i + about(0.24)) / starts) * TAU, begins: 0.05 + 0.17 * roll(), ends: 0.86 + 0.115 * roll() })); anchors[Math.floor(roll() * starts)].ends = 0.982;
  return { seed: seedOf(session), minutes, kind, day, hand, words, wave, anchors, turn, wind, marks: Math.round((1 + (day % 7) * 0.7) * hand[4]) };
}

// When the ring is there at an angle, 0 to 1, by how far that is from where the writing began.
const arrival = (s, a) => {
  let best = 2; const { anchors } = s; const n = anchors.length;
  for (let i = 0; i < n; i += 1) { const A = anchors[i]; const L = anchors[(i + n - 1) % n]; const R = anchors[(i + 1) % n]; let d = ((a - A.at) % TAU + TAU) % TAU; const back = d > Math.PI; if (back) d = TAU - d; const reach = Math.max(0.05, (back ? ((A.at - L.at) % TAU + TAU) % TAU : ((R.at - A.at) % TAU + TAU) % TAU) * 0.5); if (d <= reach * 1.0001) best = Math.min(best, A.begins + (A.ends - A.begins) * (d / reach) ** 1.55); }
  return Math.min(best, 0.985);
};

// ── the water it is written in ───────────────────────────────────────────────
// A slow turning flow, the curl of a landscape of soft hills, worked out once on a grid.
const GRID = 384;
function* water(seed) {
  const roll = dice(seed ^ 0x51ed); const psi = new Float32Array(GRID * GRID); const bed = Array.from({ length: 3 }, () => { const n = 64; const g = new Float32Array(n * n); for (let i = 0; i < n * n; i += 1) g[i] = roll() * 2 - 1; return g; });
  // Each is laid at an angle of its own and rounded off, or the squares they are made of would show.
  const soft = (t, o) => { const u = 1 - t; const q = t * t; const c = q * t; o[0] = (u * u * u) / 6; o[1] = (3 * c - 6 * q + 4) / 6; o[2] = (-3 * c + 3 * q + 3 * t + 1) / 6; o[3] = c / 6; }; const [A, B] = [[0, 0, 0, 0], [0, 0, 0, 0]];
  const hill = (g, x0, y0, size, c, n, shift) => { const x = (x0 * c - y0 * n) * size + shift; const y = (x0 * n + y0 * c) * size + shift * 0.7; const xi = Math.floor(x); const yi = Math.floor(y); soft(x - xi, A); soft(y - yi, B); let sum = 0; for (let j = 0; j < 4; j += 1) { const row = ((yi + j) & 63) * 64; sum += B[j] * (A[0] * g[row + (xi & 63)] + A[1] * g[row + ((xi + 1) & 63)] + A[2] * g[row + ((xi + 2) & 63)] + A[3] * g[row + ((xi + 3) & 63)]); } return sum; };
  const ways = [0.61, 1.94, 4.02].map((a) => [Math.cos(a + seed % 7), Math.sin(a + seed % 7)]);
  for (let j = 0; j < GRID; j += 1) { for (let i = 0; i < GRID; i += 1) { const x = (i / GRID) * 2 * REACH; const y = (j / GRID) * 2 * REACH; psi[j * GRID + i] = hill(bed[0], x, y, 2.7, ...ways[0], 5) * 0.86 + hill(bed[1], x, y, 6.4, ...ways[1], 11) * 0.30 + hill(bed[2], x, y, 15.1, ...ways[2], 23) * 0.085; } if (j % 16 === 15) yield; }
  const cell = (2 * REACH) / GRID; const out = [0, 0];
  return (x, y) => { // which way it flows at a place, and how fast
    const u = clamp((x + REACH) / cell, 1, GRID - 3); const v = clamp((y + REACH) / cell, 1, GRID - 3); const i = Math.floor(u); const j = Math.floor(v); const f = u - i; const g = v - j; const at = j * GRID + i; const p = (o) => psi[at + o] * (1 - f) * (1 - g) + psi[at + o + 1] * f * (1 - g) + psi[at + o + GRID] * (1 - f) * g + psi[at + o + GRID + 1] * f * g;
    out[0] = (p(GRID) - p(-GRID)) / (2 * cell); out[1] = -(p(1) - p(-1)) / (2 * cell); return out;
  };
}

// ── the touches of ink ───────────────────────────────────────────────────────
// Written into one list, five numbers each: where (x, y), how large, how much, and when.
export const EACH = 5;
class Ink {
  constructor(room) { this.all = new Float32Array(room * EACH); this.n = 0; }

  put(x, y, r, w, t) {
    if (x < -REACH || x > REACH || y < -REACH || y > REACH || w <= 0) return; if ((this.n + 1) * EACH > this.all.length) { const more = new Float32Array(this.all.length * 1.6); more.set(this.all); this.all = more; }
    const o = this.n * EACH; this.all[o] = x; this.all[o + 1] = y; this.all[o + 2] = r; this.all[o + 3] = w; this.all[o + 4] = clamp(t, 0.004, 0.997); this.n += 1;
  }

  // In the order in which they appear, so that how far it has got is one number.
  sorted() {
    const { all, n } = this; const BINS = 4096; const count = new Uint32Array(BINS + 1); const bin = (i) => Math.min(BINS - 1, Math.floor(all[i * EACH + 4] * BINS)); for (let i = 0; i < n; i += 1) count[bin(i) + 1] += 1; for (let i = 0; i < BINS; i += 1) count[i + 1] += count[i];
    const at = count.slice(); const out = new Float32Array(n * EACH); for (let i = 0; i < n; i += 1) { const b = bin(i); const o = at[b] * EACH; at[b] += 1; for (let k = 0; k < EACH; k += 1) out[o + k] = all[i * EACH + k]; } return { touches: out, count: n, upTo: count };
  }
}
// How many of them there are by a moment. A little early inside of one four-thousandth, which nobody can see.
export const upTo = (glyph, p) => (p >= 1 ? glyph.count : glyph.upTo[Math.min(4096, Math.max(0, Math.floor(p * 4096)))]);

// The whole of it, a little at a time: whoever calls says when to go on. `fine`: how many of the
// touches there are, 1 for a screen, less for something small.
export function* write(session, fine = 1) {
  const s = sentence(session); const roll = dice(s.seed ^ 0x9e37); const flow = yield* water(s.seed); const ink = new Ink(Math.round(420000 * fine)); const gauss = () => gaussian(roll); const { words, wave, hand, wind } = s; const thin = Math.sqrt(fine);
  const bend = (a) => 1 + wave.reduce((sum, w) => sum + w.much * Math.cos(w.n * a + w.from), 0);
  // How heavy it is at an angle, and to which side: steep on one flank of a lobe, and slow on the other.
  const lobes = words.flatMap((w) => w.lobes.map((l) => ({ ...l, size: w.size * l.much }))); const load = { m: 0, side: 0 };
  const heavy = (a) => { load.m = 0; load.side = 0; for (let i = 0; i < lobes.length; i += 1) { const l = lobes[i]; let d = ((a - l.at + Math.PI) % TAU + TAU) % TAU - Math.PI; d /= l.wide * (d > 0 ? l.lean : 1 / l.lean); if (d < 3.4 && d > -3.4) { const e = l.size * Math.exp(-d * d); load.m += e; load.side += e * l.side; } } if (load.m > 0) load.side /= load.m; load.side *= Math.min(1, load.m * 2); load.m = 1.25 * (1 - Math.exp(-load.m / 1.25)); return load.m; }; const weight = heavy;
  // Soft noise along a circle, that meets itself.
  const ripple = (seed0, n) => { const g = dice(seed0); const v = Array.from({ length: n }, () => g() * 2 - 1); return (a) => { const u = ((((a / TAU) % 1) + 1) % 1) * n; const i = Math.floor(u); const f = u - i; const e = f * f * (3 - 2 * f); return v[i % n] + (v[(i + 1) % n] - v[i % n]) * e; }; };
  const slow = ripple(s.seed ^ 11, 13); const quick = ripple(s.seed ^ 12, 61); const ragged = ripple(s.seed ^ 13, 173); const body = (a) => { const m = weight(a); return Math.max(0.0030, 0.0135 + 0.012 * slow(a) + 0.004 * quick(a) + 0.078 * m ** 1.1 * (1 + 0.42 * quick(a * 1.7) + 0.30 * ragged(a))); };

  // A few drops first, where it is going to begin.
  s.anchors.forEach((A) => { for (let i = 0; i < 26 * thin + 5; i += 1) { const a = A.at + gauss() * 0.16; const r = bend(a) + gauss() * 0.032; const big = 0.0014 + 0.0085 * roll() ** 6; const t = A.begins * roll() ** 0.8; const drops = Math.ceil(5 * thin); for (let k = 0; k < drops; k += 1) ink.put(Math.cos(a) * r + gauss() * big * 0.45, Math.sin(a) * r + gauss() * big * 0.45, big * 1.25, 0.62 / thin, t + 0.03 * roll()); } });
  yield;

  // The ring: strands, each with a place of its own in it, that come and go.
  const strands = Math.round(118 * thin); const step = 0.0052 / thin;
  for (let k = 0; k < strands; k += 1) {
    const o = clamp(gauss() * 0.62, -1.7, 1.7); const mine = ripple(s.seed + 101 * k, 9 + Math.floor(roll() * 14)); const there = ripple(s.seed + 211 * k, 17 + Math.floor(roll() * 26)); const late = 0.20 * roll() ** 2 + 0.05 * Math.abs(o); const fibre = 0.0020 + 0.0030 * roll(); const bias = 0.28 - 0.9 * Math.abs(o) + 0.25 * roll(); const jitter = 0.0011;
    for (let a = roll() * step; a < TAU; a += step) {
      const wd = weight(a); const side = load.side * 0.55; const gap = there(a) + bias + wd * 0.95; if (gap < 0) continue; const w = body(a);
      const r = bend(a) + (o * 0.60 + 0.62 * mine(a) + side) * w + gauss() * jitter; const t = arrival(s, a); if (t > 1) continue; const b = a + (roll() - 0.5) * step; ink.put(Math.cos(b) * r, Math.sin(b) * r, fibre * (1 + 0.5 * wd), 0.30 * Math.min(1, gap * 3) / thin, lerp(t, 0.985, late * (1 - smooth(0.80, 0.97, t)))); // eslint-disable-line no-continue
    }
    if (k % 6 === 5) yield;
  }

  // The words: where the ink ran together, and what it threw out when it did.
  for (let i = 0; i < words.length; i += 1) {
    const w = words[i]; const t0 = arrival(s, w.at);
    w.lobes.forEach((l) => { const n = Math.round(5200 * w.size * l.much * fine); for (let k = 0; k < n; k += 1) { const q = roll() ** 0.72; const e = gauss(); const a = l.at + e * l.wide * 0.66 * (e > 0 ? l.lean : 1 / l.lean); weight(a); const thick = body(a) * 0.72; const r = bend(a) + (gauss() * 0.52 + load.side * 0.55) * thick; const [fx, fy] = flow(Math.cos(a) * r, Math.sin(a) * r); const push = Math.abs(gauss()) * 0.008; ink.put(Math.cos(a) * r + fx * push, Math.sin(a) * r + fy * push, 0.0030 + 0.0050 * roll(), 0.15 / thin, lerp(t0 + 0.02, 0.92, q * 0.55 + 0.12 * Math.abs(e))); } });
    // tongues: ink that ran on when the rest of the word had stopped
    const tongues = Math.round((3 + 6 * w.size) * (0.7 + 0.6 * roll())); for (let k = 0; k < tongues; k += 1) {
      const l = w.lobes[Math.floor(roll() * w.lobes.length)]; const a0 = l.at + gauss() * l.wide * 0.9; const out = roll() < 0.5 + 0.3 * l.side ? 1 : -1; const long = 0.05 + 0.26 * w.size * roll() ** 1.8; const root = 0.006 + 0.020 * w.size * roll(); const hairs = Math.round((16 + 1500 * root) * thin); const n = Math.round((long / 0.0038) * thin); const t = Math.max(0.12, arrival(s, a0)); const till = Math.min(0.95, t + 0.06 + 0.16 * roll()); const lean = wind * (0.2 + 1.5 * roll()); const curl = gauss() * 2.2; const swirl = 0.25 + 0.5 * roll();
      for (let h = 0; h < hairs; h += 1) { const o = gauss() * 0.5; const stop = 0.45 + 0.55 * roll() ** 0.6; let d = a0 + (out > 0 ? 0 : Math.PI) + lean * out; const r = bend(a0) + out * body(a0) * 0.30; let x = Math.cos(a0) * r - Math.sin(a0) * o * root * 1.6; let y = Math.sin(a0) * r + Math.cos(a0) * o * root * 1.6; const st = long / n; for (let q = 0; q < n * stop; q += 1) { const f = q / n; const [fx, fy] = flow(x, y); d += (curl * st) / long; x += (Math.cos(d) + fx * swirl * f) * st; y += (Math.sin(d) + fy * swirl * f) * st; const pinch = -o * root * 1.5 * (st / long) * 0.9; x += -Math.sin(d) * pinch * out; y += Math.cos(d) * pinch * out; const back = roll() * st; ink.put(x - Math.cos(d) * back, y - Math.sin(d) * back, 0.0024 + 0.0022 * (1 - f), (0.20 * (1 - f / stop) ** 0.7) / thin, lerp(t, till, f)); } }
    }
    const drops = Math.round((14 + 60 * w.size) * thin); for (let k = 0; k < drops; k += 1) { const a = w.at + gauss() * w.wide * 1.5; const r = bend(a) + (gauss() < 0 ? -1 : 1) * (body(a) * 0.6 + Math.abs(gauss()) * (0.03 + 0.10 * w.size)); const big = 0.0011 + 0.0105 * roll() ** 9; const t = lerp(t0, 0.95, 0.15 + 0.6 * roll()); const touches = Math.ceil((2 + big * 900) * thin); for (let j = 0; j < touches; j += 1) ink.put(Math.cos(a) * r + gauss() * big * 0.42, Math.sin(a) * r + gauss() * big * 0.42, Math.max(0.0018, big * 0.62), 0.55 / thin, t); }
    yield;
  }

  // Plumes: a handful of ink let go at once and carried off by the same water, so that it folds
  // over itself like smoke. Most of them are small.
  const plumes = Math.round((16 + 9 * words.length) * hand[1]);
  for (let k = 0; k < plumes; k += 1) {
    const w = words[k % words.length]; const strong = k < words.length * 2; const a0 = w.at + gauss() * w.wide * (strong ? 0.7 : 2.6); const big = (strong ? w.size : 0.3 + 0.4 * roll()) * (0.45 + 0.75 * roll()); const long = 0.10 + 0.52 * big * roll() ** 0.6; const t0 = Math.max(0.10, arrival(s, a0)); const t1 = Math.min(0.955, t0 + 0.05 + 0.24 * roll()); const out = (roll() < 0.62 ? 1 : -1) * (0.25 + 0.75 * roll()); const along = wind * (0.4 + 0.9 * roll()); const mouth = 0.016 + 0.075 * big * roll();
    const threads = Math.round((14 + 64 * big) * thin); const steps = Math.round((long / 0.0062) * thin); const len = long / steps; const swirl = 0.55 + 0.75 * roll(); const dense = (strong ? 0.115 : 0.080) * (0.7 + 0.5 * roll());
    for (let q = 0; q < threads; q += 1) {
      const a = a0 + (q / threads - 0.5) * mouth * 2 + gauss() * 0.002; const r0 = bend(a) + out * body(a) * 0.5; let x = Math.cos(a) * r0; let y = Math.sin(a) * r0; let dx = Math.cos(a) * out - Math.sin(a) * along; let dy = Math.sin(a) * out + Math.cos(a) * along; const l0 = Math.hypot(dx, dy); dx /= l0; dy /= l0; const quickly = 0.75 + 0.5 * roll(); const own = roll();
      for (let j = 0; j < steps; j += 1) {
        const f = j / steps; const [fx, fy] = flow(x, y); const hold = 1 - smooth(0, 0.55, f) * 0.86; const vx = dx * hold + fx * swirl * (0.25 + f); const vy = dy * hold + fy * swirl * (0.25 + f); const l = Math.hypot(vx, vy) || 1; const even = 0.42 + 1.16 * f; const pace = (len * even * quickly * Math.min(1.35, 0.35 + l)) / l; const back = roll() * pace; x += vx * pace; y += vy * pace;
        // short steps while the thread is thin, and none of them quite in line with its neighbour's, or the threads show as beads
        ink.put(x - vx * back, y - vy * back, 0.0027 / thin + 0.0072 * f * (0.5 + own), dense * even * 1.15 * (1 - f) ** 1.25 * (0.6 + 0.8 * own), lerp(t0, t1, 0.12 * own + 0.88 * f));
      }
    }
    if (k % 2) yield;
  }

  // Branches: a line that divides, and its parts that divide, thinner every time.
  const grow = (x0, y0, dir, long, r, t0, t1, deep) => {
    let [x, y, d] = [x0, y0, dir]; const n = Math.max(6, Math.round((long / 0.0042) * thin)); const st = long / n; const curl = gauss() * 1.6;
    for (let j = 0; j < n; j += 1) {
      const f = j / n; const [fx, fy] = flow(x, y); d += (curl * st) / long + gauss() * 0.035; const pull = Math.atan2(fy, fx); let turn = ((pull - d + Math.PI) % TAU + TAU) % TAU - Math.PI; turn = clamp(turn, -1.2, 1.2); d += turn * 0.020 * (1 + f); x += Math.cos(d) * st; y += Math.sin(d) * st; const rr = r * (1 - 0.72 * f); const t = lerp(t0, t1, f); const back = roll() * st; ink.put(x - Math.cos(d) * back, y - Math.sin(d) * back, Math.max(0.0015, rr), 0.52 / thin, t); if (deep < 2) ink.put(x + gauss() * rr * 0.6, y + gauss() * rr * 0.6, Math.max(0.0013, rr * 0.8), 0.30 / thin, t + 0.01);
      if (deep < 4 && roll() < (deep ? 0.030 : 0.042) / thin && f > 0.06) grow(x, y, d + (roll() < 0.5 ? -1 : 1) * (0.32 + 0.6 * roll()), long * (0.24 + 0.34 * roll()) * (1 - 0.5 * f), rr * 0.66, t, Math.min(0.965, t + (t1 - t0) * 0.6), deep + 1);
    }
  };
  const branches = Math.round((7 + 4 * words.length) * hand[2]);
  for (let k = 0; k < branches; k += 1) { const w = words[k % words.length]; const a = w.at + gauss() * w.wide * (k < words.length * 2 ? 1.0 : 3.2); const out = roll() < 0.6 ? 1 : -1; const r = bend(a) + out * body(a) * 0.7; const t0 = Math.max(0.22, arrival(s, a)); grow(Math.cos(a) * r, Math.sin(a) * r, a + (out > 0 ? 0 : Math.PI) + wind * out * (0.5 + 0.7 * roll()), 0.07 + 0.27 * roll() ** 1.5 * (0.5 + 0.6 * w.size), 0.0030 + 0.0036 * roll(), t0, Math.min(0.965, t0 + 0.10 + 0.22 * roll()), 0); if (k % 3 === 2) yield; }

  // Long strokes that leave the ring at a flat angle and run beside it for a while.
  const strokes = Math.round((3 + 2.2 * words.length) * hand[3]);
  for (let k = 0; k < strokes; k += 1) {
    const a0 = roll() * TAU; const long = 0.35 + 1.15 * roll() ** 1.6; const out = roll() < 0.6 ? 1 : -1; const away = out * (0.022 + 0.085 * roll()); const t0 = Math.max(0.30, arrival(s, a0)); const t1 = Math.min(0.965, t0 + 0.16 + 0.2 * roll()); const hairs = Math.round((4 + 15 * roll()) * thin); const n = Math.round((long / 0.0050) * thin); const lift = 0.7 + 0.9 * roll();
    for (let h = 0; h < hairs; h += 1) { const o = gauss() * 0.0046; const till = 0.55 + 0.45 * roll(); const fib = 0.0016 + 0.0022 * roll(); for (let j = 0; j < n * till; j += 1) { const f = (j + roll()) / n; const a = a0 + wind * f * long; const r = bend(a) + away * f ** lift + o * (0.4 + 2.2 * f) + 0.004 * quick(a * 1.3 + h); ink.put(Math.cos(a) * r, Math.sin(a) * r, fib, (0.34 * Math.max(0, 1 - f / till) ** 0.55) / thin, lerp(t0, t1, f)); } }
    if (k % 3 === 2) yield;
  }

  // And marks beside it, as many as the day has: a small ring, a short arc, three strokes.
  for (let k = 0; k < s.marks; k += 1) {
    const a = s.turn + roll() * TAU; const inside = roll() < 0.42; const d = inside ? 0.855 - 0.05 * roll() : 1.135 + 0.13 * roll(); const t = 0.55 + 0.34 * roll(); const sort = [0, 1, 1, 2, 2][Math.floor(roll() * 5)]; const [cx, cy] = [Math.cos(a) * d, Math.sin(a) * d];
    if (sort === 0) { const r = 0.018 + 0.034 * roll(); const open = roll() * TAU; const turns = Math.round((r * TAU) / 0.0016 * thin); for (let j = 0; j < turns * 2; j += 1) { const q = open + (j / turns) * Math.PI * 1.88 * wind * 0.5 * 2; const rr = r * (1 + 0.10 * Math.sin(q * 2 + open)) + gauss() * 0.0011; ink.put(cx + Math.cos(q) * rr, cy + Math.sin(q) * rr, 0.0023 + 0.0018 * (0.5 + 0.5 * Math.sin(q + open)), 0.36 / thin, t + 0.03 * (j / turns)); } } else if (sort === 1) { const long = 0.09 + 0.30 * roll(); const n = Math.round((long / 0.0024) * 16 * thin); const heavy0 = 0.3 + 0.4 * roll(); for (let j = 0; j < n; j += 1) { const f = roll(); const q = a + (f - 0.5) * long; const swell = f < heavy0 ? smooth(0, heavy0, f) : 1 - smooth(heavy0, 1, f); const rr = d + clamp(gauss(), -1.6, 1.6) * 0.0046 * swell; ink.put(Math.cos(q) * rr, Math.sin(q) * rr, 0.0024 + 0.0014 * swell, (0.13 + 0.10 * swell) / thin, t + 0.05 * f); } } else for (let q = 0; q < 3; q += 1) { const long = 0.035 + 0.06 * roll(); const b = a + (q - 1) * 0.030; const n = Math.round((long / 0.0022) * 7 * thin); for (let j = 0; j < n; j += 1) { const f = roll(); const rr = d + (f - 0.5) * long; const aa = b + wind * f * 0.02; ink.put(Math.cos(aa) * rr + gauss() * 0.0009, Math.sin(aa) * rr + gauss() * 0.0009, 0.0026 * (1 - 0.5 * f), (0.24 * (1 - 0.7 * f)) / thin, t + 0.02 * q + 0.02 * f); } }
  }
  yield; return { ...ink.sorted(), sentence: s };
}

// All of it at once, for whoever has the time.
export const writeNow = (session, fine) => { const it = write(session, fine); let r = it.next(); while (!r.done) r = it.next(); return r.value; };
