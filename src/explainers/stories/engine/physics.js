/* eslint-disable */
// From the Dear Memory focus timers, unchanged: src/components/journey/dreamstate/physics.js
import { BALL, body, RIMS } from './profile';

// How the top moves. Two things, that go over into one another:
//
//   while it spins   what a heavy top does: it leans by what its spin still holds up, goes round
//                    slowly (precession) the faster the slower it spins, and nods while it does
//                    (nutation). The spin is given by how far the session is, so an hour wears it
//                    down exactly as five minutes do; everything else follows from the spin.
//   when it falls    a rigid body with weight and friction, worked out in steps of a ten thousandth
//                    of a second: it goes over, its rim meets the table, it rolls round its own
//                    foot, rattles, and lies still. That is worked out once, and kept.
//
// Centimetres, grams, seconds. A pose is { x, z: where its foot is, y: how high, q: how it is turned }.
const G = 981; const { m, l, I1, I3 } = body; const I0 = I1 + m * l * l; // across it, about the foot
export const CRITICAL = (2 * Math.sqrt(m * G * l * I0)) / I3; // slower than this, no top stays upright by itself
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)); const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }; const lerp = (a, b, k) => a + (b - a) * k;

// ── turning ─────────────────────────────────────────────────────────────────
const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const about = (x, y, z, angle) => { const s = Math.sin(angle / 2); return [x * s, y * s, z * s, Math.cos(angle / 2)]; };
export const turn = (q, v) => { const [x, y, z, w] = q; const tx = 2 * (y * v[2] - z * v[1]); const ty = 2 * (z * v[0] - x * v[2]); const tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
// Leaning by `tilt` towards `way`, and turned about itself by `spin`.
export const poseOf = (tilt, way, spin) => mul(mul(about(0, 1, 0, way), about(0, 0, 1, -tilt)), about(0, 1, 0, spin));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const slerp = (a, b, k) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = d < 0 ? -1 : 1; d = Math.abs(d); const o = d > 0.9999 ? 0 : Math.acos(d); const [u, v] = o ? [Math.sin((1 - k) * o) / Math.sin(o), Math.sin(k * o) / Math.sin(o)] : [1 - k, k]; const r = a.map((x, i) => x * u + b[i] * v * s); const n = Math.hypot(...r); return r.map((x) => x / n); };

