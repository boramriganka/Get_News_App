import React, { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import styled from 'styled-components';
import { Letters, World, editBetween, lettersOf, moveCaret } from '../../../explainers/stories/sync';
import { Btn, Range, Row } from '../interactives/kit';

const noTransient = { shouldForwardProp: (p) => !p.startsWith('$') };

export const LIST = 'Rohan\nMeera\nTutul\nAnjan\n';
const WITH_JONAK = `Jonak\n${LIST}`;
const NO_TUTUL = LIST.replace('Tutul\n', '');
const HERS = '#e9b949';
const HIS = '#94bcd4';

/* ---------- Two phones and the way between them ---------- */

const Pair = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 330px));
  justify-content: space-between;
  gap: 14px;
`;

const Phone = styled.div.withConfig(noTransient)`
  padding: 12px;
  border: 2px solid ${({ $c }) => $c};
  border-radius: 26px;
  background: #0b0a08;
  transition: opacity 0.3s;

  header { display: flex; justify-content: space-between; gap: 8px; padding: 2px 6px 10px; font: 560 15px/1.3 var(--font-sans); }
  header small { font-weight: 420; color: #b3aa99; }

  textarea {
    display: block;
    width: 100%;
    height: 232px;
    padding: 12px;
    resize: none;
    border: 0;
    border-radius: 14px;
    background: ${({ $dark }) => ($dark ? '#cfc8ba' : '#f6f1e7')};
    color: #16140f;
    font: 400 21px/1.42 var(--font-read);
  }
  textarea:focus-visible { outline: 3px solid ${({ $c }) => $c}; outline-offset: 2px; }

  p { min-height: 2.8em; margin-top: 9px; padding-inline: 6px; font: 450 14px/1.4 var(--font-sans); color: #cfc7b7; }
  @media (max-width: 640px) { padding: 8px; border-radius: 20px; textarea { height: 206px; padding: 9px; font-size: 18px; } header { display: block; } header small { display: block; } }
`;

const Road = styled.div`
  position: relative;
  height: 62px;
  margin: 16px 0 4px;

  &::before { content: ''; position: absolute; left: 0; right: 0; top: 30px; border-top: 2px dashed #57503f; }
  > b {
    z-index: 1;
    position: absolute; left: 50%; top: 8px; transform: translateX(-50%);
    padding: 11px 14px; background: #f1ece2; color: #16140f; font: 560 15px/1.4 var(--font-sans); white-space: nowrap;
  }
  > i {
    position: absolute; top: 19px; width: 34px; height: 23px; margin-left: -17px;
    border: 2px solid #16140f; box-shadow: 0 0 0 1.5px currentColor;
    background: linear-gradient(32deg, transparent 49%, #16140f 49% 53%, transparent 53%), linear-gradient(-32deg, transparent 49%, #16140f 49% 53%, transparent 53%), currentColor;
  }
`;

const Say = styled.p`
  min-height: 3em;
  max-width: 62ch;
  font: 400 clamp(18px, 1.5vw, 21px)/1.5 var(--font-read);
`;

const Tools = styled.div`
  display: grid;
  gap: 14px;
  padding-top: 18px;
`;

// The browser throws the cursor to the end when a text changes from outside. This puts it back
// where the same letter is now.
const Paper = ({ text, onText, label, disabled }) => {
  const ref = useRef(null);
  const last = useRef({ text, at: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (last.current.text !== text && document.activeElement === el) {
      const at = moveCaret(last.current.at, editBetween(last.current.text, text));
      el.setSelectionRange(at, at);
      last.current.at = at;
    }
    last.current.text = text;
  }, [text]);
  const note = (e) => { last.current.at = e.target.selectionStart; };
  return (
    <textarea
      ref={ref} value={text} aria-label={label} spellCheck={false} disabled={disabled} maxLength={400}
      onSelect={note} onClick={note} onKeyUp={note}
      onChange={(e) => { last.current = { text: e.target.value, at: e.target.selectionStart }; onText(e.target.value); }}
    />
  );
};

// Keeps a world going while it is on the screen, and draws it again when something moves.
const useWorld = (make) => {
  const [, redraw] = useReducer((x) => x + 1, 0);
  const box = useRef(null);
  const world = useRef(null);
  if (!world.current) world.current = make();
  useEffect(() => {
    let id = 0;
    let last = 0;
    let seen = false;
    const tick = (t) => {
      const w = world.current;
      const moving = w.post.length > 0;
      if (last) w.step(Math.min(60, t - last));
      last = t;
      if (moving || w.dirty) { w.dirty = false; redraw(); }
      id = requestAnimationFrame(tick);
    };
    const eye = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(id);
      last = 0;
      seen = e.isIntersecting;
      if (seen) id = requestAnimationFrame(tick);
    });
    eye.observe(box.current);
    return () => { cancelAnimationFrame(id); eye.disconnect(); };
  }, []);
  const act = (f) => { f(world.current); redraw(); };
  const again = () => { world.current = make(); redraw(); };
  return { box, world: world.current, act, again };
};

const how = (p) => {
  if (!p.online) return p.waiting || p.out ? 'In a tunnel. Your changes are kept on this phone.' : 'In a tunnel.';
  if (p.out && p.waiting) return 'Sending. More is waiting its turn.';
  if (p.out) return 'Sending.';
  if (p.waiting) return 'Not sent yet.';
  return 'Saved.';
};

const Phones = ({ world, act, where = ['on the train', 'at home'], notes, locked }) => (
  <>
    <Pair>
      {world.people.map((p, i) => (
        <Phone key={p.name} $c={i ? HIS : HERS} $dark={!p.online}>
          <header>{p.name}<small>{where[i]}</small></header>
          <Paper text={p.text} label={`${p.name}'s list`} disabled={locked} onText={(t) => act((w) => w.type(i, t))} />
          <p aria-live="polite">{notes ? notes[i] : how(p)}</p>
        </Phone>
      ))}
    </Pair>
    <Road aria-hidden="true">
      <b>{world.mode === 'moved' ? `Version ${world.version}` : 'Server'}</b>
      {world.post.map((l) => {
        const k = Math.min(1, Math.max(0, (world.now - l.left) / (l.due - l.left)));
        const out = l.way === 'up' ? k : 1 - k;
        return <i key={l.key} style={{ color: l.who ? HIS : HERS, left: `${l.who ? 96 - out * 34 : 4 + out * 34}%` }} />;
      })}
    </Road>
  </>
);

