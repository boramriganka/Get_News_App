import { arrivals, readAs } from '../../components/explainers/story/ListPieces';
import { Letters, World, applyEdit, compose, editBetween, inverse, lettersOf, moveCaret } from './sync';

const dice = (seed) => { let s = seed; return (n) => { s = (s * 48271) % 2147483647; return s % n; }; };
const LIST = 'Rohan\nMeera\nTutul\nAnjan\n';
const change = (r, t) => { const at = r(t.length + 1); return t.slice(0, at) + 'xyzw\n'.slice(r(5)).slice(0, r(4)) + t.slice(at + r(4)); };

it('two edits in one do the same as one after the other, and an edit can be taken back', () => {
  const r = dice(11);
  for (let i = 0; i < 1500; i += 1) {
    const a = change(r, LIST);
    const b = change(r, a);
    const [x, y] = [editBetween(LIST, a), editBetween(a, b)];
    expect(applyEdit(LIST, compose(x, y))).toBe(b);
    expect(applyEdit(a, inverse(x, LIST))).toBe(LIST);
  }
});

it('whatever two people type, with letters in the post and tunnels on the way, the lists end the same', () => {
  for (let seed = 1; seed <= 250; seed += 1) {
    const r = dice(seed * 77 + 5);
    const w = new World({ text: LIST, delay: () => 50 + r(900) });
    for (let i = 0; i < 40; i += 1) {
      const who = r(2);
      const what = r(12);
      if (what < 8) w.type(who, change(r, w.people[who].text));
      else if (what < 9) w.undo(who);
      else if (what < 11) w.setOnline(who, !w.people[who].online);
      w.step(r(400));
    }
    w.setOnline(0, true); w.setOnline(1, true);
    for (let i = 0; i < 400 && !w.quiet; i += 1) w.step(500);
    expect([seed, w.quiet]).toEqual([seed, true]);
    expect([seed, w.people[0].text]).toEqual([seed, w.server.text]);
    expect([seed, w.people[1].text]).toEqual([seed, w.server.text]);
    expect(w.at(w.version)).toBe(w.server.text);
  }
});

const both = (mode) => {
  const w = new World({ text: LIST, mode, auto: false, delay: (who) => (who ? 700 : 500) });
  w.type(0, `Jonak\n${LIST}`);
  w.type(1, LIST.replace('Tutul\n', ''));
  w.flush(0); w.flush(1);
  for (let i = 0; i < 20; i += 1) w.step(300);
  return w;
};

it('the story: a whole list loses Jonak, a raw edit loses Meera, a moved one loses nobody', () => {
  expect(both('whole').server.text).toBe('Rohan\nMeera\nAnjan\n');
  const raw = both('raw');
  expect(raw.server.text).toBe('Jonak\nRohan\nTutul\nAnjan\n');
  expect(raw.people[0].text).not.toBe(raw.people[1].text);
  const good = both('moved');
  expect(good.people.map((p) => p.text)).toEqual(Array(2).fill('Jonak\nRohan\nMeera\nAnjan\n'));
  expect(good.server.log[1].op[0] - good.server.log[1].asked[0]).toBe(6);
});

it('undo takes back what is yours and leaves the rest', () => {
  const run = (how) => {
    const w = new World({ text: LIST });
    w.type(0, `${LIST}Priya\n`); w.step(3000);
    w.type(1, `Cake!\n${w.people[1].text}`); w.step(3000);
    w[how](0); w.step(3000);
    return w.server.text;
  };
  expect(run('undo')).toBe(`Cake!\n${LIST}`);
  expect(run('undoAnybody')).toBe(`${LIST}Priya\n`);
});

it('a cursor stays with its letter', () => {
  expect(moveCaret(8, editBetween(LIST, `Jonak\n${LIST}`))).toBe(14);
  expect(moveCaret(2, editBetween(LIST, `${LIST}Priya\n`))).toBe(2);
  expect(moveCaret(14, editBetween(LIST, LIST.replace('Meera\n', '')))).toBe(8);
});

it('letters with names come out the same in any order', () => {
  const base = lettersOf('A', 1, 'start', 'Tea');
  const ops = [...base, ...lettersOf('A', 10, 'A3', ' at 5'), ...lettersOf('R', 10, 'A3', ' and cake'), { remove: 'A1' }, ...lettersOf('R', 30, 'start', 'S')];
  const r = dice(3);
  const read = (list) => { const l = new Letters(); list.forEach((o) => l.take(o)); return l.text; };
  const first = read(ops);
  expect(first).toContain(' at 5');
  expect(first).toContain(' and cake');
  for (let k = 0; k < 400; k += 1) {
    const mixed = [...ops];
    for (let i = mixed.length - 1; i > 0; i -= 1) { const j = r(i + 1); [mixed[i], mixed[j]] = [mixed[j], mixed[i]]; }
    expect(read(mixed)).toBe(first);
  }
});

it('keys that travel alone really arrive as nonsense', () => {
  expect(arrivals()).toHaveLength(9);
  expect(readAs(arrivals())).not.toBe('Aunt Lily');
  expect([...readAs(arrivals())].sort()).toEqual([...'Aunt Lily'].sort());
});
