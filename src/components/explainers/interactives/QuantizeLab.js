import React, { useState } from 'react';
import styled from 'styled-components';
import { WEIGHTS, quantize } from '../../../explainers/models/llm';
import { Btn, Caption, Label, Row, Stack } from './kit';

const Bars = styled.div`
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 10px 8px;

  div { display: grid; gap: 4px; font: 400 13px/1.3 var(--font-mono); text-align: center; border-top: 1px solid ${({ theme }) => theme.border}; padding-top: 8px; }
  span { color: ${({ theme }) => theme.textSecondary}; }
  b { font-weight: 500; }
  b[data-lost='true'] { color: ${({ theme }) => theme.accent}; }

  @media (max-width: 600px) { grid-template-columns: repeat(4, minmax(0, 1fr)); }
`;

const NOTE = {
  simple: 'One big number stretches the ruler so far that the small ones all land on zero. Give each group its own ruler and they come back.',
  dev: 'Symmetric quantization with scale = max / (2^(bits-1) - 1). Per group, the outlier only spoils the three weights that share its scale.',
  interview: 'Grouping costs one extra scale per group. At 4 bits with a 16-bit scale for every 128 weights, that is about 0.125 bits per weight.',
};

const f = (n) => (Object.is(Number(n.toFixed(2)), -0) ? '0.00' : n.toFixed(2));

const QuantizeLab = ({ mode = 'simple' }) => {
  const [bits, setBits] = useState(4);
  const [group, setGroup] = useState(16);
  const out = quantize(WEIGHTS, bits, group);
  const lost = out.filter((w) => w === 0).length;
  const error = WEIGHTS.reduce((s, w, i) => s + Math.abs(w - out[i]), 0) / WEIGHTS.length;

  return (
    <Stack>
      <Row role="group" aria-label="Bits per weight">
        <span>Bits</span>
        {[8, 4, 3].map((b) => <Btn key={b} type="button" $on={bits === b} aria-pressed={bits === b} onClick={() => setBits(b)}>{b}</Btn>)}
      </Row>
      <Row role="group" aria-label="Scale">
        <span>One scale for</span>
        <Btn type="button" $on={group === 16} aria-pressed={group === 16} onClick={() => setGroup(16)}>all 16 numbers</Btn>
        <Btn type="button" $on={group === 4} aria-pressed={group === 4} onClick={() => setGroup(4)}>every 4</Btn>
      </Row>
      <Bars aria-label="Weights before and after">
        {WEIGHTS.map((w, i) => (
          <div key={i}><span>{f(w)}</span><b data-lost={out[i] === 0}>{f(out[i])}</b></div>
        ))}
      </Bars>
      <Label aria-live="polite">{lost} of 16 became zero. On average each number is off by {error.toFixed(3)}. Original on top, stored value below.</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default QuantizeLab;
