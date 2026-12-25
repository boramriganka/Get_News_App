import React, { useState } from 'react';
import styled from 'styled-components';
import { HOLDERS, heapRounds } from '../../../explainers/models/guides';
import { Btn, Caption, Label, Row, Stack } from './kit';

const Bars = styled.div`
  height: 150px;
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  align-items: end;
  gap: 6px;
  padding: 10px;
  background: ${({ theme }) => theme.surface};
  i { min-height: 2px; background: #94bcd4; }
`;

const Chain = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font: 450 15px/1.4 var(--font-mono);
  li { padding: 7px 10px; background: ${({ theme }) => theme.surface}; }
  li + li::before { content: '\\2192'; margin-right: 10px; color: ${({ theme }) => theme.accent}; }
`;

const NOTE = {
  simple: 'Every round is 50 visits. When a visit is over, nothing of it should remain. The bars show how many are still in memory.',
  dev: 'Read the chain from left to right. It is what a heap snapshot calls the retainers. Cut any one of the arrows and the request can go.',
  interview: 'A cache of 100 also rises at first. That is why one measurement proves nothing: you need equal rounds, and you look at whether the floor keeps rising.',
};

const HeapLab = ({ mode = 'simple' }) => {
  const [holder, setHolder] = useState('a listener each time');
  const [rounds, setRounds] = useState(1);
  const kept = heapRounds(holder, rounds);
  const now = kept[kept.length - 1];
  const { chain } = HOLDERS[holder];

  return (
    <Stack>
      <Row role="group" aria-label="What the handler leaves behind">
        <span>Each request leaves behind</span>
        {Object.keys(HOLDERS).map((h) => <Btn key={h} type="button" $on={holder === h} aria-pressed={holder === h} onClick={() => { setHolder(h); setRounds(1); }}>{h}</Btn>)}
      </Row>
      <Row>
        <Btn type="button" disabled={rounds === 8} onClick={() => setRounds(rounds + 1)}>Serve 50 more, then clean up</Btn>
        <span>{rounds * 50} served</span>
      </Row>
      <Bars role="img" aria-label={`Requests still in memory after each round: ${kept.join(', ')}`}>
        {kept.map((k, i) => <i key={i} style={{ height: `${(k / 400) * 100}%` }} />)}
      </Bars>
      <Label aria-live="polite">{now} finished requests are still in memory.{rounds > 3 && (now === 0 ? ' Flat. All is well.' : now === 100 ? ' It has stopped rising. Not a leak.' : ' It rises with every round. That is a leak.')}</Label>
      {chain.length > 0 && <Chain aria-label="What holds on to them">{chain.map((c) => <li key={c}>{c}</li>)}</Chain>}
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default HeapLab;
