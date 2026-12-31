import React, { useLayoutEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { visibleRange } from '../../../explainers/models/apps';
import { Btn, Caption, Label, Row, Stack } from './kit';

const TOTAL = 3000;
const ROW = 44;
const HEIGHT = 308;

const Scroller = styled.div`
  position: relative;
  height: ${HEIGHT}px;
  overflow-y: auto;
  background: ${({ theme }) => theme.surface};

  ul { position: relative; margin: 0; padding: 0; list-style: none; }
  li {
    position: absolute;
    inset: 0 0 auto;
    height: ${ROW}px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid ${({ theme }) => theme.border};
    font: 450 15px/1 var(--font-sans);
  }
  li span { color: ${({ theme }) => theme.textSecondary}; }
`;

const NOTE = {
  simple: 'Scroll as far as you like. The scroll bar believes there are 3,000 rows. The page only ever holds the few you can see.',
  dev: 'An empty box as tall as the whole list keeps the scroll bar honest. The rows inside are placed by hand at index times row height.',
  interview: 'The time shown is measured in your browser when you switch, from the click to the finished page update, before painting. Equal row heights make this easy. Unequal ones have to be guessed, measured and corrected.',
};

const WindowLab = ({ mode = 'simple' }) => {
  const [all, setAll] = useState(false);
  const [top, setTop] = useState(0);
  const [took, setTook] = useState(null);
  const pressed = useRef(null);
  const { from, to } = all ? { from: 0, to: TOTAL } : visibleRange(top, HEIGHT, ROW, TOTAL, 3);

  const choose = (next) => {
    if (next === all) return;
    pressed.current = performance.now();
    setAll(next);
  };
  useLayoutEffect(() => {
    if (pressed.current === null) return;
    setTook(performance.now() - pressed.current);
    pressed.current = null;
  }, [all]);

  return (
    <Stack>
      <Row role="group" aria-label="Rows to draw">
        <span>Draw</span>
        <Btn type="button" $on={!all} aria-pressed={!all} onClick={() => choose(false)}>only what shows</Btn>
        <Btn type="button" $on={all} aria-pressed={all} onClick={() => choose(true)}>all 3,000 rows</Btn>
      </Row>
      <Scroller tabIndex={0} role="group" aria-label="A list of 3,000 messages" onScroll={(e) => !all && setTop(e.currentTarget.scrollTop)}>
        <ul style={{ height: TOTAL * ROW }}>
          {Array.from({ length: to - from }, (_, k) => {
            const i = from + k;
            return <li key={i} aria-setsize={TOTAL} aria-posinset={i + 1} style={{ top: i * ROW }}>Message {(i + 1).toLocaleString('en-US')}<span>row {i + 1}</span></li>;
          })}
        </ul>
      </Scroller>
      <Label>
        {(to - from).toLocaleString('en-US')} rows in the page right now.
        {took !== null && ` The last switch took ${took < 1 ? 'under 1' : Math.round(took)} ms on your device.`}
      </Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default WindowLab;
