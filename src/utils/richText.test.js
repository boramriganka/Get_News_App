import { parseBlocks, parseInline } from './richText';

it('splits paragraphs, code blocks and inline code', () => {
  expect(parseBlocks('One `x`.\n\nTwo.\n\n```\nlet a = 1;\n\nlet b;\n```\n\nThree.')).toEqual([
    { type: 'p', parts: [{ text: 'One ' }, { code: 'x' }, { text: '.' }] },
    { type: 'p', parts: [{ text: 'Two.' }] },
    { type: 'code', text: 'let a = 1;\n\nlet b;' },
    { type: 'p', parts: [{ text: 'Three.' }] },
  ]);
});

it('leaves plain text and stray backticks alone', () => {
  expect(parseInline('no code')).toEqual([{ text: 'no code' }]);
  expect(parseInline('a ` b')).toEqual([{ text: 'a ` b' }]);
});

it('links to pages on this site only', () => {
  expect(parseInline('See [`this`](/explained/x), not [y](https://z.com).')).toEqual([
    { text: 'See ' }, { text: 'this', href: '/explained/x' }, { text: ', not [y](https://z.com).' },
  ]);
});
