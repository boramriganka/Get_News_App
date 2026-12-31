import React, { memo, useRef, useState } from 'react';
import styled from 'styled-components';
import { Btn, Caption, Label, Row, Stack } from './kit';

// Real components, really rendering. Each one counts its own runs.
const Box = styled.div`
  padding: 14px 16px;
  background: ${({ theme }) => theme.surface};
  border-left: 3px solid ${({ theme }) => theme.borderStrong};
  font: 520 15px/1.4 var(--font-sans);
  small { display: block; font: 450 14px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  > div { margin-top: 12px; background: ${({ theme }) => theme.body}; }
`;

const useRuns = () => {
  const runs = useRef(0);
  runs.current += 1;
  return runs.current;
};

const Runs = ({ n }) => <small>ran {n} {n === 1 ? 'time' : 'times'}</small>;

const Chart = ({ name = 'Chart' }) => <Box data-part="chart">{name}<Runs n={useRuns()} /></Box>;
const MemoChart = memo(Chart);
const Menu = ({ open, onPress }) => <Btn type="button" aria-expanded={open} onClick={onPress}>{open ? 'Close the menu' : 'Open the menu'}</Btn>;

const useMenu = () => {
  const [open, setOpen] = useState(false);
  return { open, onPress: () => setOpen(!open) };
};

const AtTheTop = () => { const menu = useMenu(); return <Box>Page<Runs n={useRuns()} /><div><Menu {...menu} /></div><Chart /></Box>; };
const MenuBox = () => { const menu = useMenu(); return <Box>MenuBox<Runs n={useRuns()} /><div><Menu {...menu} /></div></Box>; };
const MovedDown = () => <Box>Page<Runs n={useRuns()} /><MenuBox /><Chart /></Box>;
const Shell = ({ children }) => { const menu = useMenu(); return <Box>Shell<Runs n={useRuns()} /><div><Menu {...menu} /></div>{children}</Box>; };
const PassedIn = () => <Box>Page<Runs n={useRuns()} /><Shell><Chart /></Shell></Box>;
const WithMemo = () => { const menu = useMenu(); return <Box>Page<Runs n={useRuns()} /><div><Menu {...menu} /></div><MemoChart /></Box>; };
const BrokenMemo = () => { const menu = useMenu(); return <Box>Page<Runs n={useRuns()} /><div><Menu {...menu} /></div><MemoChart options={{ color: 'red' }} /></Box>; };

const SHAPES = [
  ['at the top', AtTheTop, 'The menu state lives in Page, so opening the menu runs Page and everything inside it.'],
  ['moved down', MovedDown, 'Only MenuBox knows about the menu. Page and Chart are not involved.'],
  ['chart passed in', PassedIn, 'Shell runs again, but Page made the Chart element and Page did not run. React sees the same element and skips it.'],
  ['memo', WithMemo, 'Page runs, reaches Chart, finds the same props and stops there.'],
  ['memo, new object', BrokenMemo, 'Chart gets a new options object on every run. It looks the same to you and different to React, so memo never helps.'],
];

// Kept apart from the rest of the page, so that only the menu causes a run.
const Stage = memo(({ shape }) => {
  const Shape = SHAPES[shape][1];
  return <Shape />;
});

const NOTE = {
  simple: 'Open and close the menu a few times and watch how often Chart runs. The chart never changes. Only the place where "is the menu open?" is kept does.',
  dev: 'These are five small React trees running on this page, each counting its own function calls. Try to fix it by moving things before you reach for memo.',
  interview: 'If you run this in development with StrictMode, the counts are higher because React calls components twice on purpose. The published site does not.',
};

const StatePlaceLab = ({ mode = 'simple' }) => {
  const [shape, setShape] = useState(0);
  const [label, , why] = SHAPES[shape];

  return (
    <Stack>
      <Row role="group" aria-label="Where the menu state is kept">
        <span>Menu state</span>
        {SHAPES.map(([name], i) => <Btn key={name} type="button" $on={shape === i} aria-pressed={shape === i} onClick={() => setShape(i)}>{name}</Btn>)}
      </Row>
      <Stage key={label} shape={shape} />
      <Label>{why}</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default StatePlaceLab;
