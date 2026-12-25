import React, { useState } from 'react';
import styled from 'styled-components';
import { giveUp } from '../../../explainers/models/guides';
import { Btn, Caption, Label, Range, Row, Stack } from './kit';

const Lines = styled.div`
  display: grid;
  gap: 8px;
  > div { position: relative; height: 26px; background: ${({ theme }) => theme.surface}; }
  i { position: absolute; top: 0; bottom: 0; }
`;

const NOTE = {
  simple: 'Yellow is the time you wait before giving up. Red is work that goes on although nobody wants it any more.',
  dev: 'Each try starts the query again. Without a signal the old ones are still running, so the database gets busier the slower it is.',
  interview: 'This is how a small delay turns into an outage. Three clients with three tries each would mean nine queries at once.',
};

const TimeoutLab = ({ mode = 'simple' }) => {
  const [query, setQuery] = useState(5000);
  const [tries, setTries] = useState(3);
  const [signal, setSignal] = useState(false);
  const r = giveUp({ patience: 1000, query, tries, signal });
  const span = Math.max(8000, ...r.runs.map((x) => x.end));
  const s = (ms) => `${(ms / 1000).toFixed(1)} s`;

  return (
    <Stack>
      <Row>
        <span>The query needs</span>
        <Range min="500" max="6000" step="500" value={query} onChange={(e) => setQuery(Number(e.target.value))} aria-label="Time the query needs in milliseconds" />
        <output>{s(query)}</output>
      </Row>
      <Row role="group" aria-label="Number of tries">
        <span>You give up after 1 s and try</span>
        {[1, 2, 3].map((n) => <Btn key={n} type="button" $on={tries === n} aria-pressed={tries === n} onClick={() => setTries(n)}>{n === 1 ? 'once' : `${n} times`}</Btn>)}
      </Row>
      <Row role="group" aria-label="Does the database hear about it">
        <span>When you give up</span>
        <Btn type="button" $on={!signal} aria-pressed={!signal} onClick={() => setSignal(false)}>stop waiting</Btn>
        <Btn type="button" $on={signal} aria-pressed={signal} onClick={() => setSignal(true)}>stop waiting and say so</Btn>
      </Row>
      <Lines role="img" aria-label={`${r.runs.length} queries, ${s(r.worked)} of work`}>
        {r.runs.map((x) => (
          <div key={x.start}>
            <i style={{ left: `${(x.start / span) * 100}%`, width: `${(x.seen / span) * 100}%`, background: r.ok ? '#7fc2a5' : '#e9b949' }} />
            <i style={{ left: `${((x.start + x.seen) / span) * 100}%`, width: `${((x.end - x.start - x.seen) / span) * 100}%`, background: '#e8765a' }} />
          </div>
        ))}
      </Lines>
      <Label aria-live="polite">
        {r.ok ? `You have your answer after ${s(r.waited)}.` : `You waited ${s(r.waited)} and got nothing. The database worked for ${s(r.worked)}, with up to ${r.busiest} ${r.busiest === 1 ? 'query' : 'queries'} at once.`}
      </Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default TimeoutLab;
