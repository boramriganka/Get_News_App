import { linkTerms } from './linkTerms';

const links = (text, max) => linkTerms(text, max).filter((p) => typeof p === 'object');
const plain = (text) => linkTerms(text).map((p) => (typeof p === 'object' ? p.text : p)).join('');

it('links the first mention only and keeps the text intact', () => {
  const text = 'ChatGPT is down. Users of ChatGPT and other large language models noticed.';
  expect(links(text).map((l) => l.text)).toEqual(['ChatGPT', 'large language models']);
  expect(plain(text)).toBe(text);
});

it('leaves everyday words alone', () => {
  expect(links('An estate agent watched a Transformers film and moved the cursor.')).toEqual([]);
  expect(links('Investors react to the news.')).toEqual([]);
});

it('respects the limit and handles empty text', () => {
  expect(links('ChatGPT, LLMs and AI agents', 1)).toHaveLength(1);
  expect(linkTerms(undefined)).toEqual([]);
});
