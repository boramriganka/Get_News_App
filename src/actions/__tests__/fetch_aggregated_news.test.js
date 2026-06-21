import { fetchAggregatedNews } from '../fetch_aggregated_news';

// A minimal mock article with all fields the real API returns.
const makeArticle = (n, category = 'general') => ({
  title: `Article ${n}`,
  url: `https://example.com/article/${n}`,
  urlToImage: `https://example.com/img/${n}.jpg`,
  publishedAt: '2026-06-20T00:00:00Z',
  source: { name: 'Example' },
  category,
});

const makeApiResponse = (articles, status = 'ok') =>
  Promise.resolve({ json: () => Promise.resolve({ status, articles }) });

describe('fetchAggregatedNews thunk', () => {
  let dispatch;
  let fetchMock;

  beforeEach(() => {
    dispatch = jest.fn();
    fetchMock = jest.fn();
    global.fetch = fetchMock;
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    delete global.fetch;
  });

  it('dispatches FETCH_CUSTOM_NEWS with merged articles', async () => {
    fetchMock.mockResolvedValue(makeApiResponse([makeArticle(1)]));

    const thunk = fetchAggregatedNews();
    const promise = thunk(dispatch);
    jest.runAllTimers();
    await promise;

    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'FETCH_CUSTOM_NEWS' })
    );
  });

  it('fetches all 7 categories', async () => {
    fetchMock.mockResolvedValue(makeApiResponse([]));

    const thunk = fetchAggregatedNews();
    const promise = thunk(dispatch);
    jest.runAllTimers();
    await promise;

    // 7 categories × 1 fetch each
    expect(fetchMock).toHaveBeenCalledTimes(7);
    const urls = fetchMock.mock.calls.map(([url]) => url);
    expect(urls.some((u) => u.includes('category=general'))).toBe(true);
    expect(urls.some((u) => u.includes('category=technology'))).toBe(true);
    expect(urls.some((u) => u.includes('category=business'))).toBe(true);
    expect(urls.some((u) => u.includes('category=health'))).toBe(true);
    expect(urls.some((u) => u.includes('category=science'))).toBe(true);
    expect(urls.some((u) => u.includes('category=sports'))).toBe(true);
    expect(urls.some((u) => u.includes('category=entertainment'))).toBe(true);
  });

  it('deduplicates articles with the same URL across categories', async () => {
    const duplicate = makeArticle(1, 'general');
    const duplicateInTech = { ...makeArticle(1, 'technology'), url: duplicate.url };
    fetchMock
      .mockResolvedValueOnce(makeApiResponse([duplicate]))        // general
      .mockResolvedValue(makeApiResponse([duplicateInTech]));     // all other 6

    const thunk = fetchAggregatedNews();
    const promise = thunk(dispatch);
    jest.runAllTimers();
    await promise;

    const payload = dispatch.mock.calls[0][0].payload;
    const urls = payload.map((a) => a.url);
    const uniqueUrls = new Set(urls);
    expect(uniqueUrls.size).toBe(urls.length);
  });

  it('filters out articles with title "[Removed]"', async () => {
    const removed = { ...makeArticle(99), title: '[Removed]' };
    fetchMock.mockResolvedValue(makeApiResponse([removed, makeArticle(1)]));

    const thunk = fetchAggregatedNews();
    const promise = thunk(dispatch);
    jest.runAllTimers();
    await promise;

    const payload = dispatch.mock.calls[0][0].payload;
    expect(payload.every((a) => a.title !== '[Removed]')).toBe(true);
  });

  it('filters out articles with missing url', async () => {
    const noUrl = { title: 'No URL Article', url: '' };
    fetchMock.mockResolvedValue(makeApiResponse([noUrl, makeArticle(1)]));

    const thunk = fetchAggregatedNews();
    const promise = thunk(dispatch);
    jest.runAllTimers();
    await promise;

    const payload = dispatch.mock.calls[0][0].payload;
    expect(payload.every((a) => Boolean(a.url))).toBe(true);
  });

  it('assigns _id to every article in the payload', async () => {
    fetchMock.mockResolvedValue(makeApiResponse([makeArticle(1), makeArticle(2)]));

    const thunk = fetchAggregatedNews();
    const promise = thunk(dispatch);
    jest.runAllTimers();
    await promise;

    const payload = dispatch.mock.calls[0][0].payload;
    payload.forEach((article) => {
      expect(article._id).toMatch(/^article_/);
    });
  });

  it('returns an empty array when all fetches fail', async () => {
    fetchMock.mockRejectedValue(new Error('Network error'));

    const thunk = fetchAggregatedNews();
    const promise = thunk(dispatch);
    jest.runAllTimers();
    const result = await promise;

    expect(Array.isArray(result)).toBe(true);
    expect(result).toHaveLength(0);
  });

  it('still returns articles when only some categories fail', async () => {
    fetchMock
      .mockResolvedValueOnce(makeApiResponse([makeArticle(1)]))  // general succeeds
      .mockRejectedValue(new Error('Timeout'));                   // rest fail

    const thunk = fetchAggregatedNews();
    const promise = thunk(dispatch);
    jest.runAllTimers();
    const result = await promise;

    expect(result.length).toBeGreaterThan(0);
  });

  it('handles non-ok API status gracefully (returns empty for that category)', async () => {
    fetchMock
      .mockResolvedValueOnce(makeApiResponse([], 'error'))
      .mockResolvedValue(makeApiResponse([makeArticle(1)]));

    const thunk = fetchAggregatedNews();
    const promise = thunk(dispatch);
    jest.runAllTimers();
    const result = await promise;

    // Should still return articles from the 6 successful categories
    expect(result.length).toBeGreaterThan(0);
  });

  it('aborts fetches that exceed 8 seconds via AbortController', async () => {
    // Fetch rejects when the AbortController fires (simulates a real abort)
    fetchMock.mockImplementation(
      (_url, { signal }) =>
        new Promise((_res, reject) => {
          signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
        })
    );

    const thunk = fetchAggregatedNews();
    const resultPromise = thunk(dispatch);

    // Advance past the 8s timeout so abort timers fire
    jest.advanceTimersByTime(8001);
    // Flush the microtask queue so all .catch(() => []) handlers complete
    await Promise.resolve();
    await Promise.resolve();

    const result = await resultPromise;

    expect(Array.isArray(result)).toBe(true);
    expect(result).toHaveLength(0);
  }, 10_000);

  it('attaches the category field to each article', async () => {
    fetchMock
      .mockImplementation((url) => {
        const match = url.match(/category=(\w+)/);
        const cat = match ? match[1] : 'unknown';
        return makeApiResponse([makeArticle(1, cat)]);
      });

    const thunk = fetchAggregatedNews();
    const promise = thunk(dispatch);
    jest.runAllTimers();
    await promise;

    const payload = dispatch.mock.calls[0][0].payload;
    payload.forEach((a) => {
      expect(typeof a.category).toBe('string');
    });
  });
});