// ── falling ─────────────────────────────────────────────────────────────────
const RATE = 240; // pictures of it kept in a second
// From leaning by `tilt` with this much spin, until it lies still.
/* eslint-disable no-loop-func */
export function fall({ tilt, spin, seconds = 9, slip = 0.16, roll = 0.0035, wear = 0 }) {
  const h = 1e-4; const stiff = (m * G) / 0.0012; const damp = 2 * 0.32 * Math.sqrt(stiff * m); let q = poseOf(tilt, 0, 0); let axis = turn(q, [0, 1, 0]);
  const c = [axis[0] * (l - BALL), BALL + axis[1] * (l - BALL), axis[2] * (l - BALL)]; const v = [0, 0, 0]; const round = (m * G * l) / (I3 * spin); // the pace it goes round at with this spin
  let w = [axis[0] * spin, axis[1] * spin + round, axis[2] * spin]; const ball = [0, BALL - l, 0]; v[0] = w[1] * (c[2]) - w[2] * (c[1] - BALL); v[2] = w[0] * (c[1] - BALL) - w[1] * c[0]; v[1] = 0; const out = []; const every = Math.round(1 / RATE / h); let quiet = 0; let met = 0;
  const steps = Math.round(seconds / h);
  for (let i = 0; i <= steps; i += 1) {
    if (i % every === 0) { const foot = turn(q, [0, -l, 0]); out.push({ x: c[0] + foot[0], y: c[1] + foot[1], z: c[2] + foot[2], q: [...q], w: Math.hypot(...w), hit: 0 }); }
    axis = turn(q, [0, 1, 0]); const F = [0, -m * G, 0]; const T = [0, 0, 0]; let press = 0;
    const touch = (p, r) => {
      const [rx, ry, rz] = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; const deep = -p[1]; if (deep <= 0) return; const u = [v[0] + w[1] * rz - w[2] * ry, v[1] + w[2] * rx - w[0] * rz, v[2] + w[0] * ry - w[1] * rx]; const N = Math.max(0, stiff * deep - damp * u[1]); if (!N) return; press += N;
      const s = Math.hypot(u[0], u[2]); const k = (-slip * N) / Math.max(s, 1.2); const f = [u[0] * k, N, u[2] * k]; F[0] += f[0]; F[1] += f[1]; F[2] += f[2]; const t = cross([rx, ry, rz], f); T[0] += t[0]; T[1] += t[1]; T[2] += t[2]; if (r > 0.2 && !met) { met = i * h; out.met = met; } if (r > 0.2 && N > m * G * 2.5) { const last = out[out.length - 1]; last.hit = Math.max(last.hit, N / (m * G)); }
    };
    const b = turn(q, ball); touch([c[0] + b[0], c[1] + b[1] - BALL, c[2] + b[2]], 0);
    const down = [axis[1] * axis[0], axis[1] * axis[1] - 1, axis[1] * axis[2]]; const dn = Math.hypot(...down); if (dn > 1e-6) RIMS.forEach(([r, y]) => { const k = r / dn; const up = y - l; touch([c[0] + axis[0] * up + down[0] * k, c[1] + axis[1] * up + down[1] * k, c[2] + axis[2] * up + down[2] * k], r); });
    // what rolling costs, and turning on the spot
    const pace = Math.hypot(...w); if (pace > 1e-9) { const k = (-roll * 10 * press) / Math.max(pace, 0.6); T[0] += w[0] * k; T[1] += w[1] * k; T[2] += w[2] * k; }
    // in the frame of the axis: I1 across it, I3 along it
    const a = axis; const along = w[0] * a[0] + w[1] * a[1] + w[2] * a[2]; const L = [0, 1, 2].map((j) => I1 * (w[j] - along * a[j]) + I3 * along * a[j]); const gyro = cross(w, L); const M = [T[0] - gyro[0], T[1] - gyro[1], T[2] - gyro[2]]; const Ma = M[0] * a[0] + M[1] * a[1] + M[2] * a[2]; const air = along > 40 && !met ? wear : 0; // what the air takes
    w = [0, 1, 2].map((j) => w[j] + h * ((M[j] - Ma * a[j]) / I1 + (Ma / I3 - air) * a[j])); [0, 1, 2].forEach((j) => { v[j] += (h * F[j]) / m; c[j] += h * v[j]; });
    const dq = mul([w[0], w[1], w[2], 0], q); q = q.map((x, j) => x + 0.5 * h * dq[j]); const n = Math.hypot(...q); q = q.map((x) => x / n);
    if (pace < 0.25 && Math.hypot(...v) < 0.25) { quiet += 1; if (quiet > 1500) break; } else quiet = 0;
  }
  return out;
}
/* eslint-enable no-loop-func */

// ── a session of it ─────────────────────────────────────────────────────────
// Everything is seen five times slower than it is, as in a dream. The last of it is measured
// backwards from the end, so that the rim meets the table at the very moment the time is up,
// whatever the time was.
const SLOW = 0.2; const END = { tilt: 0.075, spin: 0.95 * CRITICAL, wear: 170, slip: 0.34, roll: 0.0018 }; const REST = 1.66; // which way it lies in the end, seen from above
export const spinAt = (p) => CRITICAL * (0.95 + 1.2 * (1 - p) ** 0.75 * (1 - 0.35 * smooth(0.25, 0.75, p)) + 0.02 * (1 - smooth(0.9, 1, p)));
export const tiltAt = (p) => 0.010 + 0.006 * smooth(0.3, 0.7, p) + 0.034 * smooth(0.68, 0.9, p) + 0.025 * smooth(0.88, 1, p) ** 1.4;
// How fast it goes round and nods with that spin: the slower of the two ways a leaning top can.
export const roundAt = (spin, tilt) => { const L = I3 * spin; const k = I0 * Math.cos(tilt); return (L - Math.sqrt(Math.max(0, L * L - 4 * k * m * G * l))) / (2 * k); };
export const nodAt = (spin) => (I3 * spin) / I0;
// Of what moves fast one sees less than of what moves slowly, so it is shown the slower.
const paceOf = (w) => SLOW + 0.42 * Math.exp(-w / 22);
let kept = null; export const ending = () => { if (!kept) kept = fall(END); return kept; };

export default class Top {
  constructor() {
    this.film = ending(); this.met = this.film.met; this.before = this.met / SLOW; const last = this.film[this.film.length - 1]; this.yaw = REST - Math.atan2(last.z, last.x);
    this.way = this.yaw; this.spin = 0; this.nod = 0; this.nodding = 0; this.swing = 0; this.fast = 1; this.slow = 1; this.hits = []; this.rest();
  }

