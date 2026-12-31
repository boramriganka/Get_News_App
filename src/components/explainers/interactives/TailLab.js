import React, { useState } from 'react';
import styled from 'styled-components';
import { pageHitsSlow, percentile, requests } from '../../../explainers/models/node';
import { Caption, Label, Range, Row, Stack } from './kit';

const Dots = styled.div`
  display: grid;
  grid-template-columns: repeat(25, minmax(0, 1fr));
  gap: 4px;
  max-width: 640px;
  i { aspect-ratio: 1; border-radius: 50%; background: #7fc2a5; }
  i[data-slow='true'] { background: ${({ theme }) => theme.accent}; }
`;

const Figures = styled.dl`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin: 0;
  dt { font: 450 14px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  dd { margin: 4px 0 0; font: 400 clamp(20px, 2.6vw, 30px)/1.1 var(--font-read); }
`;

const NOTE = {
  simple: 'Each dot is a request. Green ones took 20 ms, red ones 400. Watch the middle value stay calm while the share of slow pages climbs.',
  dev: 'The median says nothing until half of the requests are slow. The 99th percentile notices once more than one in a hundred is.',
  interview: 'The page figure is 1 minus (1 minus p) to the power n. It assumes the slow ones are independent, which real outages are not.',
};

const TailLab = ({ mode = 'simple' }) => {
  const [slow, setSlow] = useState(2);
  const [calls, setCalls] = useState(20);
  const times = requests(slow);
  const mean = times.reduce((a, b) => a + b, 0) / times.length;

  return (
    <Stack>
      <Row>
        <span>Slow requests</span>
        <Range min="0" max="20" value={slow} onChange={(e) => setSlow(Number(e.target.value))} aria-label="Slow requests out of 100" />
        <output>{slow} in 100</output>
      </Row>
      <Dots role="img" aria-label={`${slow} of 100 requests are slow`}>{times.map((t, i) => <i key={i} data-slow={t > 20} />)}</Dots>
      <Figures aria-live="polite">
        <div><dt>Median</dt><dd>{percentile(times, 50)} ms</dd></div>
        <div><dt>Average</dt><dd>{Math.round(mean)} ms</dd></div>
        <div><dt>99th percentile</dt><dd>{percentile(times, 99)} ms</dd></div>
      </Figures>
      <Row>
        <span>Requests to build one page</span>
        <Range min="1" max="60" value={calls} onChange={(e) => setCalls(Number(e.target.value))} aria-label="Requests to build one page" />
        <output>{calls}</output>
      </Row>
      <Label aria-live="polite">{Math.round(pageHitsSlow(slow, calls) * 100)}% of page views wait for at least one slow request.</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default TailLab;
