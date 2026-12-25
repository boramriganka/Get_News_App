import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { Btn, Caption, Label, Row, Stack } from './kit';

// Real layers on the real page: the cards below are stacking contexts.
const Stage = styled.div`
  position: relative;
  display: grid;
  gap: 12px;
  max-width: 440px;
  padding-bottom: 60px;
`;

const Card = styled.div`
  position: relative;
  z-index: ${({ $layer }) => $layer};
  overflow: ${({ $clip }) => ($clip ? 'hidden' : 'visible')};
  height: 84px;
  padding: 12px 14px;
  background: ${({ theme, $layer }) => ($layer === 1 ? theme.surface : '#3a352b')};
  font: 520 15px/1.4 var(--font-sans);
`;

const Menu = styled.div`
  position: absolute;
  z-index: ${({ $z }) => $z};
  left: 14px;
  top: 58px;
  width: 190px;
  padding: 6px;
  background: #e9b949;
  color: #16140f;
  button { display: block; width: 100%; min-height: 34px; padding: 6px 8px; border: 0; background: none; color: inherit; font: 520 14px/1.2 var(--font-sans); text-align: left; cursor: pointer; }
`;

const NOTE = {
  simple: 'The yellow menu belongs to the first card. Give it the highest number you like: the second card still covers it. Then move it out of the card.',
  dev: 'Click an item in the menu. Even when it is outside the card on the page, the click still reaches the card\'s React handler.',
  interview: 'The first card has position and z-index 1, the second has 2. Each is a stacking context, so 9999 is only compared with things inside the first card.',
};

const PortalLab = ({ mode = 'simple' }) => {
  const [z, setZ] = useState(10);
  const [clip, setClip] = useState(false);
  const [out, setOut] = useState(false);
  const [heard, setHeard] = useState(0);
  const [stage, setStage] = useState(null);

  const menu = (
    <Menu $z={z}>
      {['Rename', 'Copy', 'Delete'].map((t) => <button key={t} type="button">{t}</button>)}
    </Menu>
  );

  return (
    <Stack>
      <Row role="group" aria-label="z-index of the menu">
        <span>Menu z-index</span>
        {[10, 9999].map((n) => <Btn key={n} type="button" $on={z === n} aria-pressed={z === n} onClick={() => setZ(n)}>{n}</Btn>)}
      </Row>
      <Row>
        <Btn type="button" $on={clip} aria-pressed={clip} onClick={() => setClip(!clip)}>overflow: hidden on the card</Btn>
        <Btn type="button" $on={out} aria-pressed={out} onClick={() => setOut(!out)}>Render it in a portal</Btn>
      </Row>
      <Stage ref={setStage}>
        <Card $layer={1} $clip={clip} onClick={() => setHeard(heard + 1)}>
          First card
          {out ? stage && createPortal(menu, stage) : menu}
        </Card>
        <Card $layer={2}>Second card, one layer higher</Card>
      </Stage>
      <Label aria-live="polite">
        {out ? 'Free of both cards.' : clip ? 'Cut off at the edge of its own card.' : 'Covered by the second card, whatever its number is.'} The first card has heard {heard} {heard === 1 ? 'click' : 'clicks'}.
      </Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default PortalLab;