/* ---------- 1 and 2: both press send ---------- */

const sameSecond = (mode) => () => {
  const w = new World({ text: LIST, mode, auto: false, delay: (who) => (who ? 1500 : 1100) });
  w.type(0, WITH_JONAK);
  w.type(1, NO_TUTUL);
  return w;
};

const BothSend = ({ mode, before, after }) => {
  const { box, world, act, again } = useWorld(sameSecond(mode));
  const [sent, setSent] = useState(false);
  const done = sent && world.post.length === 0;
  return (
    <div ref={box}>
      <Phones world={world} act={act} notes={sent ? ['Sent.', 'Sent.'] : ['Added Jonak at the top.', 'Took Tutul off. He is in Toronto that week.']} locked />
      <Tools>
        <Row>
          {!sent
            ? <Btn type="button" $on onClick={() => { act((w) => { w.flush(0); w.flush(1); }); setSent(true); }}>Both press Send</Btn>
            : <Btn type="button" disabled={!done} onClick={() => { again(); setSent(false); }}>Again</Btn>}
        </Row>
        <Say aria-live="polite">{done ? after : before}</Say>
      </Tools>
    </div>
  );
};

const WholeList = () => (
  <BothSend mode="whole" before="It is 11:40. Asha adds Jonak. In the same second Ravi takes Tutul off the list." after="Look for Jonak. Ravi’s list arrived last, and it had never heard of him. Nobody deleted him. He just is not invited." />
);
const RawEdit = () => (
  <BothSend mode="raw" before="This time each phone sends only what it did. Asha: “put Jonak at the start”. Ravi: “take away letters 13 to 18”." after="Now it is Meera who is gone, and Tutul, who cannot come, is invited. And the two phones do not even agree with each other." />
);

/* ---------- 3: put it right by hand ---------- */

