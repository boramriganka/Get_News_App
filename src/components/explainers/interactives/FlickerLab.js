import React, { useState } from 'react';
import styled from 'styled-components';
import { Btn, Caption, Label, Range, Row, Stack } from './kit';

const NAMES = ['Home', 'Explainers', 'News', 'Blog', 'Saved', 'About', 'Settings'];
const WIDTHS = [62, 98, 62, 58, 68, 70, 82];
const MORE = 40;

// How many buttons fit, leaving room for the "more" button when some do not.
export const howManyFit = (room) => {
  if (WIDTHS.reduce((a, b) => a + b, 0) <= room) return WIDTHS.length;
  let used = MORE;
  let n = 0;
  while (n < WIDTHS.length && used + WIDTHS[n] <= room) { used += WIDTHS[n]; n += 1; }
  return n;
};

const Film = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 14px;
`;

const Frame = styled.div`
  overflow: hidden;
  max-width: 100%;
  display: flex;
  margin-top: 6px;
  border: 1px solid ${({ theme }) => theme.borderStrong};
  span { flex: none; box-sizing: border-box; padding: 11px 0; text-align: center; font: 520 14px/1 var(--font-sans); border-right: 1px solid ${({ theme }) => theme.border}; }
  &[data-bad='true'] { border-color: ${({ theme }) => theme.accent}; }
`;

const NOTE = {
  simple: 'These are the pictures your browser would show, one after another. In real life the first one lasts a fraction of a second, just long enough to look like a glitch.',
  dev: 'Drag the width. When everything fits, both hooks look the same, which is why the bug is often found on somebody else\'s smaller screen.',
  interview: 'useEffect gives the browser a chance to paint between the first commit and the correction. useLayoutEffect does both inside one task.',
};

const FlickerLab = ({ mode = 'simple' }) => {
  const [late, setLate] = useState(true);
  const [room, setRoom] = useState(280);
  const n = howManyFit(room);
  const fits = n === NAMES.length;
  const frames = late ? [NAMES.length, n] : [n];

  return (
    <Stack>
      <Row role="group" aria-label="When to measure">
        <span>Measure in</span>
        <Btn type="button" $on={late} aria-pressed={late} onClick={() => setLate(true)}>useEffect</Btn>
        <Btn type="button" $on={!late} aria-pressed={!late} onClick={() => setLate(false)}>useLayoutEffect</Btn>
      </Row>
      <Row>
        <span>Screen</span>
        <Range min="160" max="520" step="10" value={room} onChange={(e) => setRoom(Number(e.target.value))} aria-label="Width of the screen in pixels" />
        <output>{room} px</output>
      </Row>
      <Film>
        {frames.map((count, i) => (
          <li key={i}>
            <Label>{i === frames.length - 1 ? 'What stays' : 'Painted first'}</Label>
            <Frame data-bad={i < frames.length - 1 && !fits} style={{ width: room }}>
              {NAMES.slice(0, count).map((name, k) => <span key={name} style={{ width: WIDTHS[k] }}>{name}</span>)}
              {count < NAMES.length && <span style={{ width: MORE }} aria-label="More">...</span>}
            </Frame>
          </li>
        ))}
      </Film>
      <Label aria-live="polite">{late && !fits ? 'The reader sees two versions. That is the flash.' : late ? 'Two paints, but they look the same here.' : 'One paint, already right.'}</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default FlickerLab;
