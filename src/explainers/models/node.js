// The arithmetic behind the Node.js demos.

/* ---------- Four threads, many jobs ---------- */

// Every hash takes `long` ms, the small file read arrives last and takes `short`.
export const runPool = (hashes, threads, long = 100, short = 5) => {
  const free = Array(threads).fill(0);
  const jobs = Array.from({ length: hashes + 1 }, (_, i) => {
    const thread = free.indexOf(Math.min(...free));
    const start = free[thread];
    const end = start + (i === hashes ? short : long);
    free[thread] = end;
    return { i, thread, start, end, read: i === hashes };
  });
  return { jobs, end: Math.max(...free), wait: jobs[hashes].start };
};

/* ---------- A character cut in half ---------- */

export const cutText = (text, cut) => {
  const bytes = new TextEncoder().encode(text);
  const at = Math.min(cut, bytes.length);
  const [a, b] = [bytes.slice(0, at), bytes.slice(at)];
  const separate = new TextDecoder().decode(a) + new TextDecoder().decode(b);
  const decoder = new TextDecoder();
  const joined = decoder.decode(a, { stream: true }) + decoder.decode(b);
  return { bytes: Array.from(bytes), at, separate, joined };
};

/* ---------- A fast source and a slow destination ---------- */

export const copyFile = ({ read, write, wait, size = 240, limit = 1, step = 0.01 }) => {
  let [taken, saved, paused, peak, t] = [0, 0, false, 0, 0];
  const line = [0];
  while (saved < size - 1e-9) {
    if (!paused) taken = Math.min(size, taken + read * step);
    saved = Math.min(taken, saved + write * step);
    const held = taken - saved;
    peak = Math.max(peak, held);
    if (wait) paused = held >= limit ? true : paused && held > 0;
    t += step;
    if (Math.round(t / step) % 100 === 0) line.push(held);
  }
  line.push(0);
  return { line, peak, seconds: t };
};

/* ---------- One seat, two buyers ---------- */

export const SALE = { seats: 1, seen: {}, step: { Asha: 0, Ravi: 0 }, sold: [], log: [] };

export const buyStep = (s, who, atomic) => {
  const step = s.step[who];
  const done = (text, more) => ({ ...s, ...more, step: { ...s.step, [who]: more.at }, log: [...s.log, `${who}: ${text}`] });
  if (step === 2) return s;
  if (atomic) {
    return s.seats > 0
      ? done('takes a seat if there is one. Got it.', { at: 2, seats: s.seats - 1, sold: [...s.sold, who] })
      : done('takes a seat if there is one. None left.', { at: 2 });
  }
  if (step === 0) return done(`reads ${s.seats} left`, { at: s.seats > 0 ? 1 : 2, seen: { ...s.seen, [who]: s.seats } });
  const left = s.seen[who] - 1;
  return done(`saves ${left} left, gets a ticket`, { at: 2, seats: left, sold: [...s.sold, who] });
};

/* ---------- The slow few ---------- */

export const percentile = (values, p) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)];
};

// 100 requests: most take 20 ms, `slow` of them take 400.
export const requests = (slow) => Array.from({ length: 100 }, (_, i) => (i * 37) % 100 < slow ? 400 : 20);

export const pageHitsSlow = (slow, calls) => 1 - (1 - slow / 100) ** calls;