  // One moment of the ending, turned the way this one goes. `t` in its own seconds.
  moment(t) {
    const { film, yaw } = this; const at = clamp(t * RATE, 0, film.length - 1); const i = Math.min(film.length - 2, Math.floor(at)); const k = at - i; const [a, b] = [film[i], film[i + 1]]; const [x, z] = [lerp(a.x, b.x, k), lerp(a.z, b.z, k)]; const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
    return { x: x * c - z * s, y: lerp(a.y, b.y, k), z: x * s + z * c, q: mul(about(0, 1, 0, -yaw), slerp(a.q, b.q, k)), w: lerp(a.w, b.w, k) };
  }

  rest() { this.state = 'rest'; this.at = this.film.length / RATE; this.pose = { ...this.moment(this.at), w: 0 }; }

  // Up from where it lies: the same ending, backwards.
  rise() { this.state = 'rising'; this.at = this.film.length / RATE; this.fast = 1; }

  // As it is in the middle of a session, or at the end of one, without anybody having seen how.
  put(p, left) { this.way = this.yaw; this.fast = 1; this.nod = 0; this.nodding = 0; if (p >= 1) { this.rest(); return; } if (left < this.before) { this.state = 'falling'; this.pose = this.moment(this.met - left * SLOW); return; } this.state = 'spinning'; this.way = this.yaw - roundAt(spinAt(p), tiltAt(p)) * SLOW * (left - this.before); this.lean(p, 0); }

  lean(p, dt) {
    const spin = spinAt(p) * lerp(1, 0.985, this.fast); const tilt = tiltAt(p); const w = nodAt(spin); const h = dt * SLOW;
    // it nods about the lean it would have: a small push now and then, from the table, keeps it at that
    this.nodding += -w * w * this.nod * h; this.nod += this.nodding * h; const calm = Math.exp(-h * w * 0.045); this.nod *= calm; this.nodding *= calm;
    this.spin += spin * h; this.way += roundAt(spin, tilt) * h; const lean = Math.max(0.002, tilt + this.nod); const way = this.way + (this.nodding / w / Math.max(0.05, Math.sin(lean) * 4)) * 0.5; const q = poseOf(lean, -way, this.spin); const a = turn(q, [0, 1, 0]);
    this.pose = { x: -a[0] * BALL * 0, y: BALL - BALL * a[1], z: 0, q, w: spin }; this.tilt = lean;
  }

  // `p`: how much of the session is over, `left` how many seconds of it there are, `held` whether
  // the clock stands still. Time then all but does so here too.
  step(dt, { p, left, going, held }) {
    this.slow += ((held ? 0.03 : 1) - this.slow) * Math.min(1, dt * 1.6); const d = dt * this.slow; this.hits.length = 0; const { film } = this;
    if (this.state === 'rest') return;
    if (this.state === 'rising') { const long = film.length / RATE; this.at -= dt * paceOf(this.pose.w) * (1.5 + 1.2 * (this.at / long)); if (this.at <= 0) { this.state = 'spinning'; this.way = this.yaw; this.nod = END.tilt - tiltAt(p); this.nodding = 0; this.spin = 0; this.fast = 1; this.up = this.nod; this.lean(p, 0); } else { this.pose = this.moment(this.at); return; } }
    if (this.state === 'spinning') {
      if (going && left < this.before) { this.state = 'falling'; } else {
        this.fast *= Math.exp(-dt * 0.8); // it is at its pace only after a while
        const until = left - this.before; const goal = this.yaw; if (going && until < 45 && until > 0.05) { const there = this.way + roundAt(spinAt(p), tiltAt(p)) * SLOW * until; const off = Math.atan2(Math.sin(goal - there), Math.cos(goal - there)); this.way += (off / (until + 0.4)) * d; } // so that it falls the way it is to lie
        this.push = (this.push || 0) - d; if (this.push < 0) { this.push = 2.2 + 2.6 * ((this.spin * 7.13) % 1); this.nodding += tiltAt(p) * 0.16 * nodAt(spinAt(p)) * (0.5 + ((this.spin * 3.7) % 1)); }
        this.lean(p, d); return;
      }
    }
    if (this.state === 'falling') { if (!going && p < 1) { this.pose = this.moment(this.met - left * SLOW); return; } if (p < 1) { this.pose = this.moment(this.met - left * SLOW); return; } this.state = 'rolling'; this.at = this.met; }
    if (this.state === 'rolling') { const was = this.at; this.at += dt * paceOf(this.pose.w); for (let i = Math.floor(was * RATE); i < Math.min(film.length, Math.floor(this.at * RATE)); i += 1) if (film[i].hit > 3) this.hits.push(film[i].hit); if (this.at * RATE >= film.length) this.rest(); else this.pose = this.moment(this.at); }
  }
}
