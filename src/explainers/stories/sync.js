// Two phones, one list, and a post office between them. The real thing, small: every change
// carries the version it was made on, the server puts them in order, and whoever is late has
// their change moved along. Edits are lists of parts: keep n, delete -n, insert "text".
import { applyEdit, editBetween, transform } from '../models/apps';

export { applyEdit, editBetween };

/* ---------- Edits ---------- */

const push = (op, part) => {
  if (part === 0 || part === '') return op;
  const last = op[op.length - 1];
  if (typeof part === typeof last && (typeof part === 'string' || (part > 0) === (last > 0))) op[op.length - 1] = last + part;
  else op.push(part);
  return op;
};

// One edit that does what `a` and then `b` would do.
export const compose = (a, b) => {
  const [as, bs, out] = [[...a], [...b], []];
  while (as.length || bs.length) {
    const [x, y] = [as[0], bs[0]];
    if (typeof x === 'number' && x < 0) { push(out, x); as.shift(); continue; }
    if (typeof y === 'string') { push(out, y); bs.shift(); continue; }
    if (x === undefined) { push(out, y); bs.shift(); continue; }
    if (y === undefined) { push(out, x); as.shift(); continue; }
    const room = typeof x === 'string' ? x.length : x;
    const n = Math.min(room, Math.abs(y));
    if (typeof x === 'string') { if (y > 0) push(out, x.slice(0, n)); } else push(out, y > 0 ? n : -n);
    if (room === n) as.shift(); else as[0] = typeof x === 'string' ? x.slice(n) : x - n;
    if (Math.abs(y) === n) bs.shift(); else bs[0] = y - Math.sign(y) * n;
  }
  return out;
};

export const inverse = (op, before) => {
  let at = 0;
  return op.reduce((out, part) => {
    if (typeof part === 'string') return push(out, -part.length);
    if (part > 0) { at += part; return push(out, part); }
    const gone = before.slice(at, at - part);
    at -= part;
    return push(out, gone);
  }, []);
};

export const nothing = (op) => op.every((p) => typeof p === 'number' && p > 0);

// Where a cursor ends up when somebody else's edit goes in.
export const moveCaret = (at, op) => {
  let [from, to] = [0, at];
  op.forEach((part) => {
    if (typeof part === 'string') { if (from < at) to += part.length; } else if (part > 0) from += part;
    else { to -= Math.max(0, Math.min(at, from - part) - from); from -= part; }
  });
  return Math.max(0, to);
};

/* ---------- The world ---------- */

const person = (name, text) => ({ name, text, settled: text, version: 0, out: null, waiting: null, online: true, undo: [], since: 0 });

// `mode`: 'whole' sends the entire list, 'raw' sends edits and nobody moves them, 'moved' does it
// properly. `auto`: changes go out by themselves. `delay(from)`: how long a letter takes, in ms.
export class World {
  constructor({ text, mode = 'moved', auto = true, delay = () => 600, names = ['Asha', 'Ravi'] }) {
    Object.assign(this, { mode, auto, delay, start: text, now: 0, post: [], next: 1 });
    this.people = names.map((n) => person(n, text));
    this.server = { text, log: [], seen: {} };
  }

  get version() { return this.server.log.length; }

  get quiet() { return this.post.length === 0 && this.people.every((p) => !p.out && !p.waiting); }

  // Letters between one person and the server arrive in the order in which they were sent.
  send(letter) {
    const same = this.post.filter((l) => l.who === letter.who && l.way === letter.way).map((l) => l.due);
    const due = Math.max(this.now + this.delay(letter.who), ...same.map((d) => d + 1));
    this.post.push({ ...letter, key: this.next, left: this.now, due });
    this.next += 1;
  }

  type(who, text, { undoing = false } = {}) {
    const p = this.people[who];
    const op = editBetween(p.text, text);
    if (nothing(op)) return;
    const back = inverse(op, p.text);
    p.undo = p.undo.map((u) => transform(op, u)[1]);
    if (!undoing) p.undo.push(back);
    p.text = text;
    p.waiting = p.waiting ? compose(p.waiting, op) : op;
    p.since = this.now;
    if (this.auto) this.flush(who);
  }

  // At most one letter is out at a time. The rest waits until that one has been answered.
  flush(who) {
    const p = this.people[who];
    if (!p.online || p.out || !p.waiting) return;
    if (this.mode === 'whole') { this.send({ who, way: 'up', whole: p.text }); p.waiting = null; return; }
    p.out = { id: `${p.name}-${this.next}`, base: p.version, op: p.waiting };
    p.waiting = null;
    this.send({ who, way: 'up', ...p.out });
  }

  // Take back your own last change, wherever it has moved to.
  undo(who) {
    const p = this.people[who];
    const u = p.undo.pop();
    if (u) this.type(who, applyEdit(p.text, u), { undoing: true });
  }

