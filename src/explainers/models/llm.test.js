import * as m from './llm';

it('sizes the KV cache of Llama 3 8B', () => {
  expect(m.kvBytesPerToken(m.LLAMA_8B)).toBe(128 * 1024);
  expect((m.kvBytesPerToken(m.LLAMA_8B) * 8192 * 32) / 2 ** 30).toBe(32);
});

it('runs every job fully, and continuous batching finishes sooner', () => {
  const fixed = m.schedule(m.JOBS, 4, false);
  const rolling = m.schedule(m.JOBS, 4, true);
  for (const { grid } of [fixed, rolling]) {
    m.JOBS.forEach((n, id) => expect(grid.flat().filter((x) => x === id)).toHaveLength(n));
  }
  expect(rolling.steps).toBeLessThan(fixed.steps);
  expect(rolling.used).toBeGreaterThan(fixed.used);
});

it('an outlier wipes out small weights unless scales are grouped', () => {
  const zeros = (g) => m.quantize(m.WEIGHTS, 4, g).filter((w) => w === 0).length;
  expect(zeros()).toBeGreaterThan(8);
  expect(zeros(4)).toBeLessThan(zeros() / 2);
});

it('titles rescue the refund answer, and the other questions work either way', () => {
  const place = ({ q, doc, line }, o) => m.search(q, o).findIndex((c) => c.doc === doc && c.lines[0] <= line && line <= c.lines[1]);
  expect(place(m.QUESTIONS[0], { titles: false })).toBeGreaterThan(0);
  expect(place(m.QUESTIONS[0], { titles: true })).toBe(0);
  for (const q of m.QUESTIONS.slice(1)) for (const titles of [true, false]) expect(place(q, { titles })).toBe(0);
});

it('counts LoRA parameters', () => {
  expect(m.lora(16, 'every linear layer').trainable / 1e6).toBeCloseTo(41.9, 1);
  expect(m.lora(16, 'every linear layer').full / 1e9).toBeCloseTo(128.5, 1);
});

it('each guard stops the thing it is for', () => {
  const off = { allow: false, ask: false, trace: false, once: false };
  expect(m.damage(off)).toEqual({ leaked: true, deleted: true, refunds: 2 });
  expect(m.damage({ ...off, trace: true }).leaked).toBe(false);
  expect(m.damage({ ...off, allow: true }).deleted).toBe(false);
  expect(m.damage({ ...off, once: true }).refunds).toBe(1);
});

it('scores judges and puts an interval on a change', () => {
  const vague = m.agreement(m.HUMAN, m.JUDGES['vague prompt']);
  const clear = m.agreement(m.HUMAN, m.JUDGES['clear rubric']);
  expect([vague.accuracy, vague.tn, vague.fp]).toEqual([0.8, 3, 4]);
  expect([clear.accuracy, clear.tn, clear.fp]).toEqual([0.9, 6, 1]);
  expect(m.difference(0.7, 0.73, 100).low).toBeLessThan(0);
  expect(m.difference(0.7, 0.73, 5000).low).toBeGreaterThan(0);
});

it('only filtering before the model reads keeps a secret', () => {
  expect(m.ask('eng', 'nowhere').leaked).toBe(true);
  expect(m.ask('eng', 'after the answer')).toMatchObject({ leaked: true, cited: [] });
  expect(m.ask('eng', 'after the search')).toMatchObject({ leaked: false, read: [] });
  expect(m.ask('eng', 'inside the search').read[0].id).toBe('levels');
  expect(m.ask('hr', 'inside the search').read[0].id).toBe('bands');
});

it('what you optimise decides what comes first', () => {
  expect(m.rank({ click: 1, minutes: 0, like: 0, hide: 0 })[0].title).toMatch(/not believe/);
  expect(m.rank({ click: 0, minutes: 1, like: 0, hide: 0 })[0].title).toMatch(/lecture/);
});

it('a cascade is cheaper, and a careless threshold costs answers', () => {
  const careless = m.cascade(0, 0);
  const careful = m.cascade(0.65, 0);
  expect(careless.cost).toBe(1);
  expect(careful.cost).toBeLessThan(m.ALWAYS_LARGE.cost * 0.75);
  expect(careful.right).toBeGreaterThan(careless.right + 0.05);
  expect(m.cascade(1, 0).cost).toBe(21);
});

it('waiting removes false alarms and adds delay', () => {
  const jumpy = m.pages(3, 1);
  const patient = m.pages(3, 4);
  expect(jumpy.falseAlarms).toBeGreaterThan(0);
  expect(patient.falseAlarms).toBe(0);
  expect(patient.delay).toBeGreaterThan(jumpy.delay);
});

it('an election always ends with five', () => {
  expect(m.election(300)).toEqual({ rounds: [{ from: 300, groups: 15, to: 75 }, { from: 75, groups: 4, to: 20 }, { from: 20, groups: 1, to: 5 }], calls: 20 });
  for (let n = 6; n <= 500; n += 1) expect(m.election(n).rounds.at(-1).to).toBe(5);
});
