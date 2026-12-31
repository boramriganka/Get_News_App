import React, { useState } from 'react';
import styled from 'styled-components';
import { SALE, buyStep } from '../../../explainers/models/node';
import { Btn, Caption, Label, Row, Stack } from './kit';

const Log = styled.ol`
  margin: 0;
  padding: 14px 18px;
  min-height: 132px;
  list-style: none;
  background: ${({ theme }) => theme.surface};
  font: 400 15px/1.75 var(--font-mono);
`;

const NOTE = {
  simple: 'One seat, two buyers. Each needs two steps: look, then buy. Let Asha look, then Ravi look, then let them both buy.',
  dev: 'Every step here runs alone. No two lines of code overlap. The gap is the await between reading the number and saving it.',
  interview: 'You are playing the scheduler. Two of the six possible orders are safe, and those are the two your tests will hit when they run one request at a time.',
};

const next = (s, who, atomic) => (s.step[who] === 2 ? 'done' : atomic ? 'take a seat' : s.step[who] === 0 ? 'look' : 'buy');

const LastSeatLab = ({ mode = 'simple' }) => {
  const [atomic, setAtomic] = useState(false);
  const [s, setS] = useState(SALE);
  const over = s.step.Asha === 2 && s.step.Ravi === 2;

  return (
    <Stack>
      <Row role="group" aria-label="How a seat is taken">
        <span>Taking a seat is</span>
        <Btn type="button" $on={!atomic} aria-pressed={!atomic} onClick={() => { setAtomic(false); setS(SALE); }}>look, then buy</Btn>
        <Btn type="button" $on={atomic} aria-pressed={atomic} onClick={() => { setAtomic(true); setS(SALE); }}>one single step</Btn>
      </Row>
      <Row>
        {['Asha', 'Ravi'].map((who) => (
          <Btn key={who} type="button" disabled={s.step[who] === 2} onClick={() => setS(buyStep(s, who, atomic))}>{who}: {next(s, who, atomic)}</Btn>
        ))}
        <Btn type="button" onClick={() => setS(SALE)}>Start again</Btn>
      </Row>
      <Log aria-live="polite">
        {s.log.length === 0 && <li>1 seat left. Nobody has asked yet.</li>}
        {s.log.map((line, i) => <li key={i}>{line}</li>)}
      </Log>
      <Label aria-live="polite">
        Tickets sold: {s.sold.length}. Seats left: {s.seats}.{over && (s.sold.length > 1 ? ' Two people are going to the same seat.' : ' One seat, one ticket.')}
      </Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default LastSeatLab;
