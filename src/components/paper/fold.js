// A sheet of paper that is folded over. The sheet is W wide and H high and held at its left edge.
// Its outer corner (0 at the top, H at the bottom) is taken to the point p, and everything else
// follows: the crease lies half way between where the corner was and where it is now, the part
// beyond the crease is mirrored in it, and paper does not stretch.

const clip = (shape, m, n, side) => {
  const out = [];
  const far = ([x, y]) => ((x - m[0]) * n[0] + (y - m[1]) * n[1]) * side;
  shape.forEach((a, i) => {
    const b = shape[(i + 1) % shape.length];
    const [fa, fb] = [far(a), far(b)];
    if (fa >= 0) out.push(a);
    if (fa * fb < 0) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  });
  return out;
};

const within = ([x, y], [cx, cy], r) => { const d = Math.hypot(x - cx, y - cy); return d <= r ? [x, y] : [cx + ((x - cx) * r) / d, cy + ((y - cy) * r) / d]; };

// The corner can only go where the paper reaches from both ends of the spine.
export const reachable = (p, W, H, cy) => {
  let q = p;
  for (let i = 0; i < 3; i += 1) { q = within(q, [0, cy], W); q = within(q, [0, H - cy], Math.hypot(W, H)); }
  return q;
};

export const fold = (p, W, H, cy) => {
  const q = reachable(p, W, H, cy);
  const d = [W - q[0], cy - q[1]];
  const len = Math.hypot(...d);
  const page = [[0, 0], [W, 0], [W, H], [0, H]];
  if (len < 0.5) return { flat: true, front: page, flap: [], lift: 0 };
  const n = [d[0] / len, d[1] / len]; // points to where the corner was
  const m = [(W + q[0]) / 2, (cy + q[1]) / 2];
  const k = 2 * (m[0] * n[0] + m[1] * n[1]);
  return {
    flat: false,
    front: clip(page, m, n, -1),
    flap: clip(page, m, n, 1),
    // mirrors the sheet in the crease
    matrix: [1 - 2 * n[0] * n[0], -2 * n[0] * n[1], -2 * n[0] * n[1], 1 - 2 * n[1] * n[1], k * n[0], k * n[1]],
    crease: m,
    angle: Math.atan2(n[1], n[0]),
    lift: Math.min(1, len / (2 * W)),
  };
};

export const polygon = (points) => (points.length > 2 ? `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)');

// The way of the corner when a page turns by itself: over the middle it is lifted a little.
export const arc = (t, W, H, cy) => [W - 2 * W * t, cy + (cy ? -1 : 1) * Math.sin(Math.PI * t) * H * 0.085];
