import { CORPUS, encode, train } from './bpe';
import { loadPage } from './renderPath';
import { createReactivity } from './miniReactive';
import { countParams } from './moe';

describe('byte-pair encoding', () => {
  const merges = train(CORPUS, 60);

  it('never loses a character, whatever you type', () => {
    for (const text of ['the theatre', '  odd   spacing ', 'zebra 2024!', 'नमस्ते 👋🏽', '']) {
      expect(encode(text, merges).join('')).toBe(text);
    }
  });

  it('learns the commonest pair first and shortens familiar text', () => {
    expect(merges[0].count).toBeGreaterThanOrEqual(merges[1].count);
    expect(encode('the reading', merges).length).toBeLessThan('the reading'.length / 2);
    expect(encode('the', [])).toEqual(['t', 'h', 'e']);
  });

  it('follows merge order, not the longest known piece', () => {
    const m = [{ a: 'b', b: 'c' }, { a: 'a', b: 'b' }, { a: 'ab', b: 'd' }];
    expect(encode('abc', m)).toEqual(['a', 'bc']);
  });
});

describe('page load', () => {
  const paint = (o) => loadPage(o).firstPaint;

  it('a plain script delays the first paint, defer and async do not', () => {
    expect(paint({ script: 'plain' })).toBeGreaterThan(paint({ script: 'defer' }));
    expect(paint({ script: 'async' })).toBe(paint({ script: 'defer' }));
  });

  it('no script attribute rescues a slow stylesheet, inlining does', () => {
    expect(paint({ script: 'defer', cssTime: 500 })).toBeGreaterThan(500);
    expect(paint({ script: 'defer', css: 'inline', cssTime: 500 })).toBeLessThan(100);
  });

  it('never parses, runs and paints at the same moment', () => {
    for (const script of ['plain', 'defer', 'async']) {
      for (const scriptTime of [10, 30, 90, 200, 600]) {
        for (const css of ['inline', 'external']) {
          const { lanes } = loadPage({ script, css, scriptTime });
          const [rs, re] = lanes.run[0];
          [...lanes.parse, ...lanes.paint].forEach(([s, e]) => expect(e <= rs || s >= re).toBe(true));
        }
      }
    }
  });
});

describe('mini reactivity', () => {
  it('wakes only the readers, and follows branches as they change', () => {
    const { state, effect } = createReactivity();
    const s = state({ price: 10, name: 'Tea', open: false });
    const total = effect('total', () => (s.open ? s.price * 2 : 'hidden'));
    const label = effect('label', () => s.name);
    s.price = 20;
    expect([total.runs, label.runs]).toEqual([1, 1]);
    s.open = true;
    expect(total.value).toBe(40);
    s.price = 30;
    expect([total.value, total.runs, label.runs]).toEqual([60, 3, 1]);
    s.open = false;
    s.price = 5;
    expect(total.runs).toBe(4);
  });
});

it('reproduces the published size of Mixtral 8x7B', () => {
  const { total, active } = countParams({ experts: 8, used: 2 });
  expect(total / 1e9).toBeCloseTo(46.7, 1);
  expect(active / 1e9).toBeCloseTo(12.9, 1);
});
