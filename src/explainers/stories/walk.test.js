import { STRIDE, clockText, footAt, pose, rounded, stepAt, stretched, wayOf, workedMs } from './walk';
import { CRITICAL, spinAt } from './engine/physics';
import { body } from './engine/profile';
import { write } from './engine/glyph';

it('a foot that is down does not move', () => {
  let held = null;
  let longest = 0;
  for (let v = 0; v < 8; v += 0.005) {
    const f = footAt(0, v);
    if (f.down) {
      if (held !== null) expect(Math.abs(f.p[0] - held)).toBeLessThan(1e-9);
      held = f.p[0];
      longest += 0.005;
    } else held = null;
  }
  expect(longest).toBeGreaterThan(2);
});

it('legs reach the ground and bones keep their length', () => {
  for (let v = 0; v < 2 * STRIDE; v += 0.05) {
    pose(v).legs.forEach(({ knee, ankle }) => {
      const { hip } = pose(v);
      expect(Math.hypot(knee[0] - hip[0], knee[1] - hip[1])).toBeCloseTo(0.445, 2);
      expect(Math.hypot(knee[0] - ankle[0], knee[1] - ankle[1])).toBeLessThan(0.5);
    });
  }
});

it('the numbers told in the story', () => {
  expect(stepAt(6000)).toBe(4);
  expect(stepAt(700)).toBe(0.5);
  expect(rounded(6001.9)).toBe(6000);
  expect(Math.round(wayOf(25))).toBe(1860);
  expect(stretched(120)).toBeCloseTo(0.052, 3);
  expect(workedMs([[0, 600], [900, 1000]])).toBe(700);
  expect(clockText(754)).toBe('12:34');
  expect(Math.round(body.m)).toBe(52);
  expect(Math.round(CRITICAL / (2 * Math.PI))).toBe(37);
  expect(spinAt(0)).toBeGreaterThan(spinAt(0.9));
});

it('the same session always writes the same sentence', () => {
  const run = (s) => { const g = write(s, 0.03); let r = g.next(); while (!r.done) r = g.next(); return r.value; };
  const session = { start: 1766650000000, minutes: 25, kind: 'learning' };
  const [a, b, c] = [run(session), run(session), run({ ...session, minutes: 45 })];
  expect(a.count).toBe(b.count);
  expect(Array.from(a.touches.slice(0, 50))).toEqual(Array.from(b.touches.slice(0, 50)));
  expect(c.count).not.toBe(a.count);
});
