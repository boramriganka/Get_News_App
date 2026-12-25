import { TextDecoder, TextEncoder } from 'util';
import {
  PICTURES, SHOP, applyEdit, dragged, editBetween, exchange, nextByCount, nextByMark,
  placePictures, pressBuy, searchRace, visibleRange,
} from './apps';
import { SALE, buyStep, copyFile, cutText, pageHitsSlow, percentile, requests, runPool } from './node';

beforeAll(() => { Object.assign(global, { TextDecoder, TextEncoder }); });

it('two people always end with the same text once edits are adjusted', () => {
  let seed = 7;
  const rand = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  const word = () => 'abcde'.slice(rand(5)).slice(0, rand(4));
  const change = (t) => { const at = rand(t.length + 1); return t.slice(0, at) + word() + t.slice(at + rand(4)); };
  for (let i = 0; i < 2000; i += 1) {
    const base = 'meet at five today'.slice(rand(10));
    const [one, two] = [change(base), change(base)];
    expect(applyEdit(base, editBetween(base, one))).toBe(one);
    const end = exchange(base, one, two, true);
    expect(end.one).toBe(end.two);
  }
});

it('the opening example breaks without adjusting and works with it', () => {
  expect(exchange('Meet at 5', 'Meet Ravi at 5', 'Meet at 6', false)).toEqual({ one: 'Meet Rav6 at 5', two: 'Meet Ravi at 6' });
  expect(exchange('Meet at 5', 'Meet Ravi at 5', 'Meet at 6', true)).toEqual({ one: 'Meet Ravi at 6', two: 'Meet Ravi at 6' });
});

it('a dragged box stays under the pointer only when zoom is taken out', () => {
  expect(dragged({ x: 10, y: 0 }, { dx: 100, dy: 40 }, 2, true)).toEqual({ x: 60, y: 20 });
  expect(dragged({ x: 10, y: 0 }, { dx: 100, dy: 40 }, 2, false)).toEqual({ x: 110, y: 40 });
});

it('counting repeats and skips posts, a bookmark does neither', () => {
  const later = [8, 7, 6, 5, 4, 3, 2, 1];
  expect(nextByCount(later, 3, 3)).toEqual([5, 4, 3]); // 6 5 4 were already on screen
  expect(nextByMark(later, 4, 3)).toEqual([3, 2, 1]);
  const removed = [6, 5, 3, 2, 1]; // 4 deleted after 6 5 4 were loaded
  expect(nextByCount(removed, 3, 3)).toEqual([2, 1]);
  expect(nextByMark(removed, 4, 3)).toEqual([3, 2, 1]);
});

it('only the rows near the view are drawn', () => {
  expect(visibleRange(0, 300, 50, 2000, 3)).toEqual({ from: 0, to: 9 });
  expect(visibleRange(99700, 300, 50, 2000, 3)).toEqual({ from: 1991, to: 2000 });
});

it('the shortest column gives a more even wall, in order', () => {
  [2, 3, 4, 5].forEach((n) => expect(placePictures(PICTURES, n, 'shortest').uneven).toBeLessThan(placePictures(PICTURES, n, 'turns').uneven));
  const { placed } = placePictures(PICTURES, 4, 'shortest');
  placed.slice(1).forEach((p, i) => expect(p.top).toBeGreaterThanOrEqual(placed[i].top));
});

it('only one key per order survives a lost reply', () => {
  const twice = (keys) => pressBuy(pressBuy(SHOP, keys, 'reply lost'), keys, 'good').orders.length;
  expect([twice('none'), twice('every try'), twice('one per order')]).toEqual([2, 2, 1]);
  expect(pressBuy(pressBuy(SHOP, 'none', 'request lost'), 'none', 'good').orders).toHaveLength(1);
});

it('a slow first answer replaces the right one unless it is guarded', () => {
  const at = (rule, first = 1200) => searchRace({ first, second: 300, gap: 200, rule }).final.query;
  expect([at('any'), at('ignore'), at('cancel'), at('any', 400)]).toEqual(['te', 'tea', 'tea', 'tea']);
});

it('a small read waits for the whole queue', () => {
  expect(runPool(8, 4).wait).toBe(200);
  expect(runPool(3, 4).wait).toBe(0);
  expect(runPool(8, 8).wait).toBe(100);
});

it('decoding pieces alone breaks a character, a decoder with memory does not', () => {
  const r = cutText('Chai ₹20', 6);
  expect(r.bytes).toHaveLength(10);
  expect(r.separate).toContain('\uFFFD');
  expect(r.joined).toBe('Chai ₹20');
  expect(cutText('Chai ₹20', 5).separate).toBe('Chai ₹20');
});

it('waiting keeps memory flat and costs no time', () => {
  const rush = copyFile({ read: 12, write: 3, wait: false });
  const calm = copyFile({ read: 12, write: 3, wait: true });
  expect(rush.peak).toBeCloseTo(180, 0);
  expect(calm.peak).toBeLessThan(2);
  expect(Math.abs(calm.seconds - rush.seconds)).toBeLessThan(3);
});

it('one seat is sold twice only when reads and writes interleave', () => {
  const play = (order, atomic) => order.reduce((s, who) => buyStep(s, who, atomic), SALE).sold.length;
  expect(play(['Asha', 'Ravi', 'Asha', 'Ravi'], false)).toBe(2);
  expect(play(['Asha', 'Asha', 'Ravi', 'Ravi'], false)).toBe(1);
  expect(play(['Asha', 'Ravi', 'Asha', 'Ravi'], true)).toBe(1);
});

it('a few slow requests hide from the median and spread across pages', () => {
  expect(requests(2).filter((v) => v === 400)).toHaveLength(2);
  expect(percentile(requests(2), 50)).toBe(20);
  expect(percentile(requests(2), 99)).toBe(400);
  expect(percentile(requests(1), 99)).toBe(20);
  expect(pageHitsSlow(1, 50)).toBeCloseTo(0.395, 3);
});
