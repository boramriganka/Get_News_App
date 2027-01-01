import { decide, rest } from './useSwipe';

it('turns by distance or by speed, and goes back if you change your mind', () => {
  expect(decide(-60, 0, 390)).toBe(0); // a small, slow move
  expect(decide(-150, 0, 390)).toBe(1); // far enough
  expect(decide(150, 0, 390)).toBe(-1);
  expect(decide(-40, -0.8, 390)).toBe(1); // a flick
  expect(decide(-200, 0.6, 390)).toBe(0); // far, but on the way back
  expect(decide(-6, -2, 390)).toBe(0); // a twitch
  expect(rest(300, 3)).toBeGreaterThanOrEqual(150);
  expect(rest(3000, 0.1)).toBeLessThanOrEqual(320);
});
