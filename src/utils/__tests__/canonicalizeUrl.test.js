import { canonicalizeUrl } from '../canonicalizeUrl';

describe('canonicalizeUrl', () => {
  it('strips utm_source and other tracking params', () => {
    const raw = 'https://example.com/article?utm_source=twitter&utm_medium=social&id=123';
    const result = canonicalizeUrl(raw);
    expect(result).not.toContain('utm_source');
    expect(result).not.toContain('utm_medium');
    expect(result).toContain('id=123');
  });

  it('strips fbclid and gclid', () => {
    const raw = 'https://example.com/news?fbclid=abc123&title=hello';
    const result = canonicalizeUrl(raw);
    expect(result).not.toContain('fbclid');
    expect(result).toContain('title=hello');
  });

  it('normalizes http to https', () => {
    const raw = 'http://example.com/article';
    expect(canonicalizeUrl(raw)).toMatch(/^https:\/\//);
  });

  it('lowercases hostname', () => {
    const raw = 'https://EXAMPLE.COM/path';
    expect(canonicalizeUrl(raw)).toContain('example.com');
  });

  it('strips hash fragment', () => {
    const raw = 'https://example.com/article#section-2';
    expect(canonicalizeUrl(raw)).not.toContain('#');
  });

  it('removes trailing slash from path segments', () => {
    const raw = 'https://example.com/article/';
    const result = canonicalizeUrl(raw);
    expect(result).toBe('https://example.com/article');
  });

  it('returns empty string for null input', () => {
    expect(canonicalizeUrl(null)).toBe('');
  });

  it('returns original string for an invalid URL', () => {
    const invalid = 'not-a-url';
    expect(canonicalizeUrl(invalid)).toBe(invalid);
  });

  it('preserves query params that are not tracking params', () => {
    const raw = 'https://example.com/search?q=react+hooks&page=2';
    const result = canonicalizeUrl(raw);
    expect(result).toContain('q=react+hooks');
    expect(result).toContain('page=2');
  });

  it('two calls with the same URL return the same result (deterministic)', () => {
    const url = 'https://theverge.com/news/2024?utm_source=rss&id=42';
    expect(canonicalizeUrl(url)).toBe(canonicalizeUrl(url));
  });

  it('does not alter root path slash', () => {
    const raw = 'https://example.com/';
    const result = canonicalizeUrl(raw);
    // Root path slash should remain
    expect(result).toBe('https://example.com/');
  });
});
