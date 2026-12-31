// The arithmetic behind the "How Apps Are Built" and React demos. Pure
// functions, so the numbers on screen can be tested.

/* ---------- Two people, one text ---------- */

// An edit is a list of parts: a positive number keeps that many characters, a
// negative one deletes them, a string is inserted.
const add = (op, part) => {
  if (part === 0 || part === '') return op;
  const last = op[op.length - 1];
  if (typeof part === 'string' && typeof last === 'string') op[op.length - 1] = last + part;
  else if (typeof part === 'number' && typeof last === 'number' && (part > 0) === (last > 0)) op[op.length - 1] = last + part;
  else op.push(part);
  return op;
};

export const editBetween = (from, to) => {
  let start = 0;
  while (start < from.length && start < to.length && from[start] === to[start]) start += 1;
  let end = 0;
  while (end < from.length - start && end < to.length - start
    && from[from.length - 1 - end] === to[to.length - 1 - end]) end += 1;
  const op = [];
  add(op, start);
  add(op, to.slice(start, to.length - end));
  add(op, -(from.length - start - end));
  return add(op, end);
};

// Lenient on purpose: an edit made for another version of the text may run past
// the end of this one, and the demo shows what that does.
export const applyEdit = (text, op) => {
  let at = 0;
  let out = '';
  op.forEach((part) => {
    if (typeof part === 'string') out += part;
    else if (part > 0) { out += text.slice(at, at + part); at += part; } else at -= part;
  });
  return out + text.slice(at);
};

// Rewrites two edits made on the same text so that each can follow the other.
// Inserts at the same spot: a goes first, on both sides.
export const transform = (a, b) => {
  const [as, bs] = [[...a], [...b]];
  const [a2, b2] = [[], []];
  while (as.length || bs.length) {
    const [x, y] = [as[0], bs[0]];
    if (typeof x === 'string') { add(a2, x); add(b2, x.length); as.shift(); continue; }
    if (typeof y === 'string') { add(a2, y.length); add(b2, y); bs.shift(); continue; }
    const n = Math.min(Math.abs(x), Math.abs(y));
    if (x > 0 && y > 0) { add(a2, n); add(b2, n); } else if (x < 0 && y > 0) add(a2, -n);
    else if (x > 0 && y < 0) add(b2, -n);
    if (Math.abs(x) === n) as.shift(); else as[0] = x - Math.sign(x) * n;
    if (Math.abs(y) === n) bs.shift(); else bs[0] = y - Math.sign(y) * n;
  }
  return [a2, b2];
};

export const exchange = (base, one, two, adjust) => {
  const a = editBetween(base, one);
  const b = editBetween(base, two);
  const [a2, b2] = adjust ? transform(a, b) : [a, b];
  return { one: applyEdit(one, b2), two: applyEdit(two, a2) };
};

/* ---------- Dragging on a zoomed canvas ---------- */

export const dragged = (start, pointer, zoom, convert) => {
  const scale = convert ? zoom : 1;
  return { x: start.x + pointer.dx / scale, y: start.y + pointer.dy / scale };
};

/* ---------- Loading more of a moving list ---------- */

export const nextByCount = (feed, loaded, size) => feed.slice(loaded, loaded + size);

// Newer posts have higher ids, so "after the last one I saw" still works when
// that post has been deleted.
export const nextByMark = (feed, lastId, size) =>
  feed.filter((id) => lastId === null || id < lastId).slice(0, size);

/* ---------- Rows in view ---------- */

export const visibleRange = (scrollTop, height, rowHeight, total, spare) => ({
  from: Math.max(0, Math.floor(scrollTop / rowHeight) - spare),
  to: Math.min(total, Math.ceil((scrollTop + height) / rowHeight) + spare),
});

/* ---------- Pictures of different heights ---------- */

export const PICTURES = [150, 90, 210, 80, 230, 120, 200, 70, 180, 100, 220, 90, 130, 160];

export const placePictures = (heights, columns, rule, gap = 10) => {
  const tops = Array(columns).fill(0);
  const placed = heights.map((height, i) => {
    const column = rule === 'turns' ? i % columns : tops.indexOf(Math.min(...tops));
    const top = tops[column];
    tops[column] += height + gap;
    return { i, column, top, height };
  });
  const ends = tops.map((t) => Math.max(0, t - gap));
  return { placed, height: Math.max(...ends), uneven: Math.max(...ends) - Math.min(...ends) };
};

/* ---------- Pressing Buy twice ---------- */

export const SHOP = { orders: [], attempt: 0, screen: 'ready' };

// keys: 'none' | 'every try' | 'one per order'. network: 'good' | 'reply lost' | 'request lost'
export const pressBuy = (state, keys, network) => {
  const attempt = state.attempt + 1;
  if (network === 'request lost') return { ...state, attempt, screen: 'no answer' };
  const key = { none: null, 'every try': `try-${attempt}`, 'one per order': 'order-1' }[keys];
  const seen = key !== null && state.orders.some((o) => o.key === key);
  const orders = seen ? state.orders : [...state.orders, { id: 501 + state.orders.length, key }];
  return { orders, attempt, screen: network === 'reply lost' ? 'no answer' : 'confirmed' };
};

/* ---------- Two searches, answers out of order ---------- */

export const SEARCHES = [
  { query: 'te', results: ['tennis', 'temple', 'tea'] },
  { query: 'tea', results: ['tea', 'teapot', 'teacher'] },
];

export const searchRace = ({ first, second, gap, rule }) => {
  const calls = [
    { ...SEARCHES[0], sent: 0, back: first },
    { ...SEARCHES[1], sent: gap, back: gap + second },
  ];
  const old = calls[0].back > calls[1].sent;
  calls[0].fate = !old || rule === 'any' ? 'shown' : { ignore: 'ignored', cancel: 'cancelled' }[rule];
  calls[1].fate = 'shown';
  if (calls[0].fate === 'cancelled') calls[0].back = gap;
  const shown = calls.filter((c) => c.fate === 'shown').sort((a, b) => a.back - b.back);
  return { calls, final: shown[shown.length - 1] };
};
