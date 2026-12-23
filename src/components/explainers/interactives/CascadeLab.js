import React, { useState } from 'react';
import styled from 'styled-components';
import { ALWAYS_LARGE, cascade } from '../../../explainers/models/llm';
import { Caption, Label, Range, Row, Stack } from './kit';

const Compare = styled.dl`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;

  div { border-top: 1px solid ${({ theme }) => theme.borderStrong}; padding-top: 10px; }
  div:last-child { border-color: ${({ theme }) => theme.accent}; }
  dt { font: 450 14px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  dd { font: 400 clamp(20px, 2.4vw, 30px)/1.35 var(--font-serif); }
`;

const NOTE = {
  simple: 'At zero, the small model answers everything, sure or not. Slide right and it starts to ask for help. Look for the spot where quality catches up and the bill is still small.',
  dev: 'Every escalated question pays for both models. Past a certain threshold you are paying more than if you had gone straight to the large one.',
  interview: 'The whole design rests on the small model knowing when it is wrong. Here its confidence is only roughly right, as it would be in practice, so some confident mistakes always get through.',
};

const CascadeLab = ({ mode = 'simple' }) => {
  const [threshold, setThreshold] = useState(0.3);
  const [hits, setHits] = useState(0);
  const r = cascade(threshold, hits);
  const saved = 1 - r.cost / ALWAYS_LARGE.cost;

  return (
    <Stack>
      <Row>
        <span>Ask the large model when confidence is below</span>
        <Range min="0" max="1" step="0.05" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} aria-label="Confidence threshold" />
        <output>{threshold.toFixed(2)}</output>
      </Row>
      <Row>
        <span>Questions already answered before</span>
        <Range min="0" max="0.6" step="0.05" value={hits} onChange={(e) => setHits(Number(e.target.value))} aria-label="Share answered from the cache" />
        <output>{Math.round(hits * 100)}%</output>
      </Row>
      <Compare aria-live="polite">
        <div><dt>Always use the large model</dt><dd>{Math.round(ALWAYS_LARGE.right * 100)}% right<br />{ALWAYS_LARGE.cost.toFixed(1)} per question</dd></div>
        <div><dt>Small first, large when unsure</dt><dd>{Math.round(r.right * 100)}% right<br />{r.cost.toFixed(1)} per question</dd></div>
      </Compare>
      <Label aria-live="polite">{Math.round(r.escalated * 100)}% of questions went to both models. {saved >= 0 ? `${Math.round(saved * 100)}% cheaper.` : `${Math.round(-saved * 100)}% more expensive.`}</Label>
      <Caption>{NOTE[mode]}</Caption>
      <Label>A simulation of 1,000 invented questions. The small model costs 1, the large one 20.</Label>
    </Stack>
  );
};

export default CascadeLab;
