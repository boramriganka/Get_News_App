import React, { useState } from 'react';
import styled from 'styled-components';
import { callTimes } from '../../../explainers/models/guides';
import { Btn, Caption, Label, Range, Row, Stack } from './kit';

const Bars = styled.div`
  display: grid;
  gap: 5px;
  > div { height: 24px; display: flex; background: ${({ theme }) => theme.surface}; }
  i { height: 100%; }
`;

const NOTE = {
  simple: 'Orange is two computers saying hello to each other. Green is the question and its answer. Keep the connection open and they only say hello once.',
  dev: 'Each orange part is two round trips: one for TCP, one for TLS 1.3. The server takes no time at all here, so all you see is distance.',
  interview: 'Move the distance to 5 ms and it hardly matters. That is why the mistake survives inside a data centre and hurts between continents.',
};

const ReuseLab = ({ mode = 'simple' }) => {
  const [reuse, setReuse] = useState(false);
  const [rtt, setRtt] = useState(100);
  const calls = callTimes(5, rtt, reuse);
  const total = calls.reduce((n, c) => n + c.total, 0);
  const span = 5 * 3 * rtt;

  return (
    <Stack>
      <Row role="group" aria-label="Connections">
        <span>For each request</span>
        <Btn type="button" $on={!reuse} aria-pressed={!reuse} onClick={() => setReuse(false)}>a new connection</Btn>
        <Btn type="button" $on={reuse} aria-pressed={reuse} onClick={() => setReuse(true)}>the same connection</Btn>
      </Row>
      <Row>
        <span>There and back takes</span>
        <Range min="5" max="250" step="5" value={rtt} onChange={(e) => setRtt(Number(e.target.value))} aria-label="Round trip in milliseconds" />
        <output>{rtt} ms</output>
      </Row>
      <Bars role="img" aria-label={`Five requests, ${total} milliseconds`}>
        {calls.map((c, i) => (
          <div key={i}>
            <i style={{ width: `${(calls.slice(0, i).reduce((n, x) => n + x.total, 0) / span) * 100}%` }} />
            <i style={{ width: `${(c.greet / span) * 100}%`, background: '#e8765a' }} />
            <i style={{ width: `${(c.ask / span) * 100}%`, background: '#7fc2a5' }} />
          </div>
        ))}
      </Bars>
      <Label aria-live="polite">Five requests in a row take {total.toLocaleString('en-US')} ms. {reuse ? 'Only the first one says hello.' : 'Two thirds of that is saying hello.'}</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default ReuseLab;
