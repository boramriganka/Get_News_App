import React, { Suspense, useMemo, useState } from 'react';
import styled from 'styled-components';
import { INTERACTIVES } from '../interactives';
import { parseInline } from '../../../utils/richText';
import { Inline } from '../SectionRenderer';
import { Btn, Label, Row, Stack } from '../interactives/kit';

// Small exercises described as data, so every chapter can have one.

const T = ({ children }) => <Inline parts={parseInline(children)} />;
const bare = (text) => text.replace(/`/g, '');

const noTransient = { shouldForwardProp: (p) => !p.startsWith('$') };

const Prompt = styled.p`
  max-width: 60ch;
  font: 400 clamp(18px, 1.5vw, 22px)/1.45 var(--font-read);
`;

const List = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
`;

const SortItem = styled.li.withConfig(noTransient)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px 20px;
  padding: 12px 0;
  border-top: 1px solid ${({ theme }) => theme.border};
  font: 480 16px/1.45 var(--font-sans);

  code { font: 0.92em/1.4 var(--font-mono); overflow-wrap: anywhere; }

  small {
    grid-column: 1 / -1;
    font: 400 16px/1.45 var(--font-read);
    color: ${({ $right }) => ($right ? '#7fc2a5' : '#e8765a')};
  }
  @media (max-width: 640px) { grid-template-columns: minmax(0, 1fr); }
`;

const Sort = ({ play }) => {
  const [picks, setPicks] = useState({});
  const done = Object.keys(picks).length;
  const right = play.items.filter(([, b], i) => picks[i] === b).length;

  return (
    <Stack>
      <Prompt><T>{play.prompt}</T></Prompt>
      <List>
        {play.items.map(([text, bucket, why], i) => {
          const pick = picks[i];
          const ok = pick === bucket;
          return (
            <SortItem key={text} $right={ok}>
              <span><T>{text}</T></span>
              <Row role="group" aria-label={bare(text)}>
                {play.buckets.map((b, n) => (
                  <Btn key={b} type="button" $on={pick === n} aria-pressed={pick === n} onClick={() => setPicks({ ...picks, [i]: n })}>{b}</Btn>
                ))}
              </Row>
              {pick !== undefined && <small aria-live="polite">{ok ? 'Yes. ' : `No, ${play.buckets[bucket]}. `}<T>{why}</T></small>}
            </SortItem>
          );
        })}
      </List>
      <Label aria-live="polite">{done === 0 ? 'Pick one for each.' : `${right} right out of ${done}.`}{done === play.items.length && right === done ? ' All of them.' : ''}</Label>
    </Stack>
  );
};

const mix = (n) => {
  const order = Array.from({ length: n }, (_, i) => i);
  let seed = n * 7919;
  for (let i = n - 1; i > 0; i -= 1) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((v, i) => v === i)) order.reverse();
  return order;
};

const Placed = styled.li`
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  padding: 9px 0;
  border-top: 1px solid ${({ theme }) => theme.border};
  font: 480 16px/1.45 var(--font-sans);
  &::before { content: attr(data-n); color: #7fc2a5; }
`;

const Choice = styled(Btn)`
  text-align: left;
  max-width: 100%;
`;

const Order = ({ play }) => {
  const shuffled = useMemo(() => mix(play.items.length), [play]);
  const [placed, setPlaced] = useState(0);
  const [miss, setMiss] = useState(null);
  const slips = useMemo(() => ({ n: 0 }), []);
  const finished = placed === play.items.length;

  const pick = (i) => {
    if (i === placed) { setPlaced(placed + 1); setMiss(null); } else { slips.n += 1; setMiss(i); }
  };

  return (
    <Stack>
      <Prompt><T>{play.prompt}</T></Prompt>
      {placed > 0 && <List>{play.items.slice(0, placed).map((t, i) => <Placed key={t} data-n={i + 1}><span><T>{t}</T></span></Placed>)}</List>}
      {!finished && (
        <Row role="group" aria-label="What comes next">
          {shuffled.filter((i) => i >= placed).map((i) => <Choice key={i} type="button" onClick={() => pick(i)}><T>{play.items[i]}</T></Choice>)}
        </Row>
      )}
      <Label aria-live="polite">
        {finished ? `That is the order. ${slips.n === 0 ? 'No slips.' : `${slips.n} ${slips.n === 1 ? 'slip' : 'slips'} on the way.`}`
          : miss !== null ? `Not yet. Something comes before "${bare(play.items[miss])}".` : `Pick what happens ${placed ? 'next' : 'first'}.`}
      </Label>
      {finished && <Row><Btn type="button" onClick={() => { slips.n = 0; setPlaced(0); }}>Again</Btn></Row>}
    </Stack>
  );
};

const Lanes = styled.ol.withConfig(noTransient)`
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 8px;
`;

const Step = styled.li.withConfig(noTransient)`
  margin-left: ${({ $lane, $lanes }) => ($lane / $lanes) * 55}%;
  max-width: 460px;
  padding: 10px 14px;
  background: ${({ theme }) => theme.surface};
  border-left: 3px solid ${({ $lane }) => ['#e9b949', '#94bcd4', '#7fc2a5', '#c4a6d3', '#e9a58c'][$lane % 5]};
  opacity: ${({ $now }) => ($now ? 1 : 0.72)};
  font: 400 17px/1.45 var(--font-read);
  b { display: block; font: 560 14px/1.5 var(--font-sans); }
  @media (max-width: 640px) { margin-left: ${({ $lane }) => $lane * 14}px; }
`;

const Walk = ({ play }) => {
  const [at, setAt] = useState(0);
  const last = play.items.length - 1;
  return (
    <Stack>
      <Prompt><T>{play.prompt}</T></Prompt>
      <Lanes aria-live="polite">
        {play.items.slice(0, at + 1).map(([lane, text], i) => (
          <Step key={text} $lane={lane} $lanes={play.lanes.length} $now={i === at}><b>{play.lanes[lane]}</b><T>{text}</T></Step>
        ))}
      </Lanes>
      <Row>
        <Btn type="button" $on={at < last} disabled={at === last} onClick={() => setAt(at + 1)}>What happens next?</Btn>
        <Btn type="button" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</Btn>
        <span>{at + 1} of {play.items.length}</span>
      </Row>
    </Stack>
  );
};

const Panel = styled.p`
  max-width: 62ch;
  min-height: 5.6em;
  padding: 16px 18px;
  background: ${({ theme }) => theme.surface};
  font: 400 18px/1.5 var(--font-read);
`;

const Compare = ({ play }) => {
  const [at, setAt] = useState(0);
  return (
    <Stack>
      <Prompt><T>{play.prompt}</T></Prompt>
      <Row role="group" aria-label={bare(play.prompt)}>
        {play.items.map(([name], i) => <Btn key={name} type="button" $on={i === at} aria-pressed={i === at} onClick={() => setAt(i)}>{name}</Btn>)}
      </Row>
      <Panel aria-live="polite"><T>{play.items[at][1]}</T></Panel>
    </Stack>
  );
};

export const PLAY_TITLES = {
  sort: 'Sort them', order: 'Put it in order', walk: 'Step through it', compare: 'Compare them', lab: 'Try it',
};

const KINDS = { sort: Sort, order: Order, walk: Walk, compare: Compare };

const Play = ({ play, mode }) => {
  if (play.type === 'lab') {
    const Lab = INTERACTIVES[play.lab];
    return <Suspense fallback={<Label>Loading the demo</Label>}><Lab mode={mode} /></Suspense>;
  }
  const Kind = KINDS[play.type];
  return <Kind play={play} />;
};

export default Play;