  // What not to do: take back the last change, whoever made it.
  undoAnybody(who) {
    const { log } = this.server;
    if (!log.length) return;
    const { op, before } = log[log.length - 1];
    this.type(who, applyEdit(this.people[who].text, inverse(op, before)), { undoing: true });
  }

  setOnline(who, online) {
    const p = this.people[who];
    if (p.online === online) return;
    p.online = online;
    if (!online) { this.post = this.post.filter((l) => l.who !== who); return; }
    // "The last I have is version so and so": what was missed comes, then what is out goes again.
    if (this.mode === 'moved') this.send({ who, way: 'up', hello: p.version });
    if (p.out) this.send({ who, way: 'up', ...p.out, base: p.version, again: true });
    this.flush(who);
  }

  step(ms) {
    const until = this.now + ms;
    let changed = false;
    for (;;) {
      const due = this.post.filter((l) => l.due <= until).sort((a, b) => a.due - b.due || a.key - b.key)[0];
      if (!due) break;
      this.now = Math.max(this.now, due.due);
      this.post.splice(this.post.indexOf(due), 1);
      if (due.way === 'up') this.atServer(due); else this.atPhone(due);
      changed = true;
    }
    this.now = until;
    return changed;
  }

  tell(who, letter) { if (this.people[who].online) this.send({ who, way: 'down', ...letter }); }

  atServer({ who, id, base, op, whole, hello }) {
    const s = this.server;
    if (whole !== undefined) { s.text = whole; s.log.push({ who, whole }); this.people.forEach((p, i) => { if (i !== who) this.tell(i, { whole }); }); return; }
    if (hello !== undefined) { s.log.slice(hello).forEach((e, i) => this.tell(who, { version: hello + i + 1, op: e.op, mine: e.id && e.who === who ? e.id : null })); return; }
    if (s.seen[id]) return; // it came twice: the answer is already on its way with the rest
    const late = this.mode === 'moved' ? s.log.slice(base) : [];
    const moved = late.reduce((o, e) => transform(e.op, o)[1], op);
    const before = s.text;
    s.text = applyEdit(s.text, moved);
    s.log.push({ who, id, op: moved, asked: op, base, before });
    s.seen[id] = true;
    this.people.forEach((p, i) => this.tell(i, { version: s.log.length, op: moved, mine: i === who ? id : null }));
  }

  atPhone({ who, whole, version, op, mine }) {
    const p = this.people[who];
    if (whole !== undefined) { p.text = whole; p.settled = whole; return; }
    if (this.mode === 'raw') { if (mine) p.out = null; else p.text = applyEdit(p.text, op); return; }
    if (version !== p.version + 1) return;
    p.version = version;
    p.settled = applyEdit(p.settled, op);
    if (mine) { p.out = null; if (this.auto) this.flush(who); return; }
    let theirs = op;
    if (p.out) { const [t, o] = transform(theirs, p.out.op); theirs = t; p.out = { ...p.out, op: o, base: version }; }
    if (p.waiting) { const [t, w] = transform(theirs, p.waiting); theirs = t; p.waiting = w; }
    p.undo = p.undo.map((u) => transform(theirs, u)[1]);
    p.text = applyEdit(p.text, theirs);
  }

  // The list as it was at a version, from the first line of the log to that one.
  at(version) { return this.server.log.slice(0, version).reduce((t, e) => applyEdit(t, e.op), this.start); }
}

/* ---------- Letters with names of their own ---------- */

// No server and no positions. Every letter has a name, and says which one it came after.
export class Letters {
  constructor() { this.all = [{ id: 'start', gone: true }]; this.later = []; }

  get text() { return this.all.filter((l) => !l.gone).map((l) => l.is).join(''); }

  take(op) {
    if (!this.put(op)) { this.later.push(op); return; }
    for (let again = true; again;) {
      again = false;
      // eslint-disable-next-line no-loop-func
      this.later = this.later.filter((o) => { if (this.put(o)) { again = true; return false; } return true; });
    }
  }

  put({ add, is, after, remove }) {
    if (remove) { const l = this.all.find((x) => x.id === remove); if (!l) return false; l.gone = true; return true; }
    if (this.all.some((x) => x.id === add)) return true;
    let i = this.all.findIndex((x) => x.id === after);
    if (i < 0) return false;
    // several came after the same letter: the higher name stands first, on every phone
    const under = new Set([after]);
    i += 1;
    while (i < this.all.length && (under.has(this.all[i].after) ? this.all[i].after !== after || higher(this.all[i].id, add) : false)) { under.add(this.all[i].id); i += 1; }
    this.all.splice(i, 0, { id: add, is, after });
    return true;
  }
}

const higher = (a, b) => { const [x, y] = [a, b].map((s) => [Number(s.slice(1)), s[0]]); return x[0] !== y[0] ? x[0] > y[0] : x[1] > y[1]; };

// What somebody typed after a letter, as things to post.
export const lettersOf = (who, from, after, word) => {
  let last = after;
  return [...word].map((is, i) => { const add = `${who}${from + i}`; const op = { add, is, after: last }; last = add; return op; });
};
