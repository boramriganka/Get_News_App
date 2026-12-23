import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import { createReactivity } from '../../../explainers/models/miniReactive';
import { Btn, Caption, Label, Row, Stack } from './kit';

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font: 450 15px/1.4 var(--font-sans);

  th, td { padding: 10px 10px 10px 0; border-top: 1px solid ${({ theme }) => theme.border}; text-align: left; vertical-align: top; }
  thead th { border: 0; padding-block: 0 8px; font-weight: 450; font-size: 14px; color: ${({ theme }) => theme.textSecondary}; }
  tbody th { font-weight: 560; }
  code { font: 400 14px/1.4 var(--font-mono); margin-right: 8px; }
  tr[data-woke='true'] > * { border-color: ${({ theme }) => theme.accent}; }
  tr[data-woke='true'] > :last-child { color: ${({ theme }) => theme.accent}; }
`;

const setup = (onWrite) => {
  const { state, effect } = createReactivity(onWrite);
  const cart = state({ name: 'Tea', price: 120, qty: 2, showTotal: true });
  const effects = [
    effect('Heading', () => cart.name),
    effect('Total', () => (cart.showTotal ? `₹${cart.price * cart.qty}` : 'hidden')),
    effect('Price tag', () => `₹${cart.price}`),
  ];
  return { cart, effects };
};

const NOTE = {
  simple: 'Each part of the page is remembered by what it looked at. Change the price and the heading does not even notice. Hide the total, then change the price again.',
  dev: 'Nothing here declares its dependencies. A Proxy notes which keys each function reads while it runs. Hide the total and its list shrinks to `showTotal`.',
  interview: 'Dependencies are rebuilt on every run, so they follow the branch that was taken. That is what makes conditional reads safe without a dependency array.',
};

const ReactivityLab = ({ mode = 'simple' }) => {
  const lastWrite = useRef(null);
  const [app] = useState(() => setup((w) => { lastWrite.current = w; }));
  const [, redraw] = useState(0);
  const { cart, effects } = app;

  const change = (fn) => { lastWrite.current = null; fn(); redraw((n) => n + 1); };
  const w = lastWrite.current;

  return (
    <Stack>
      <Row>
        <Btn type="button" onClick={() => change(() => { cart.price += 10; })}>price += 10</Btn>
        <Btn type="button" onClick={() => change(() => { cart.qty += 1; })}>qty += 1</Btn>
        <Btn type="button" onClick={() => change(() => { cart.name = cart.name === 'Tea' ? 'Coffee' : 'Tea'; })}>change name</Btn>
        <Btn type="button" onClick={() => change(() => { cart.showTotal = !cart.showTotal; })}>{cart.showTotal ? 'hide' : 'show'} total</Btn>
      </Row>
      <Table>
        <thead><tr><th scope="col">Part of the page</th><th scope="col">What it read</th><th scope="col">Times run</th></tr></thead>
        <tbody>
          {effects.map((e) => (
            <tr key={e.name} data-woke={Boolean(w && w.woke.includes(e.name))}>
              <th scope="row">{e.name}: {e.value}</th>
              <td>{[...e.deps].map((d) => <code key={d}>{d}</code>)}</td>
              <td>{e.runs}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <Label aria-live="polite">
        {w ? `You changed ${w.key}. ${w.woke.length ? `Ran again: ${w.woke.join(', ')}.` : 'Nobody had read it, so nothing ran.'}` : 'Change something.'}
      </Label>
      <Caption>{NOTE[mode].replace(/`/g, '')}</Caption>
    </Stack>
  );
};

export default ReactivityLab;
