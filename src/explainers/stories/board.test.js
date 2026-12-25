import { Quarters, begin, commit, face, handleAt, pull, redo, resize, toScreen, toSheet, topmost, touches, undo, zoomAt } from './board';

const kite = { id: 1, kind: 'kite', x: 100, y: 80, w: 60, h: 90, r: 0.4 };

it('sheet and screen undo each other, and zooming keeps the place under the finger', () => {
  const view = { x: 30, y: -12, zoom: 2.5 };
  const [x, y] = toScreen(toSheet([210, 77], view), view);
  expect([x, y].map(Math.round)).toEqual([210, 77]);
  const at = toSheet([200, 100], view);
  toSheet([200, 100], zoomAt(view, 4, [200, 100])).forEach((v, i) => expect(v).toBeCloseTo(at[i], 9));
});

it('a kite is touched on its paper and not in the empty corner of its box', () => {
  expect(touches(kite, [100, 80])).toBe(true);
  expect(touches(kite, handleAt(kite, [0.9, 0.9]))).toBe(false);
  expect(touches(kite, handleAt(kite, [0, 0.95]))).toBe(true);
  expect(topmost([{ ...kite, id: 1 }, { ...kite, id: 2, x: 110 }, { ...kite, id: 3, x: 400 }], [105, 80])).toBe(1);
});

it('asking by quarters finds the same shape with far fewer questions', () => {
  let s = 5;
  const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  const many = Array.from({ length: 900 }, (_, id) => ({ id, kind: 'kite', x: r() * 1000, y: r() * 600, w: 14 + r() * 16, h: 20 + r() * 20, r: r() - 0.5 }));
  const tree = new Quarters(many, [0, 0, 1000, 600]);
  let asked = 0;
  for (let k = 0; k < 500; k += 1) {
    const p = [r() * 1000, r() * 600];
    const few = tree.way(p).pop().shapes;
    asked += few.length;
    const [a, b] = [topmost(many, p), topmost(few, p)];
    expect(b < 0 ? -1 : few[b].id).toBe(a < 0 ? -1 : many[a].id);
  }
  expect(asked / 500).toBeLessThan(20);
});

it('the corner across from the one that is pulled stays where it is', () => {
  [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [0, -1]].forEach((h) => {
    const before = handleAt(kite, [-h[0], -h[1]]);
    const s = resize(kite, h, [260, 190]);
    handleAt(s, [-h[0], -h[1]]).forEach((v, i) => expect(v).toBeCloseTo(before[i], 6));
    expect(s.w).toBeGreaterThanOrEqual(24);
  });
  expect(face({ x: 0, y: 0 }, [0, -10])).toBeCloseTo(0, 9);
});

it('falls into line when it is near, and only then', () => {
  const sun = { id: 9, kind: 'sun', x: 300, y: 200, w: 80, h: 80, r: 0 };
  const flat = { ...kite, r: 0 };
  expect(pull({ ...flat, x: 305, y: 20 }, [sun], 8)).toMatchObject({ shape: { x: 300, y: 20 }, x: { line: 300 }, y: null });
  expect(pull({ ...flat, x: 315, y: 20 }, [sun], 4).x).toBeNull();
  expect(pull({ ...flat, x: 302, y: 255 }, [sun], 8).y).toBeNull(); // its middle is near an edge, and that is nothing
  expect(pull({ ...flat, x: 302, y: 288 }, [sun], 8).y).toMatchObject({ line: 240 });
});

it('a new change after going back lets go of what came later', () => {
  let h = commit(commit(begin('a'), 'b'), 'c');
  h = undo(h);
  expect([h.now, h.future]).toEqual(['b', ['c']]);
  expect(redo(h).now).toBe('c');
  h = commit(h, 'd');
  expect([h.past, h.now, h.future]).toEqual([['a', 'b'], 'd', []]);
  expect(undo(begin('a')).now).toBe('a');
});
