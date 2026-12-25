import React, { useState } from 'react';
import styled from 'styled-components';
import { Btn, Caption, Code, Label, Row, Stack } from './kit';

// One feature, "is the pointer or focus on it?", shared in three ways.
const useOver = () => {
  const [over, setOver] = useState(false);
  return [over, {
    onPointerEnter: () => setOver(true), onPointerLeave: () => setOver(false), onFocus: () => setOver(true), onBlur: () => setOver(false),
  }];
};

const Tile = styled.button`
  width: min(100%, 320px);
  padding: 22px;
  border: 0;
  text-align: left;
  font: 520 16px/1.4 var(--font-sans);
  color: #16140f;
  background: ${({ $over }) => ($over ? '#e9b949' : '#c9d5c4')};
`;

const View = ({ over, ...props }) => <Tile type="button" $over={over} {...props}>{over ? 'You are on it' : 'Point at me, or tab to me'}</Tile>;

const withOver = (Component) => {
  const WithOver = (props) => { const [over, on] = useOver(); return <Component {...props} {...on} over={over} />; };
  return WithOver;
};
const Over = ({ children }) => { const [over, on] = useOver(); return <span {...on}>{children(over)}</span>; };

const AsHook = () => { const [over, on] = useOver(); return <View over={over} {...on} />; };
const AsRenderProp = () => <Over>{(over) => <View over={over} />}</Over>;
const AsWrapper = withOver(View);

const WAYS = [
  ['Hook', AsHook, 'function Card() {\n  const [over, on] = useOver();\n  return <View over={over} {...on} />;\n}', 'You can see where over comes from. No extra layer.'],
  ['Render prop', AsRenderProp, '<Over>\n  {(over) => <View over={over} />}\n</Over>', 'Also visible, but it nests. Over owns an element of its own.'],
  ['Higher-order component', AsWrapper, 'const Card = withOver(View);\n\n<Card />', 'Shortest to use. Nothing in this line tells you that View gets a prop called over.'],
];

const NOTE = {
  simple: 'All three do exactly the same thing. What changes is how easily the next person can follow it.',
  dev: 'Switch between them and look for the word "over" in the code. That is the whole argument for hooks.',
  interview: 'Each version really runs here. The hook is used inside the other two as well, which is a good way to migrate: put the logic in a hook first and keep the old shape around it.',
};

const PatternsLab = ({ mode = 'simple' }) => {
  const [at, setAt] = useState(0);
  const [name, Way, code, say] = WAYS[at];
  return (
    <Stack>
      <Row role="group" aria-label="Way of sharing the logic">
        {WAYS.map(([n], i) => <Btn key={n} type="button" $on={at === i} aria-pressed={at === i} onClick={() => setAt(i)}>{n}</Btn>)}
      </Row>
      <Code tabIndex={0}>{code}</Code>
      <div><Way key={name} /></div>
      <Label aria-live="polite">{say}</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default PatternsLab;
