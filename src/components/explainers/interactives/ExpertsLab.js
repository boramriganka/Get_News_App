import React, { useState } from 'react';
import styled from 'styled-components';
import { countParams } from '../../../explainers/models/moe';
import { Btn, Caption, Label, Range, Row, Stack } from './kit';

const TOKENS = ['The', ' monsoon', ' def', ' sum', '(', ' नदी', '.'];

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(34px, 1fr));
  gap: 6px;
  max-width: 640px;

  i { aspect-ratio: 1; border: 1px solid ${({ theme }) => theme.borderStrong}; }
  i[data-on='true'] { background: ${({ theme }) => theme.accent}; border-color: ${({ theme }) => theme.accent}; }
`;

const Bars = styled.dl`
  display: grid;
  gap: 12px;

  div { display: grid; grid-template-columns: 170px minmax(0, 1fr); gap: 4px 14px; align-items: center; }
  dt { font: 450 14px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  dd { display: flex; align-items: center; gap: 10px; font: 400 16px/1.2 var(--font-mono); white-space: nowrap; }
  dd i { flex: none; height: 18px; min-width: 2px; background: ${({ theme }) => theme.borderStrong}; transition: width 0.3s var(--out); }
  div:last-child dd i { background: ${({ theme }) => theme.accent}; }

  @media (max-width: 600px) { div { grid-template-columns: minmax(0, 1fr); } }
`;

// Stand-in for a router: repeatable, evenly spread, and not a claim about what
// any real expert knows.
const pick = (token, experts, used) =>
  Array.from({ length: experts }, (_, e) => ({ e, score: Math.abs(Math.sin((token + 1) * 12.9 + e * 78.2)) }))
    .sort((a, b) => b.score - a.score).slice(0, used).map((x) => x.e);

const NOTE = {
  simple: 'Add experts and the model grows, but the part that works on each word stays the same size. All of it still has to be kept in memory.',
  dev: 'The sizes are Mixtral 8x7B\'s real dimensions. At 8 experts with 2 in use you should see its published figures: about 47 billion in total, 13 billion at work.',
  interview: 'Compute follows the lower bar, memory follows the upper one. Work out the shared part: what is left when you remove every expert?',
};

const ExpertsLab = ({ mode = 'simple' }) => {
  const [experts, setExperts] = useState(8);
  const [used, setUsed] = useState(2);
  const [token, setToken] = useState(0);
  const active = pick(token, experts, used);
  const size = countParams({ experts, used });
  const most = countParams({ experts: 32, used: 1 }).total;
  const bar = (n) => <><i style={{ width: `${(n / most) * 72}%` }} />{(n / 1e9).toFixed(1)}B</>;

  return (
    <Stack>
      <Row role="group" aria-label="Token">
        <span>Send in</span>
        {TOKENS.map((t, i) => <Btn key={t} type="button" $on={token === i} aria-pressed={token === i} onClick={() => setToken(i)}>{t.trim()}</Btn>)}
      </Row>
      <Grid role="img" aria-label={`${used} of ${experts} experts working on this token`}>
        {Array.from({ length: experts }, (_, e) => <i key={e} data-on={active.includes(e)} />)}
      </Grid>
      <Row>
        <span>Experts</span>
        <Range min="2" max="32" value={experts} onChange={(e) => { const n = Number(e.target.value); setExperts(n); setUsed((u) => Math.min(u, n)); }} aria-label="Number of experts" />
        <output>{experts}</output>
      </Row>
      <Row role="group" aria-label="Experts used per token">
        <span>Used per token</span>
        {[1, 2, 4].map((n) => <Btn key={n} type="button" $on={used === n} aria-pressed={used === n} disabled={n > experts} onClick={() => setUsed(n)}>{n}</Btn>)}
      </Row>
      <Bars aria-live="polite">
        <div><dt>Kept in memory</dt><dd>{bar(size.total)}</dd></div>
        <div><dt>Working on this token</dt><dd>{bar(size.active)}</dd></div>
      </Bars>
      <Caption>{NOTE[mode]}</Caption>
      <Label>Parameter counts are real arithmetic. Which squares light up is made up: a trained router decides that.</Label>
    </Stack>
  );
};

export default ExpertsLab;
