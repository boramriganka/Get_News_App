import { callTimes, giveUp, heapRounds, inspectHtml, pageTimes, safeLink, snap } from './guides';

it('an open connection saves the greeting', () => {
  const sum = (reuse) => callTimes(5, 100, reuse).reduce((n, c) => n + c.total, 0);
  expect([sum(false), sum(true)]).toEqual([1500, 700]);
});

it('only unlimited holders grow for ever', () => {
  expect(heapRounds('nothing', 4)).toEqual([0, 0, 0, 0]);
  expect(heapRounds('a cache of 100', 4)).toEqual([50, 100, 100, 100]);
  expect(heapRounds('a listener each time', 4)).toEqual([50, 100, 150, 200]);
});

it('without a signal, giving up leaves the work running', () => {
  const left = giveUp({ patience: 1000, query: 5000, tries: 3, signal: false });
  expect([left.waited, left.worked, left.busiest]).toEqual([3000, 15000, 3]);
  const told = giveUp({ patience: 1000, query: 5000, tries: 3, signal: true });
  expect([told.waited, told.worked, told.busiest]).toEqual([3000, 3000, 1]);
  expect(giveUp({ patience: 1000, query: 400, tries: 3, signal: false })).toMatchObject({ ok: true, waited: 400, worked: 400 });
});

it('snaps to the nearest line within the limit and lets go beyond it', () => {
  const others = [{ x: 100, y: 0, w: 50, h: 50 }];
  expect(snap({ x: 104, y: 90, w: 30, h: 30 }, others, 6)).toMatchObject({ x: 100, y: 90, guideX: 100, guideY: null });
  expect(snap({ x: 108, y: 90, w: 30, h: 30 }, others, 6)).toMatchObject({ x: 110, guideX: 125 });
  expect(snap({ x: 190, y: 90, w: 30, h: 30 }, others, 6)).toMatchObject({ x: 190, guideX: null });
});

it('finished HTML is seen earlier but is not usable earlier than its script', () => {
  ['slow', 'ordinary', 'quick'].forEach((line) => {
    const [b, s, a] = ['browser', 'server', 'in advance'].map((where) => pageTimes({ line, js: 300, where }));
    expect(s.see).toBeLessThan(b.see);
    expect(a.see).toBeLessThan(s.see);
    expect(s.use).toBeGreaterThan(s.see);
  });
});

it('finds what would run and keeps only harmless markup', () => {
  const r = inspectHtml('Hi <b>there</b><img src=x onerror="steal()"><a href="javascript:steal()">x</a><script>steal()</script>');
  expect(r.dangers).toHaveLength(3);
  expect(r.clean).toEqual(['Hi ', { tag: 'b', href: null, children: ['there'] }, { tag: 'a', href: null, children: ['x'] }]);
  expect(inspectHtml('<p>Fine <a href="https://example.com">link</a></p>').dangers).toHaveLength(0);
  expect([safeLink('https://a.b'), safeLink('mailto:a@b.c'), safeLink(' JavaScript:x'), safeLink('data:text/html,x')]).toEqual([true, true, false, false]);
});
