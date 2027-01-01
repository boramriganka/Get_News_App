import { closest, contrast, fromOklch, grow, nearestLightness, oklch, sixFrom, sixHues } from './colour';

it('goes to OKLCH and back', () => {
  ['#ffe400', '#1d4ed8', '#e4572e', '#808080', '#000000', '#ffffff'].forEach((h) => { const { l, c, h: hue } = oklch(h); expect(fromOklch(l, c, hue)).toBe(h); });
});

// What CustomColors itself gives for these, run on 1 January 2027.
it('arrives at the same colours as the tool it describes', () => {
  expect(contrast('#ffe400', '#ffffff')).toBeCloseTo(1.28, 2);
  const yellow = grow('#ffe400', false);
  expect([yellow.button, yellow.label, yellow.hover, yellow.pressed]).toEqual(['#ffe400', '#1a1a1a', '#f0d700', '#e0c800']);
  expect(grow('#ffe400', true).link).toBe('#ffe400');
  expect(grow('#1d4ed8', true).button).toBe('#265ae4');
  expect(grow('#1d4ed8', true).hover).toBe('#1b4dd6');
  expect(contrast(grow('#1d4ed8', true).hover, '#1a1a1a')).toBeCloseTo(2.55, 2);
  expect(grow('#e4572e', false).hover).toBe('#f2643c');
});

it('finds something readable and stays as close as it can', () => {
  const ok = (c) => contrast(c, '#ffffff') >= 4.5;
  const found = nearestLightness('#ffe400', ok);
  expect(ok(found)).toBe(true);
  expect(Math.abs(oklch(found).h - oklch('#ffe400').h)).toBeLessThan(2);
});

it('six picked colours stay further apart than six hues', () => {
  ['#1d4ed8', '#ffe400', '#e4572e', '#2f6f73'].forEach((c) => { const six = sixFrom(c, '#ffffff'); expect(new Set(six).size).toBe(6); expect(closest(six)).toBeGreaterThan(closest(sixHues(c)) * 2); });
});
