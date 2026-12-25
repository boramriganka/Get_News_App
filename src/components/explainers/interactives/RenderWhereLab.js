import React, { useState } from 'react';
import styled from 'styled-components';
import { LINES, pageTimes } from '../../../explainers/models/guides';
import { Btn, Caption, Label, Range, Row, Stack } from './kit';

const Bars = styled.div`
  display: grid;
  gap: 14px;
  > div > div { position: relative; height: 26px; margin-top: 5px; background: ${({ theme }) => theme.surface}; }
  i { position: absolute; top: 0; bottom: 0; }
`;

const NOTE = {
  simple: 'Yellow: you can see it but not use it yet. Green: it works. Empty: you are looking at a blank page.',
  dev: 'The more JavaScript, the longer the yellow part. A page that looks finished and ignores your taps can be more annoying than one that is still loading.',
  interview: 'A model with round numbers: 120 ms to fetch the data, 1.5 ms to run each KB of script. Compare the shapes, not the milliseconds.',
};

const WAYS = [['browser', 'Built in the browser'], ['server', 'Built on the server, each time'], ['in advance', 'Built in advance']];

const RenderWhereLab = ({ mode = 'simple' }) => {
  const [line, setLine] = useState('slow');
  const [js, setJs] = useState(300);
  const rows = WAYS.map(([where, label]) => ({ label, ...pageTimes({ line, js, where }) }));
  const span = Math.max(...rows.map((r) => r.use)) * 1.15;
  const s = (ms) => `${(ms / 1000).toFixed(1)} s`;

  return (
    <Stack>
      <Row role="group" aria-label="Connection">
        <span>The connection is</span>
        {Object.keys(LINES).map((l) => <Btn key={l} type="button" $on={line === l} aria-pressed={line === l} onClick={() => setLine(l)}>{l}</Btn>)}
      </Row>
      <Row>
        <span>JavaScript</span>
        <Range min="50" max="800" step="50" value={js} onChange={(e) => setJs(Number(e.target.value))} aria-label="JavaScript in kilobytes" />
        <output>{js} KB</output>
      </Row>
      <Bars>
        {rows.map((r) => (
          <div key={r.label}>
            <Label>{r.label}: seen after {s(r.see)}, usable after {s(r.use)}</Label>
            <div aria-hidden="true">
              <i style={{ left: `${(r.see / span) * 100}%`, width: `${((r.use - r.see) / span) * 100}%`, background: '#e9b949' }} />
              <i style={{ left: `${(r.use / span) * 100}%`, right: 0, background: '#7fc2a5' }} />
            </div>
          </div>
        ))}
      </Bars>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default RenderWhereLab;
