// Byte-pair encoding, small enough to watch. Works on characters where real
// tokenizers work on bytes; everything else is the real algorithm.

export const CORPUS = `the cat sat on the mat and then the other cat sat there.
this is the thing about tokens: the model never sees the letters.
they are counting, adding, reading and thinking about the weather.
the reader is reading the longest string in the oldest theory.
running, jumping, singing, asking: another ending, another morning.`;

const words = (text) => text.match(/\s?[^\s]+|\s+/g) || [];

const pairKey = (a, b) => `${a}\u0000${b}`;

const mergePair = (symbols, a, b) => {
  const out = [];
  for (let i = 0; i < symbols.length; i += 1) {
    if (symbols[i] === a && symbols[i + 1] === b) { out.push(a + b); i += 1; } else out.push(symbols[i]);
  }
  return out;
};

// Learn up to `limit` merges: glue the most common neighbours, count again.
export function train(text, limit) {
  let split = words(text).map((w) => [...w]);
  const merges = [];
  while (merges.length < limit) {
    const counts = new Map();
    for (const s of split) {
      for (let i = 0; i < s.length - 1; i += 1) {
        const k = pairKey(s[i], s[i + 1]);
        counts.set(k, (counts.get(k) || 0) + 1);
      }
    }
    let best = null;
    for (const [k, n] of counts) if (n > 1 && (!best || n > best.n)) best = { k, n };
    if (!best) break;
    const [a, b] = best.k.split('\u0000');
    merges.push({ a, b, count: best.n });
    split = split.map((s) => mergePair(s, a, b));
  }
  return merges;
}

// Replay the merges in the order they were learned. Order decides, not length.
export function encode(text, merges) {
  return words(text).flatMap((w) =>
    merges.reduce((symbols, { a, b }) => (symbols.length > 1 ? mergePair(symbols, a, b) : symbols), [...w]));
}
