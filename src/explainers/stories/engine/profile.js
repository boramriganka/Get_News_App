/* eslint-disable */
// From the Dear Memory focus timers, unchanged: src/components/journey/dreamstate/profile.js
// The top, as whoever turned it would draw it: its outline, from the axis outwards, in centimetres.
// A hard little ball it stands on, a slender foot, a flywheel in two halves with a band of brass
// between them, a collar, a thin stem and a knurled end to hold it by. Its weight, where that is,
// and how it resists being turned all follow from this and from nothing else.

export const BALL = 0.15; // radius of the ball
export const OUTLINE = [
  [0, 0.12], [0.115, 0.17], [0.135, 0.30], [0.185, 0.78], [0.25, 1.18], [0.36, 1.46], [0.56, 1.63],
  [1.30, 1.79], [1.49, 1.845], [1.55, 1.905], [1.55, 2.13], [1.51, 2.17], [1.34, 2.175], [1.34, 2.285], [1.45, 2.29], [1.49, 2.33], [1.49, 2.47], [1.445, 2.52],
  [0.74, 2.66], [0.70, 2.69], [0.42, 2.70], [0.385, 2.735], [0.385, 2.87], [0.345, 2.91], [0.235, 2.93], [0.17, 3.02], [0.135, 3.35], [0.125, 4.30], [0.15, 4.42], [0.225, 4.46], [0.245, 4.49], [0.245, 4.90], [0.215, 4.95], [0.13, 5.00], [0, 5.02],
];
export const TALL = 5.02;
// Rings of it that can touch the table: how wide, and how far up.
export const RIMS = [[1.55, 1.905], [1.55, 2.13], [1.49, 2.47], [0.245, 4.49], [0.245, 4.90]];

// Steel, 7.8 grams to the cubic centimetre, in thin slices. { m, l, I3, I1 }: grams, how far up the
// middle of it is, and the two moments, about the axis and across it (through the middle).
export const body = (() => {
  const wide = (y) => { let r = 0; for (let i = 0; i + 1 < OUTLINE.length; i += 1) { const [a, b] = [OUTLINE[i], OUTLINE[i + 1]]; const [lo, hi] = a[1] < b[1] ? [a, b] : [b, a]; if (y >= lo[1] && y <= hi[1] && hi[1] > lo[1]) r = Math.max(r, lo[0] + ((hi[0] - lo[0]) * (y - lo[1])) / (hi[1] - lo[1])); } return r; };
  const n = 4000; const h = TALL / n; let m = 0; let up = 0; let I3 = 0; let I0 = 0; for (let i = 0; i < n; i += 1) { const y = (i + 0.5) * h; const r = wide(y); const dm = 7.8 * Math.PI * r * r * h; m += dm; up += dm * y; I3 += 0.5 * dm * r * r; I0 += dm * (0.25 * r * r + y * y); }
  const l = up / m; return { m, l, I3, I1: I0 - m * l * l };
})();

// How far from the outline each place is, for the picture of it (see room.js): inside less than 0.
export const FIELD = { w: 224, h: 640, wide: 1.9, low: -0.25, high: 5.35 };
export function field() {
  const { w, h, wide, low, high } = FIELD; const out = new Float32Array(w * h); const pts = [...OUTLINE, [0, TALL]]; const n = OUTLINE.length;
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) {
    const x = ((i + 0.5) / w) * wide; const y = low + ((j + 0.5) / h) * (high - low); let best = 1e9; let inside = false;
    for (let k = 0; k + 1 < n; k += 1) { const [ax, ay] = pts[k]; const [bx, by] = pts[k + 1]; const [dx, dy] = [bx - ax, by - ay]; const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); const d = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (d < best) best = d; if ((ay > y) !== (by > y) && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) inside = !inside; }
    const ball = Math.hypot(x, y - BALL) - BALL; out[j * w + i] = Math.min(ball, (inside ? -best : best) - 0.006); // nothing that has been turned has an edge without a radius
  }
  return out;
}
