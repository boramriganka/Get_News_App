import React, { useState } from 'react';
import styled from 'styled-components';
import { exchange } from '../../../explainers/models/apps';
import { Btn, Caption, Label, Row, Stack, Text } from './kit';

const Pair = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 18px;
  p { min-height: 1.5em; font: 400 21px/1.4 var(--font-read); overflow-wrap: anywhere; }
  &[data-same='false'] p { color: ${({ theme }) => theme.accent}; }
`;

const BASE = 'Meet at 5';

const NOTE = {
  simple: 'Both started from "Meet at 5" and typed at the same moment. Change what either of them wrote, then see what each screen shows once the edits have crossed.',
  dev: 'Each edit is sent as positions: keep eight characters, delete one, insert "6". Those positions were true for the sender\'s text, not for the receiver\'s.',
  interview: 'Adjusting rewrites each edit against the other before it is applied. If both insert at the same spot, Asha\'s goes first on both screens. Without a shared rule for ties they would still drift apart.',
};

const MergeLab = ({ mode = 'simple' }) => {
  const [one, setOne] = useState('Meet Ravi at 5');
  const [two, setTwo] = useState('Meet at 6');
  const [adjust, setAdjust] = useState(false);
  const end = exchange(BASE, one, two, adjust);
  const same = end.one === end.two;

  return (
    <Stack>
      <Label>The shared note says: {BASE}</Label>
      <Pair>
        <label><Label as="span">Asha types</Label><Text value={one} maxLength={60} onChange={(e) => setOne(e.target.value)} /></label>
        <label><Label as="span">Ravi types</Label><Text value={two} maxLength={60} onChange={(e) => setTwo(e.target.value)} /></label>
      </Pair>
      <Row role="group" aria-label="How edits are applied">
        <span>When an edit arrives</span>
        <Btn type="button" $on={!adjust} aria-pressed={!adjust} onClick={() => setAdjust(false)}>apply it as sent</Btn>
        <Btn type="button" $on={adjust} aria-pressed={adjust} onClick={() => setAdjust(true)}>adjust it first</Btn>
      </Row>
      <Pair data-same={same} aria-live="polite">
        <div><Label>Asha now sees</Label><p>{end.one}</p></div>
        <div><Label>Ravi now sees</Label><p>{end.two}</p></div>
      </Pair>
      <Label aria-live="polite">{same ? 'Both screens agree.' : 'Two people, one note, two different texts. Nothing reported an error.'}</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default MergeLab;