const Letter = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px 3px;
  max-width: 760px;

  span {
    min-width: 25px; padding: 5px 3px; text-align: center;
    background: #f1ece2; color: #16140f;
    font: 480 19px/1.3 var(--font-mono);
  }
  span[data-new='true'] { background: ${HERS}; }
  span[data-hit='true'] { background: #a8331f; color: #fff8ef; text-decoration: line-through; }
  hr { flex-basis: 100%; height: 0; margin: 0; border: 0; }
  @media (max-width: 640px) { span { min-width: 21px; font-size: 17px; } }
`;

const Nudge = () => {
  const [by, setBy] = useState(0);
  const from = 12 + by;
  const gone = WITH_JONAK.slice(from, from + 6);
  const left = WITH_JONAK.slice(0, from) + WITH_JONAK.slice(from + 6);
  const right = gone === 'Tutul\n';
  return (
    <>
      <Letter role="img" aria-label={`Ravi's change now takes away: ${gone.replace(/\n/g, ' line break ')}`}>
        {[...WITH_JONAK].map((c, i) => (
          <React.Fragment key={i}>
            <span data-new={i < 6} data-hit={i >= from && i < from + 6}>{c === '\n' ? '↵' : c}</span>
            {c === '\n' && <hr />}
          </React.Fragment>
        ))}
      </Letter>
      <Tools>
        <Row>
          <span>Move Ravi’s change</span>
          <Range min="-6" max="18" value={by} onChange={(e) => setBy(Number(e.target.value))} aria-label="How many letters to the right" />
          <output>{by === 0 ? 'not at all' : `${Math.abs(by)} ${by > 0 ? 'to the right' : 'to the left'}`}</output>
        </Row>
        <Say aria-live="polite">
          {right ? 'There. Six. That is how long “Jonak” and its line break are, and they went in before Ravi’s place. You have just done operational transformation by hand.'
            : by === 0 ? 'Letters 13 to 18. When Ravi pressed the button, that was Tutul. Slide it until it is Tutul again.'
              : `The list would now read: ${left.trim().split('\n').join(', ')}.`}
        </Say>
      </Tools>
    </>
  );
};

/* ---------- 4: the real thing ---------- */

const Together = () => {
  const { box, world, act, again } = useWorld(() => new World({ text: LIST, delay: () => 700 + Math.random() * 500 }));
  return (
    <div ref={box}>
      <Phones world={world} act={act} />
      <Tools>
        <Row>
          <Btn type="button" $on onClick={() => act((w) => { w.type(0, `Jonak\n${w.people[0].text}`); w.type(1, w.people[1].text.replace('Tutul\n', '')); })}>Do 11:40 again</Btn>
          <Btn type="button" onClick={again}>Start over</Btn>
        </Row>
        <Say aria-live="polite">{world.version === 0 ? 'Type on both phones. Really. Be as rude to it as you like.' : world.quiet ? (world.people[0].text === world.people[1].text ? `Version ${world.version}. Same list on both phones.` : '') : 'Envelopes are on their way.'}</Say>
      </Tools>
    </div>
  );
};

/* ---------- 5: the tunnel ---------- */

const Tunnel = () => {
  const { box, world, act, again } = useWorld(() => new World({ text: LIST, delay: () => 650 }));
  const [asha, ravi] = world.people;
  const been = useRef(false);
  if (!asha.online) been.current = true;
  return (
    <div ref={box}>
      <Phones world={world} act={act} where={[asha.online ? 'on the train' : 'in the tunnel', 'at home']} />
      <Tools>
        <Row>
          <Btn type="button" $on={asha.online} aria-pressed={!asha.online} onClick={() => act((w) => w.setOnline(0, !w.people[0].online))}>{asha.online ? 'The train goes into the tunnel' : 'Out of the tunnel'}</Btn>
          <Btn type="button" disabled={asha.online} onClick={() => act((w) => { w.type(0, `${w.people[0].text}Priya\nAunt Lily\n`); w.type(1, w.people[1].text.replace('Rohan', 'Rohan and Dia')); })}>Both keep writing</Btn>
          <Btn type="button" onClick={() => { been.current = false; again(); }}>Start over</Btn>
        </Row>
        <Say aria-live="polite">
          {!asha.online ? (asha.text === ravi.text ? 'No signal. Her phone does not mind. Let them both write something.' : 'Two different lists now, and both of them are fine with that. Come out when you like.')
            : been.current && world.quiet ? 'She said: the last I have is that version. She got what she had missed, her own changes were moved along, and out they went.'
              : 'Send her into the tunnel.'}
        </Say>
      </Tools>
    </div>
  );
};

/* ---------- 6: one letter at a time ---------- */

