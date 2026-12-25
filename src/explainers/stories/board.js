// The sums of a drawing tool. A shape is { id, kind, x, y, w, h, r }: its middle, its size, and
// how it is turned, all in the units of the sheet and never in those of the screen.
const turn = ([x, y], r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];

/* ---------- Sheet and screen ---------- */

export const toSheet = ([x, y], view) => [(x - view.x) / view.zoom, (y - view.y) / view.zoom];
export const toScreen = ([x, y], view) => [x * view.zoom + view.x, y * view.zoom + view.y];

// Zoom, and keep the place under the finger where it is.
export const zoomAt = (view, zoom, [x, y]) => {
  const [a, b] = toSheet([x, y], view);
  return { zoom, x: x - a * zoom, y: y - b * zoom };
};

/* ---------- What is under the finger ---------- */

export const inside = (s, [x, y]) => turn([x - s.x, y - s.y], -(s.r || 0));

export const KITE = [[0, -0.5], [0.5, -0.12], [0, 0.5], [-0.5, -0.12]];

export const touches = (s, p) => {
  const [x, y] = inside(s, p);
  const [u, v] = [x / s.w, y / s.h];
  if (s.kind === 'kite') return KITE.every(([ax, ay], i) => { const [bx, by] = KITE[(i + 1) % 4]; return (bx - ax) * (v - ay) - (by - ay) * (u - ax) >= 0; });
  if (s.kind === 'sun' || s.kind === 'cloud') return u * u + v * v <= 0.25;
  return Math.abs(u) <= 0.5 && Math.abs(v) <= 0.5;
};

// Shapes are painted from first to last, so the last one that is touched is the one on top.
export const topmost = (shapes, p) => { for (let i = shapes.length - 1; i >= 0; i -= 1) if (touches(shapes[i], p)) return i; return -1; };

/* ---------- Not asking everybody ---------- */

export const reach = (s) => { const c = Math.abs(Math.cos(s.r || 0)); const n = Math.abs(Math.sin(s.r || 0)); return [(s.w * c + s.h * n) / 2, (s.w * n + s.h * c) / 2]; };

export class Quarters {
  constructor(shapes, box, full = 6, deep = 7) {
    this.box = box;
    this.shapes = shapes;
    this.parts = null;
    if (shapes.length > full && deep > 0) {
      const [x, y, w, h] = box;
      this.parts = [[x, y], [x + w / 2, y], [x, y + h / 2], [x + w / 2, y + h / 2]].map(([a, b]) => {
        const part = [a, b, w / 2, h / 2];
        return new Quarters(shapes.filter((s) => { const [rx, ry] = reach(s); return s.x + rx >= a && s.x - rx <= a + w / 2 && s.y + ry >= b && s.y - ry <= b + h / 2; }), part, full, deep - 1);
      });
    }
  }

  // The boxes on the way down to a place, the last of which holds whoever has to be asked.
  way([x, y]) {
    const { box: [a, b, w, h], parts } = this;
    if (x < a || y < b || x > a + w || y > b + h) return [];
    if (!parts) return [this];
    return [this, ...parts[(x > a + w / 2 ? 1 : 0) + (y > b + h / 2 ? 2 : 0)].way([x, y])];
  }
}

/* ---------- Handles ---------- */

export const handleAt = (s, [hx, hy]) => { const [x, y] = turn([(hx * s.w) / 2, (hy * s.h) / 2], s.r || 0); return [s.x + x, s.y + y]; };

// Pull one handle to a place. The one across from it does not move.
export const resize = (s, [hx, hy], p, least = 24) => {
  const [x, y] = inside(s, p);
  const [ax, ay] = [(-hx * s.w) / 2, (-hy * s.h) / 2];
  const w = hx ? Math.max(least, (x - ax) * hx) : s.w;
  const h = hy ? Math.max(least, (y - ay) * hy) : s.h;
  const [cx, cy] = turn([hx ? ax + (hx * w) / 2 : 0, hy ? ay + (hy * h) / 2 : 0], s.r || 0);
  return { ...s, w, h, x: s.x + cx, y: s.y + cy };
};

export const face = (s, [x, y]) => Math.atan2(y - s.y, x - s.x) + Math.PI / 2;

/* ---------- Falling into line ---------- */

// Moves a shape a little so that an edge or the middle of it lines up with somebody else's.
// `near` is in units of the sheet: whoever calls divides it by the zoom.
export const pull = (s, others, near) => {
  const [rx, ry] = reach(s);
  const best = [null, null];
  others.forEach((o) => {
    const [ox, oy] = reach(o);
    [[s.x, rx, o.x, ox, 0], [s.y, ry, o.y, oy, 1]].forEach(([a, ra, b, rb, axis]) => {
      [0, -ra, ra].forEach((mine) => [0, -rb, rb].forEach((theirs) => {
        if ((mine === 0) !== (theirs === 0)) return; // a middle looks for a middle, an edge for an edge
        const by = b + theirs - (a + mine);
        if (Math.abs(by) <= near && (!best[axis] || Math.abs(by) < Math.abs(best[axis].by) - 1e-9)) best[axis] = { by, line: b + theirs, to: o };
      }));
    });
  });
  return { shape: { ...s, x: s.x + (best[0]?.by || 0), y: s.y + (best[1]?.by || 0) }, x: best[0], y: best[1] };
};

/* ---------- Going back ---------- */

export const begin = (now) => ({ past: [], now, future: [] });
export const commit = (h, now) => ({ past: [...h.past, h.now], now, future: [] });
export const undo = (h) => (h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], future: [h.now, ...h.future] } : h);
export const redo = (h) => (h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) } : h);
