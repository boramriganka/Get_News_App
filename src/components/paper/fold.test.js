import { arc, fold, reachable } from './fold';

const [W, H] = [370, 660];
const area = (p) => Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0) / 2);
const go = ([a, b, c, d, e, f], [x, y]) => [a * x + c * y + e, b * x + d * y + f];

it('lies flat when nobody pulls, and no paper is lost when somebody does', () => {
  expect(fold([W, H], W, H, H).flat).toBe(true);
  [[300, 600], [100, 500], [-200, 640], [20, 80], [360, 655]].forEach((p) => { const f = fold(p, W, H, H); expect(area(f.front) + area(f.flap)).toBeCloseTo(W * H, 3); });
});

it('the corner is exactly where the finger has it', () => {
  [0, H].forEach((cy) => { const p = [180, cy ? 560 : 90]; const f = fold(p, W, H, cy); go(f.matrix, [W, cy]).forEach((v, i) => expect(v).toBeCloseTo(p[i], 6)); });
});

it('does not stretch or tear off at the spine', () => {
  const q = reachable([500, -400], W, H, H);
  expect(Math.hypot(q[0], q[1] - H)).toBeLessThanOrEqual(W + 0.5);
  const f = fold([-500, 200], W, H, H);
  f.flap.forEach(([x]) => expect(x).toBeGreaterThanOrEqual(-0.5));
  // everything on the crease stays where it is
  go(f.matrix, f.crease).forEach((v, i) => expect(v).toBeCloseTo(f.crease[i], 6));
});

it('a page that turns by itself ends on the other side', () => {
  expect(arc(0, W, H, H)).toEqual([W, H]);
  const [x, y] = arc(1, W, H, H);
  expect([x, Math.round(y)]).toEqual([-W, H]);
  expect(area(fold(arc(1, W, H, H), W, H, H).front)).toBeLessThan(1);
});
