import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import { Btn, Caption, Label, Row, Stack } from './kit';

const START = [{ id: 'milk', name: 'Milk' }, { id: 'rice', name: 'Rice' }, { id: 'tea', name: 'Tea' }];
const MORE = ['Eggs', 'Salt', 'Limes', 'Bread'];

const List = styled.ul`
  list-style: none;
  border-top: 1px solid ${({ theme }) => theme.borderStrong};

  li {
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr) auto;
    gap: 12px;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid ${({ theme }) => theme.border};
    font: 500 16px/1.3 var(--font-sans);
  }

  input {
    min-height: 40px;
    min-width: 0;
    padding: 6px 10px;
    font: 400 16px/1.3 var(--font-read);
    color: ${({ theme }) => theme.text};
    background: ${({ theme }) => theme.surface};
    border: 1px solid ${({ theme }) => theme.borderStrong};
  }

  small { font: 400 13px/1.3 var(--font-mono); color: ${({ theme }) => theme.accent}; }
`;

// The input is uncontrolled, so what you type lives in the DOM node and nowhere
// else. The number is given out once per mounted row: same number, same node.
const Item = ({ name, nextNode }) => {
  const node = useRef(null);
  // React re-applies a changed defaultValue to an untouched input, which would
  // make the note follow Rice. Read it once, as a person typing it would.
  const [note] = useState(name === 'Rice' ? 'the short grain one' : '');
  if (node.current === null) node.current = nextNode();
  return (
    <li>
      <span>{name}</span>
      <input aria-label={`Note for ${name}`} defaultValue={note} placeholder="note" />
      <small>node {node.current}</small>
    </li>
  );
};

const NOTE = {
  simple: {
    index: 'The note belongs with Rice. Add something to the top and see whose note it becomes.',
    id: 'Now every row has a name tag, so the note stays with Rice wherever it goes.',
  },
  dev: {
    index: 'With the index as key, row 1 is always "row 1". React keeps the node and swaps the text around it.',
    id: 'With a stable id, React matches rows by identity. Existing nodes move, and only the new row is created.',
  },
  interview: {
    index: 'Watch the node numbers: after an insert at the top, the new node appears at the bottom. Identity followed position.',
    id: 'After an insert at the top, the new node number is at the top. Now reverse the list: every node survives.',
  },
};

const KeysLab = ({ mode = 'simple' }) => {
  const [by, setBy] = useState('index');
  const [items, setItems] = useState(START);
  const [round, setRound] = useState(0);
  const nodes = useRef(0);
  const nextNode = () => { nodes.current += 1; return nodes.current; };

  const reset = (key) => { nodes.current = 0; setBy(key); setItems(START); setRound((r) => r + 1); };
  const add = () => {
    const name = MORE[items.length - START.length];
    if (name) setItems([{ id: name.toLowerCase(), name }, ...items]);
  };

  return (
    <Stack>
      <Row role="group" aria-label="Key">
        <span>key =</span>
        <Btn type="button" $on={by === 'index'} aria-pressed={by === 'index'} onClick={() => reset('index')}>index</Btn>
        <Btn type="button" $on={by === 'id'} aria-pressed={by === 'id'} onClick={() => reset('id')}>item.id</Btn>
      </Row>
      <List key={round}>
        {items.map((item, i) => <Item key={by === 'index' ? i : item.id} name={item.name} nextNode={nextNode} />)}
      </List>
      <Row>
        <Btn type="button" onClick={add} disabled={items.length - START.length >= MORE.length}>Add to the top</Btn>
        <Btn type="button" onClick={() => setItems([...items].reverse())}>Reverse</Btn>
        <Btn type="button" onClick={() => reset(by)}>Start over</Btn>
        <Label>This list is rendered by React, right here.</Label>
      </Row>
      <Caption>{NOTE[mode][by]}</Caption>
    </Stack>
  );
};

export default KeysLab;