const Mail = styled.div`
  display: grid;
  gap: 16px;
  font: 480 17px/1.4 var(--font-sans);
  strong { display: block; min-height: 1.3em; font: 400 clamp(38px, 6vw, 72px)/1.2 var(--font-serif); letter-spacing: -0.02em; }
  strong[data-wrong='true'] { color: ${({ theme }) => theme.accent}; }
  small { font: 450 15px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
`;

const NAME = 'Aunt Lily';
const LATE = [1500, 1400, 900, 1250, 300, 950, 200, 640, 60];
// What Ravi reads when every key travels alone: each goes to its place, or to the end if the
// text is not that long yet.
export const arrivals = (t = Infinity) => [...NAME].map((c, i) => ({ c, i, at: i * 110 + LATE[i] })).sort((a, b) => a.at - b.at || a.i - b.i).filter((a) => a.at <= t);
export const readAs = (list) => list.reduce((s, a) => { const at = Math.min(a.i, s.length); return s.slice(0, at) + a.c + s.slice(at); }, '');

const OneAtATime = () => {
  const [one, setOne] = useState(false);
  const [t, setT] = useState(null);
  // one envelope out: "A" first, then what has been typed in the meantime, and so on
  const batches = useMemo(() => {
    const out = [];
    let free = 0;
    let done = 0;
    while (done < NAME.length) {
      const leaves = Math.max(free, done * 110);
      const n = Math.max(done + 1, Math.min(NAME.length, Math.floor(leaves / 110) + 1));
      out.push({ text: NAME.slice(done, n), at: leaves + 700 });
      done = n;
      free = leaves + 1100;
    }
    return out;
  }, []);
  const end = one ? batches[batches.length - 1].at : arrivals().pop().at;

  useEffect(() => {
    if (t === null || t > end + 60) return undefined;
    const id = setTimeout(() => setT((x) => x + 50), 50);
    return () => clearTimeout(id);
  }, [t, end]);

  const typed = t === null ? '' : NAME.slice(0, Math.min(NAME.length, Math.floor(t / 110) + 1));
  const there = t === null ? '' : one
    ? batches.filter((b) => b.at <= t).map((b) => b.text).join('')
    : readAs(arrivals(t));
  const over = t !== null && t > end;
  return (
    <>
      <Mail>
        <div><small>Asha types</small><strong>{typed || '\u00a0'}</strong></div>
        <div><small>Ravi reads</small><strong data-wrong={over && there !== NAME} aria-live="polite">{there || '\u00a0'}</strong></div>
      </Mail>
      <Tools>
        <Row role="group" aria-label="When something is sent">
          <span>Send</span>
          <Btn type="button" $on={!one} aria-pressed={!one} onClick={() => { setOne(false); setT(null); }}>every key at once</Btn>
          <Btn type="button" $on={one} aria-pressed={one} onClick={() => { setOne(true); setT(null); }}>one envelope, then wait for the answer</Btn>
        </Row>
        <Row><Btn type="button" $on={t === null || over} disabled={t !== null && !over} onClick={() => setT(0)}>Type “Aunt Lily”</Btn></Row>
        <Say aria-live="polite">{!over ? (t === null ? 'The signal on the train comes and goes. Some envelopes are quick and some are not.' : '') : one ? `${batches.length} envelopes and not nine, and each one waited for the one before: ${batches.map((b) => `“${b.text}”`).join(', ')}.` : `Nine envelopes overtook each other. Who is “${there}”?`}</Say>
      </Tools>
    </>
  );
};

/* ---------- 7: undo ---------- */

const Undo = () => {
  const make = () => {
    const w = new World({ text: LIST, delay: () => 500 });
    w.type(0, `${LIST}Priya\n`);
    w.step(3000);
    w.type(1, `Cake!\n${w.people[1].text}`);
    w.step(3000);
    return w;
  };
  const { box, world, act, again } = useWorld(make);
  const [did, setDid] = useState(null);
  return (
    <div ref={box}>
      <Phones world={world} act={act} notes={did ? null : ['Wrote “Priya”. Wrong Priya.', 'Wrote “Cake!” just after that.']} />
      <Tools>
        <Row>
          <span>Asha presses undo. It takes back</span>
          <Btn type="button" disabled={!!did} $on={did === 'any'} onClick={() => { act((w) => w.undoAnybody(0)); setDid('any'); }}>the last change</Btn>
          <Btn type="button" disabled={!!did} $on={did === 'own'} onClick={() => { act((w) => w.undo(0)); setDid('own'); }}>her last change</Btn>
          {did && <Btn type="button" onClick={() => { again(); setDid(null); }}>Again</Btn>}
        </Row>
        <Say aria-live="polite">{did === 'any' ? 'Ravi watches his cake disappear. Priya is still coming.' : did === 'own' ? 'Priya goes. The cake stays, although it was written later and further up.' : 'Which one should go?'}</Say>
      </Tools>
    </div>
  );
};

