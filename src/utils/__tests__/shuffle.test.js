import { shuffle } from '../shuffle';

describe('shuffle', () => {
  it('returns a new array (does not mutate input)', () => {
    const original = [1, 2, 3, 4, 5];
    const frozen = Object.freeze([...original]);
    expect(() => shuffle(frozen)).not.toThrow();
    const result = shuffle(original);
    expect(result).not.toBe(original);
    expect(original).toEqual([1, 2, 3, 4, 5]);
  });

  it('returned array has the same length as input', () => {
    const input = [1, 2, 3, 4, 5, 6, 7];
    expect(shuffle(input)).toHaveLength(input.length);
  });

  it('returned array contains exactly the same elements', () => {
    const input = ['a', 'b', 'c', 'd', 'e'];
    const result = shuffle(input);
    expect(result.sort()).toEqual([...input].sort());
  });

  it('handles empty array without throwing', () => {
    expect(shuffle([])).toEqual([]);
  });

  it('returns a new array of length 1 for single-element input', () => {
    expect(shuffle([42])).toEqual([42]);
  });

  it('produces a different order at least sometimes (over 20 runs)', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const results = new Set();
    for (let i = 0; i < 20; i++) {
      results.add(JSON.stringify(shuffle(input)));
    }
    // With 10 elements, the chance all 20 runs produce identical order is < 1e-55
    expect(results.size).toBeGreaterThan(1);
  });

  it('works with objects (preserves object references in output)', () => {
    const a = { id: 1 };
    const b = { id: 2 };
    const c = { id: 3 };
    const result = shuffle([a, b, c]);
    expect(result).toContain(a);
    expect(result).toContain(b);
    expect(result).toContain(c);
  });
});
