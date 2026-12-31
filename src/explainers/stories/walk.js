// Somebody walking, seen from the side, after the rules of the timers (gait.js in Dear
// Memory): a foot that is down stays where it is, and the rest follows from that. Metres.
export const STRIDE = 0.70;
export const PACE = 1.24;
const DOWN = 0.62;
const THIGH = 0.445;
const SHIN = 0.435;

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

// The joint between two bones, bent forwards.
export const bend = (a, b, l1, l2, forward = 1) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const n = Math.min(Math.hypot(dx, dy), (l1 + l2) * 0.999) || 1e-6;
  const [ux, uy] = [dx / Math.hypot(dx, dy), dy / Math.hypot(dx, dy)];
  const x = (l1 * l1 - l2 * l2 + n * n) / (2 * n);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * forward;
  return [a[0] + ux * x - uy * h, a[1] + uy * x + ux * h];
};

// Foot `i` when he is `v` metres along: where it is, how it is turned, whether it is down.
export const footAt = (i, v) => {
  const at = v / (2 * STRIDE) + (i ? 0.5 : 0);
  const n = Math.floor(at);
  const f = at - n;
  const plant = (k) => (k - (i ? 0.5 : 0) + DOWN * 0.5) * 2 * STRIDE;
  const from = plant(n);
  if (f < DOWN) {
    const k = f / DOWN;
    const toe = smooth(0.62, 1, k);
    return { p: [from + 0.03 * toe, 0.075 * toe], pitch: (k < 0.16 ? 0.34 * (1 - k / 0.16) : 0) - 0.85 * toe, down: k <= 0.62 };
  }
  const k = (f - DOWN) / (1 - DOWN);
  const e = k * k * (3 - 2 * k);
  return { p: [lerp(from + 0.03, plant(n + 1), e), 0.075 * (1 - k) + 0.085 * Math.sin(Math.PI * k)], pitch: lerp(-0.85, 0.34, smooth(0.05, 0.92, k)), down: false };
};

// Every joint. `go` 1 walking to 0 standing; `sit` 0 to 1; `t` seconds, for the breath.
// `slip` moves the feet along with him, which is how a careless animation does it.
export const pose = (v, { go = 1, sit = 0, t = 0, slip = 0 } = {}) => {
  const beat = (v / (2 * STRIDE)) * Math.PI * 2;
  const stride = slip ? v * (1 - slip) : v;
  const calm = 1 - go;
  const s = smooth(0, 1, sit);
  const breath = Math.sin(t * 1.5) * 0.006;
  const feet = [0, 1].map((i) => {
    const f = footAt(i, stride);
    let p = [f.p[0] + (v - stride), f.p[1]];
    p = mix(p, [v + (i ? 0.07 : -0.05), 0], smooth(0.15, 1, calm));
    p = mix(p, [v + (i ? 0.50 : 0.40), 0], s);
    return { p, pitch: f.pitch * (1 - Math.max(calm, s)), down: f.down };
  });
  const hip = mix([v - 0.05 * go, lerp(0.945, 0.86, go) + 0.018 * Math.cos(2 * (beat - Math.PI * 0.62)) * go + breath], [v - 0.06, 0.40], s);
  const lean = lerp(0.03 + 0.10 * go, 0.05, s) + 0.30 * Math.sin(Math.PI * s);
  const up = [Math.sin(lean), Math.cos(lean)];
  const neck = [hip[0] + up[0] * 0.55, hip[1] + up[1] * 0.55 + breath];
  const head = [neck[0] + up[0] * 0.10 + 0.035, neck[1] + up[1] * 0.145];
  const legs = feet.map((f) => {
    const ankle = [f.p[0] - 0.05 * Math.cos(f.pitch), f.p[1] + 0.085 + 0.04 * Math.max(0, -f.pitch)];
    return { knee: bend(hip, ankle, THIGH, SHIN, 1), ankle, pitch: f.pitch, down: f.down, p: f.p };
  });
  const shoulder = [neck[0] - up[0] * 0.05, neck[1] - up[1] * 0.05];
  const arms = [0, 1].map((i) => {
    const swing = Math.sin(beat - Math.PI * 0.62 + (i ? Math.PI : 0)) * 0.42 * go;
    const walkHand = [shoulder[0] + Math.sin(swing + 0.06) * 0.50 + 0.05, shoulder[1] - Math.cos(swing) * 0.50];
    const hand = mix(walkHand, [shoulder[0] + 0.33, shoulder[1] - 0.20 + 0.05 * Math.max(0, Math.sin(t * 0.5)) ** 6], s);
    return { elbow: bend(shoulder, hand, 0.29, 0.26, -1), hand };
  });
  return { hip, neck, head, up, legs, shoulder, arms, sit: s };
};

/* ---------- The numbers behind the other pieces ---------- */

// Height steps when a graphics chip keeps a number in 16 bits, for a height in metres.
export const stepAt = (h) => 2 ** (Math.floor(Math.log2(Math.max(1, h))) - 10);
export const rounded = (h) => Math.round(h / stepAt(h)) * stepAt(h);

// How far one gets in a session at a walking pace, and the pace if the way were always the same.
export const wayOf = (minutes) => PACE * minutes * 60;
export const stretched = (minutes, metres = wayOf(5)) => metres / (minutes * 60);

// The rules of the clock: a session is a list of stretches, and only they count.
export const workedMs = (stretches) => stretches.reduce((sum, [from, to]) => sum + Math.max(0, to - from), 0);
export const clockText = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
