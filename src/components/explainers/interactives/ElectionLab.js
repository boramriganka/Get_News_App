import React, { useState } from 'react';
import styled from 'styled-components';
import { election } from '../../../explainers/models/llm';
import { Caption, Label, Range, Row, Stack } from './kit';

const Rounds = styled.ol`
  list-style: none;

  li { padding: 14px 0; border-top: 1px solid ${({ theme }) => theme.border}; font: 450 15px/1.4 var(--font-sans); }
  div { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 10px; }
  i { width: 34px; height: 14px; border: 1px solid ${({ theme }) => theme.borderStrong}; background: linear-gradient(90deg, ${({ theme }) => theme.accent} 25%, transparent 25%); }
`;

const NOTE = {
  simple: 'Nobody can judge 300 things at once. So hold heats of twenty, send five through from each, and repeat.',
  dev: 'Each box is one prompt: twenty changes in, five out. The heats within a round can run at the same time.',
  interview: 'Calls grow linearly with candidates, rounds only logarithmically. The weakness: a true cause eliminated in round one never comes back.',
};

const ElectionLab = ({ mode = 'simple' }) => {
  const [n, setN] = useState(300);
  const { rounds, calls } = election(n);
  return (
    <Stack>
      <Row>
        <span>Suspicious changes</span>
        <Range min="20" max="500" step="10" value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Suspicious changes" />
        <output>{n}</output>
      </Row>
      <Rounds>
        {rounds.map((r, i) => (
          <li key={i}>
            Round {i + 1}: {r.from} changes in {r.groups} {r.groups === 1 ? 'prompt' : 'prompts'}, {r.to} go through
            <div aria-hidden="true">{Array.from({ length: r.groups }, (_, k) => <i key={k} />)}</div>
          </li>
        ))}
      </Rounds>
      <Label aria-live="polite">{calls} calls to the model, {rounds.length} {rounds.length === 1 ? 'round' : 'rounds'} of waiting.</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default ElectionLab;
