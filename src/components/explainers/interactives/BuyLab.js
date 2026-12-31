import React, { useState } from 'react';
import styled from 'styled-components';
import { SHOP, pressBuy } from '../../../explainers/models/apps';
import { Btn, Caption, Label, Row, Stack } from './kit';

const Sides = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 18px;
  > div { padding: 16px 18px; background: ${({ theme }) => theme.surface}; }
  p { margin: 8px 0 14px; font: 400 19px/1.4 var(--font-read); }
  ul { margin: 8px 0 0; padding: 0; list-style: none; font: 450 15px/1.9 var(--font-sans); }
  li + li { color: ${({ theme }) => theme.accent}; }
`;

const SCREEN = {
  ready: 'One lamp, ₹1,200.',
  'no answer': 'Something went wrong. Did it go through?',
  confirmed: 'Thank you. Your order is confirmed.',
};

const NOTE = {
  simple: 'Leave the network on "loses the reply" and press Buy. The shop has your order, but you were never told. Now do what anyone would do.',
  dev: 'A timeout tells you nothing about whether the work was done. The key lets the server recognise the second request as the first one again.',
  interview: '"A new key each try" looks right in a code review and fixes nothing. The key belongs to the decision to buy, so it is made once and reused by every retry.',
};

const KEYS = [['none', 'nothing'], ['every try', 'a new key each try'], ['one per order', 'one key per order']];
const NETWORK = [['good', 'works'], ['reply lost', 'loses the reply'], ['request lost', 'loses the request']];

const BuyLab = ({ mode = 'simple' }) => {
  const [s, setS] = useState(SHOP);
  const [keys, setKeys] = useState('none');
  const [network, setNetwork] = useState('reply lost');
  const extra = s.orders.length - 1;

  return (
    <Stack>
      <Row role="group" aria-label="What is sent with the order">
        <span>Send with the order</span>
        {KEYS.map(([id, label]) => <Btn key={id} type="button" $on={keys === id} aria-pressed={keys === id} onClick={() => { setKeys(id); setS(SHOP); }}>{label}</Btn>)}
      </Row>
      <Row role="group" aria-label="What the network does">
        <span>The network</span>
        {NETWORK.map(([id, label]) => <Btn key={id} type="button" $on={network === id} aria-pressed={network === id} onClick={() => setNetwork(id)}>{label}</Btn>)}
      </Row>
      <Sides>
        <div>
          <Label>Your phone</Label>
          <p aria-live="polite">{SCREEN[s.screen]}</p>
          {s.screen === 'confirmed'
            ? <Btn type="button" onClick={() => setS(SHOP)}>Start again</Btn>
            : <Btn type="button" onClick={() => setS(pressBuy(s, keys, network))}>{s.screen === 'ready' ? 'Buy' : 'Try again'}</Btn>}
        </div>
        <div aria-live="polite">
          <Label>The shop&apos;s records</Label>
          {s.orders.length === 0 ? <p>No orders yet.</p> : (
            <ul>{s.orders.map((o) => <li key={o.id}>Order {o.id}, ₹1,200{o.key ? `, ${o.key}` : ''}</li>)}</ul>
          )}
        </div>
      </Sides>
      <Label aria-live="polite">Pressed {s.attempt} {s.attempt === 1 ? 'time' : 'times'}. {extra > 0 ? `You paid for ${s.orders.length} lamps.` : s.attempt > 1 && s.orders.length === 1 ? 'You paid once.' : ''}</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default BuyLab;
