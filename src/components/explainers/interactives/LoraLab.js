import React, { useState } from 'react';
import styled from 'styled-components';
import { LLAMA_8B, LORA_TARGETS, lora } from '../../../explainers/models/llm';
import { Btn, Caption, Label, Range, Row, Stack } from './kit';

const RANKS = [1, 2, 4, 8, 16, 32, 64, 128];

const Bars = styled.dl`
  display: grid;
  gap: 12px;

  div { display: grid; grid-template-columns: 210px minmax(0, 1fr); gap: 4px 14px; align-items: center; }
  dt { font: 450 14px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  dd { display: flex; align-items: center; gap: 10px; font: 400 16px/1.2 var(--font-mono); white-space: nowrap; }
  i { flex: none; height: 18px; min-width: 2px; background: ${({ theme }) => theme.accent}; }
  div:first-child i { background: ${({ theme }) => theme.borderStrong}; }

  @media (max-width: 600px) { div { grid-template-columns: minmax(0, 1fr); } }
`;

const NOTE = {
  simple: 'Teaching the whole model means keeping notes on every one of its eight billion numbers. A LoRA keeps notes only on the small part you add.',
  dev: 'Full training needs about 16 bytes per parameter with Adam in mixed precision. The frozen base needs 2, or roughly half a byte when stored in 4 bits.',
  interview: 'Check the count: rank times (inputs plus outputs), summed over the matrices you target, times 32 layers. At rank 16 on every linear layer it is about 42 million.',
};

const LoraLab = ({ mode = 'simple' }) => {
  const [r, setR] = useState(4);
  const [targets, setTargets] = useState('every linear layer');
  const m = lora(RANKS[r], targets);
  const bar = (n) => <><i style={{ width: `${(n / m.full) * 70}%` }} />{Math.round(n / 1e9)} GB</>;

  return (
    <Stack>
      <Row>
        <span>Rank</span>
        <Range min="0" max={RANKS.length - 1} value={r} onChange={(e) => setR(Number(e.target.value))} aria-label="Rank" aria-valuetext={String(RANKS[r])} />
        <output>{RANKS[r]}</output>
      </Row>
      <Row role="group" aria-label="Layers to adapt">
        <span>Adapt</span>
        {Object.keys(LORA_TARGETS).map((t) => <Btn key={t} type="button" $on={targets === t} aria-pressed={targets === t} onClick={() => setTargets(t)}>{t}</Btn>)}
      </Row>
      <Label aria-live="polite">
        You train {(m.trainable / 1e6).toFixed(1)} million numbers, {((m.trainable / LLAMA_8B.params) * 100).toFixed(2)}% of the model. The adapter is a {Math.round((m.trainable * 2) / 1e6)} MB file.
      </Label>
      <Bars>
        <div><dt>Train everything</dt><dd>{bar(m.full)}</dd></div>
        <div><dt>LoRA</dt><dd>{bar(m.lora)}</dd></div>
        <div><dt>LoRA on a 4-bit base</dt><dd>{bar(m.qlora)}</dd></div>
      </Bars>
      <Caption>{NOTE[mode]}</Caption>
      <Label>Llama 3 8B&apos;s real dimensions. Memory for activations comes on top and depends on your batch.</Label>
    </Stack>
  );
};

export default LoraLab;
