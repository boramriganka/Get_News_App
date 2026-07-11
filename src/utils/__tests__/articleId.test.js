import { deriveArticleId } from '../articleId';

describe('deriveArticleId', () => {
  const makeArticle = (overrides = {}) => ({
    url: 'https://example.com/article/123',
    title: 'Test Article',
    source: { name: 'Example' },
    ...overrides,
  });

  it('returns a string starting with "article_"', () => {
    expect(deriveArticleId(makeArticle())).toMatch(/^article_/);
  });

  it('returns the same ID for the same URL (deterministic)', () => {
    const article = makeArticle();
    expect(deriveArticleId(article)).toBe(deriveArticleId(article));
  });

  it('returns the same ID when called twice with identical input', () => {
    const a1 = makeArticle({ url: 'https://techcrunch.com/news/openai' });
    const a2 = makeArticle({ url: 'https://techcrunch.com/news/openai' });
    expect(deriveArticleId(a1)).toBe(deriveArticleId(a2));
  });

  it('returns different IDs for different URLs', () => {
    const a1 = makeArticle({ url: 'https://example.com/article/1' });
    const a2 = makeArticle({ url: 'https://example.com/article/2' });
    expect(deriveArticleId(a1)).not.toBe(deriveArticleId(a2));
  });

  it('strips utm params before hashing — same ID with or without tracking', () => {
    const clean = makeArticle({ url: 'https://example.com/news' });
    const tracked = makeArticle({ url: 'https://example.com/news?utm_source=twitter' });
    expect(deriveArticleId(clean)).toBe(deriveArticleId(tracked));
  });

  it('falls back to title+source when url is missing', () => {
    const article = { title: 'Test Title', source: { name: 'Wired' } };
    const id = deriveArticleId(article);
    expect(id).toMatch(/^article_/);
  });

  it('two articles with same title but different sources get different IDs', () => {
    const a1 = { title: 'AI update', source: { name: 'The Verge' } };
    const a2 = { title: 'AI update', source: { name: 'Wired' } };
    expect(deriveArticleId(a1)).not.toBe(deriveArticleId(a2));
  });

  it('handles null article without throwing', () => {
    expect(() => deriveArticleId(null)).not.toThrow();
  });

  it('handles undefined article without throwing', () => {
    expect(() => deriveArticleId(undefined)).not.toThrow();
  });

  it('handles empty object without throwing', () => {
    expect(() => deriveArticleId({})).not.toThrow();
    expect(deriveArticleId({})).toMatch(/^article_/);
  });

  it('uses the link field as fallback when url is absent', () => {
    const withLink = { link: 'https://example.com/feed-item' };
    const withUrl  = { url:  'https://example.com/feed-item' };
    expect(deriveArticleId(withLink)).toBe(deriveArticleId(withUrl));
  });
});