/* ---------- 8: the book ---------- */

const Lines = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
  font: 450 16px/1.4 var(--font-sans);
  li { display: grid; grid-template-columns: 34px 62px minmax(0, 1fr); gap: 8px; padding: 9px 0; border-top: 1px solid ${({ theme }) => theme.border}; }
  li[data-off='true'] { opacity: 0.7; text-decoration: line-through; text-decoration-thickness: 1px; }
`;

const Page = styled.pre`
  min-height: 268px;
  margin: 0;
  padding: 16px 18px;
  background: #f6f1e7;
  color: #16140f;
  font: 400 21px/1.42 var(--font-read);
  white-space: pre-wrap;
`;

const Split = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 28px;
  @media (max-width: 760px) { grid-template-columns: minmax(0, 1fr); }
`;

const DAY = [
  [0, 'added Jonak', (t) => `Jonak\n${t}`],
  [1, 'took Tutul off', (t) => t.replace('Tutul\n', '')],
  [0, 'added Priya and Aunt Lily', (t) => `${t}Priya\nAunt Lily\n`],
  [1, 'Rohan brings Dia', (t) => t.replace('Rohan', 'Rohan and Dia')],
  [1, 'wrote “Cake!” at the top', (t) => `Cake!\n${t}`],
  [0, 'took Priya off again', (t) => t.replace('Priya\n', '')],
];

const Book = () => {
  const world = useMemo(() => { const w = new World({ text: LIST, delay: () => 10 }); DAY.forEach(([who, , f]) => { w.type(who, f(w.people[who].text)); w.step(200); }); return w; }, []);
  const [v, setV] = useState(world.version);
  return (
    <>
      <Split>
        <Lines>
          {DAY.map(([who, what], i) => <li key={what} data-off={i >= v}><span>{i + 1}</span><b style={{ color: who ? HIS : HERS }}>{who ? 'Ravi' : 'Asha'}</b><span>{what}</span></li>)}
        </Lines>
        <Page aria-live="polite" aria-label={`The list at version ${v}`}>{world.at(v)}</Page>
      </Split>
      <Tools>
        <Row><span>Go back to version</span><Range min="0" max={world.version} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Version" /><output>{v}</output></Row>
      </Tools>
    </>
  );
};

/* ---------- 9: letters with names ---------- */

