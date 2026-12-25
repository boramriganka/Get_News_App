import React, { useState } from 'react';
import styled from 'styled-components';
import { runPool } from '../../../explainers/models/node';
import { Caption, Label, Range, Row, Stack } from './kit';

const Lanes = styled.div`
  display: grid;
  gap: 5px;
  > div { position: relative; height: 24px; background: ${({ theme }) => theme.surface}; }
  i { position: absolute; top: 0; bottom: 0; background: #7fc2a5; border-right: 2px solid ${({ theme }) => theme.body}; }
  i[data-read='true'] { min-width: 7px; background: ${({ theme }) => theme.accent}; z-index: 1; }
`;

const NOTE = {
  simple: 'Each row is a helper. Green is a password being hashed, 100 ms each. The small red mark is a tiny file someone asked for last.',
  dev: 'The file read needs 5 ms. Everything else you see before the red mark is time spent in line behind work it has nothing to do with.',
  interview: 'This is arithmetic with a free core for every thread. On a real machine, hashing threads beyond the number of cores share them, and the gain flattens out.',
};

const PoolLab = ({ mode = 'simple' }) => {
  const [hashes, setHashes] = useState(8);
  const [threads, setThreads] = useState(4);
  const run = runPool(hashes, threads);

  return (
    <Stack>
      <Row>
        <span>Passwords to hash</span>
        <Range min="0" max="16" value={hashes} onChange={(e) => setHashes(Number(e.target.value))} aria-label="Passwords to hash" />
        <output>{hashes}</output>
      </Row>
      <Row>
        <span>Threads in the pool</span>
        <Range min="1" max="8" value={threads} onChange={(e) => setThreads(Number(e.target.value))} aria-label="Threads in the pool" />
        <output>{threads}{threads === 4 ? ', the default' : ''}</output>
      </Row>
      <Lanes role="img" aria-label={`${threads} threads. The file read starts after ${run.wait} milliseconds.`}>
        {Array.from({ length: threads }, (_, t) => (
          <div key={t}>
            {run.jobs.filter((j) => j.thread === t).map((j) => <i key={j.i} data-read={j.read} style={{ left: `${(j.start / run.end) * 100}%`, width: `${((j.end - j.start) / run.end) * 100}%` }} />)}
          </div>
        ))}
      </Lanes>
      <Label aria-live="polite">The 5 ms file read is ready after {run.wait + 5} ms. It waited for {run.wait}.</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default PoolLab;
