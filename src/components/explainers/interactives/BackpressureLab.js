import React, { useState } from 'react';
import styled from 'styled-components';
import { copyFile } from '../../../explainers/models/node';
import { Btn, Caption, Label, Range, Row, Stack } from './kit';

const Chart = styled.svg`
  width: 100%;
  height: 170px;
  background: ${({ theme }) => theme.surface};
  path { fill: ${({ theme }) => theme.accent}; }
  path[data-calm='true'] { fill: #7fc2a5; }
`;

const NOTE = {
  simple: 'The shape is how much of the file is sitting in memory, over time. Rushing does not finish the copy sooner. It only piles things up in the middle.',
  dev: 'write() returning false means "I took that, now stop until I say drain". The limit here is 1 MB so you can see it. A real Node stream uses 64 KiB for bytes by default.',
  interview: 'The slowest stage sets the finishing time either way. All that backpressure changes is where the unfinished work waits: on disk, or in your process.',
};

const BackpressureLab = ({ mode = 'simple' }) => {
  const [wait, setWait] = useState(false);
  const [read, setRead] = useState(12);
  const [write, setWrite] = useState(3);
  const run = copyFile({ read, write, wait });
  const top = 220;
  const step = 100 / (run.line.length - 1);
  const path = `M0 100${run.line.map((v, i) => `L${(i * step).toFixed(2)} ${(100 - (v / top) * 100).toFixed(2)}`).join('')}L100 100Z`;
  const held = run.peak < 2 ? 'about 1 MB' : `${Math.round(run.peak)} MB`;

  return (
    <Stack>
      <Row role="group" aria-label="When the destination is behind">
        <span>When the disk falls behind</span>
        <Btn type="button" $on={!wait} aria-pressed={!wait} onClick={() => setWait(false)}>keep reading</Btn>
        <Btn type="button" $on={wait} aria-pressed={wait} onClick={() => setWait(true)}>wait for it</Btn>
      </Row>
      <Row>
        <span>Reading</span>
        <Range min="2" max="20" value={read} onChange={(e) => setRead(Number(e.target.value))} aria-label="Reading speed in megabytes per second" />
        <output>{read} MB a second</output>
      </Row>
      <Row>
        <span>Writing</span>
        <Range min="2" max="20" value={write} onChange={(e) => setWrite(Number(e.target.value))} aria-label="Writing speed in megabytes per second" />
        <output>{write} MB a second</output>
      </Row>
      <Chart viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`Memory in use peaks at ${held}`}><path d={path} data-calm={run.peak < 2} /></Chart>
      <Label aria-live="polite">Copying 240 MB took {Math.round(run.seconds)} seconds. At most {held} was waiting in memory.</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default BackpressureLab;