const Names = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-height: 74px;
  span { min-width: 34px; padding: 6px 5px 4px; background: #f1ece2; color: #16140f; text-align: center; font: 400 27px/1.1 var(--font-serif); }
  small { display: block; margin-top: 4px; font: 480 12px/1.2 var(--font-mono); color: #645e52; }
  span[data-who='A'] { background: ${HERS}; }
  span[data-who='R'] { background: ${HIS}; }
`;

const NoServer = () => {
  const things = useMemo(() => {
    const word = lettersOf('L', 1, 'start', 'Tea');
    return [{ who: 'L', say: 'Tea', ops: word }, { who: 'A', say: '“ at five”, after L3', ops: lettersOf('A', 1, 'L3', ' at five') }, { who: 'R', say: '“Sweet ”, at the start', ops: lettersOf('R', 1, 'start', 'Sweet ') }, { who: 'A', say: 'take away L1', ops: [{ remove: 'L1' }] }, { who: 'R', say: '“t”, at the start of the word', ops: [{ add: 'R20', is: 't', after: 'R6' }] }];
  }, []);
  const [order, setOrder] = useState([0, 1, 2, 3, 4]);
  const [times, setTimes] = useState(0);
  const letters = useMemo(() => { const l = new Letters(); order.forEach((i) => things[i].ops.forEach((o) => l.take(o))); return l; }, [order, things]);
  const shuffle = () => {
    let next = order;
    while (next.join() === order.join()) next = [...order].map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
    setOrder(next);
    setTimes(times + 1);
  };
  return (
    <>
      <Names role="img" aria-label={`The text reads: ${letters.text}`}>
        {letters.all.filter((l) => !l.gone).map((l) => <span key={l.id} data-who={l.id[0]}>{l.is === ' ' ? '\u00a0' : l.is}<small>{l.id}</small></span>)}
      </Names>
      <Lines style={{ marginTop: 22 }}>
        {order.map((i, n) => <li key={i}><span>{n + 1}.</span><b style={{ color: things[i].who === 'A' ? HERS : things[i].who === 'R' ? HIS : '#f1ece2' }}>{{ A: 'Asha', R: 'Ravi', L: 'Before' }[things[i].who]}</b><span>{things[i].say}</span></li>)}
      </Lines>
      <Tools>
        <Row><Btn type="button" $on onClick={shuffle}>Let them arrive in another order</Btn></Row>
        <Say aria-live="polite">{times === 0 ? 'Five messages, straight from phone to phone. The number under each letter of the text is its name, and it keeps it for life.' : `${times} ${times === 1 ? 'time' : 'times'} now. The text does not care.`}</Say>
      </Tools>
    </>
  );
};

/* ---------- The end: break it ---------- */

const GUESTS = ['Bina', 'Dr. Das', 'Lakhi', 'Tom', 'Cake!', 'Uncle B.', 'Neha', 'the band', 'Minu', 'Arif'];
const BreakIt = () => {
  const { box, world, act, again } = useWorld(() => new World({ text: LIST, delay: () => 200 + Math.random() * 1300 }));
  const [mad, setMad] = useState(0);
  const count = useRef(0);
  const latest = useRef(act);
  latest.current = act;

  useEffect(() => {
    if (!mad) return undefined;
    const id = setTimeout(() => {
      latest.current((w) => {
        [0, 1].forEach((i) => {
          const p = w.people[i];
          if (mad === 1) { w.setOnline(i, true); return; }
          const lines = p.text.split('\n').filter(Boolean);
          const at = Math.floor(Math.random() * (lines.length + 1));
          const dice = Math.random();
          if (dice < 0.62 && lines.length < 9) lines.splice(at, 0, GUESTS[Math.floor(Math.random() * GUESTS.length)]);
          else if (dice < 0.9 && lines.length > 2) lines.splice(Math.min(at, lines.length - 1), 1);
          else w.setOnline(i, !p.online);
          w.type(i, lines.length ? `${lines.join('\n')}\n` : '');
          count.current += 1;
        });
      });
      setMad(mad - 1);
    }, 190);
    return () => clearTimeout(id);
  }, [mad]);

  const same = world.people[0].text === world.people[1].text;
  return (
    <div ref={box}>
      <Phones world={world} act={act} where={world.people.map((p) => (p.online ? 'connected' : 'no signal'))} />
      <Tools>
        <Row>
          <Btn type="button" $on disabled={mad > 0} onClick={() => { count.current = 0; setMad(48); }}>Let them both go mad</Btn>
          {world.people.map((p, i) => <Btn key={p.name} type="button" disabled={mad > 0} aria-pressed={!p.online} onClick={() => act((w) => w.setOnline(i, !w.people[i].online))}>{p.online ? `Cut ${p.name} off` : `Connect ${p.name}`}</Btn>)}
          <Btn type="button" disabled={mad > 0} onClick={() => act((w) => w.undo(0))}>Asha: undo</Btn>
          <Btn type="button" disabled={mad > 0} onClick={() => act((w) => w.undo(1))}>Ravi: undo</Btn>
          <Btn type="button" disabled={mad > 0} onClick={() => { count.current = 0; again(); }}>Clean list</Btn>
        </Row>
        <Say aria-live="polite">
          {mad > 0 ? 'Adding, deleting, losing the signal, all at the same time.'
            : count.current && world.quiet ? (same ? `${count.current} changes, ${world.version} versions, and the same list on both phones. The names are nonsense. The agreement is real.` : 'They disagree. Please tell me how you did that.')
              : 'It has everything from this page in it. Try to make the two lists disagree.'}
        </Say>
      </Tools>
    </div>
  );
};

export const LIST_PIECES = { WholeList, RawEdit, Nudge, Together, Tunnel, OneAtATime, Undo, Book, NoServer, BreakIt };
