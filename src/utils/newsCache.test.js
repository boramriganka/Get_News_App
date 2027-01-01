import { fetchAggregatedNews } from '../actions/fetch_aggregated_news';
import { keepPaper, lastPaper } from './newsCache';

const answer = (ok) => jest.fn(() => Promise.resolve({ json: () => Promise.resolve(ok ? { status: 'ok', articles: Array.from({ length: 6 }, (_, i) => ({ title: `T${i} ${Math.random()}`, url: `u${Math.random()}`, source: { name: 'A' } })) } : { status: 'error', code: 'rateLimited' }) }));
beforeEach(() => localStorage.clear());

it('asks once, and then not again for an hour', async () => {
  global.fetch = answer(true);
  await fetchAggregatedNews()(() => {});
  const asked = global.fetch.mock.calls.length;
  const list = await fetchAggregatedNews()(() => {});
  expect(global.fetch.mock.calls.length).toBe(asked);
  expect(list).toHaveLength(42);
  expect(list[0]).toHaveProperty('rank');
});

it('prints the last paper when the feed has nothing to say', async () => {
  global.fetch = answer(false);
  expect(await fetchAggregatedNews()(() => {})).toEqual([]);
  keepPaper([{ title: 'Old', url: 'o', rank: 0 }], Date.now() - 5 * 3600000);
  expect(lastPaper().fresh).toBe(false);
  expect((await fetchAggregatedNews()(() => {})).map((a) => a.title)).toEqual(['Old']);
});
