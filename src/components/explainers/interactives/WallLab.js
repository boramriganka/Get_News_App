import React, { useState } from 'react';
import styled from 'styled-components';
import { PICTURES, placePictures } from '../../../explainers/models/apps';
import { Btn, Caption, Label, Row, Stack } from './kit';

const COLORS = ['#e8765a', '#e9b949', '#7fc2a5', '#94bcd4', '#c4a6d3', '#c9d5c4', '#e9a58c'];

const Wall = styled.div`
  position: relative;
  max-width: 640px;
  div {
    position: absolute;
    padding: 8px 10px;
    font: 560 14px/1 var(--font-sans);
    color: #16140f;
    transition: top 0.25s, left 0.25s;
  }
  @media (prefers-reduced-motion: reduce) { div { transition: none; } }
`;

const NOTE = {
  simple: 'Fourteen pictures, numbered in the order they should be seen. Taking turns ignores how tall they are, so one column runs long.',
  dev: 'Keep one number per column: how far down it reaches. Each picture goes to the smallest number, then adds its own height to it.',
  interview: 'The next page of pictures starts from the same column heights, so nothing already placed moves. The numbers follow the order in the HTML, which is what the Tab key and a screen reader follow.',
};

const WallLab = ({ mode = 'simple' }) => {
  const [rule, setRule] = useState('turns');
  const [columns, setColumns] = useState(3);
  const wall = placePictures(PICTURES, columns, rule);
  const width = 100 / columns;

  return (
    <Stack>
      <Row role="group" aria-label="Where the next picture goes">
        <span>The next picture goes</span>
        <Btn type="button" $on={rule === 'turns'} aria-pressed={rule === 'turns'} onClick={() => setRule('turns')}>to the next column</Btn>
        <Btn type="button" $on={rule === 'shortest'} aria-pressed={rule === 'shortest'} onClick={() => setRule('shortest')}>to the shortest column</Btn>
      </Row>
      <Row role="group" aria-label="Number of columns">
        <span>Columns</span>
        {[2, 3, 4, 5].map((n) => <Btn key={n} type="button" $on={columns === n} aria-pressed={columns === n} onClick={() => setColumns(n)}>{n}</Btn>)}
      </Row>
      <Label aria-live="polite">The longest column is {wall.uneven} pixels longer than the shortest.</Label>
      <Wall role="img" aria-label={`${PICTURES.length} pictures in ${columns} columns`} style={{ height: wall.height }}>
        {wall.placed.map((p) => (
          <div key={p.i} style={{ top: p.top, height: p.height, left: `${p.column * width}%`, width: `calc(${width}% - 10px)`, background: COLORS[p.i % COLORS.length] }}>{p.i + 1}</div>
        ))}
      </Wall>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default WallLab;
