import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import { snap } from '../../../explainers/models/guides';
import { Btn, Caption, Range, Row, Stack } from './kit';

const Canvas = styled.div`
  position: relative;
  height: 270px;
  overflow: hidden;
  background: ${({ theme }) => theme.surface};
  touch-action: none;
  > * { position: absolute; }
  span { background: ${({ theme }) => theme.borderStrong}; }
  button { left: 0; top: 0; border: 0; background: #e9b949; cursor: grab; touch-action: none; }
  i { background: #e8765a; pointer-events: none; }
`;

const OTHERS = [{ x: 30, y: 30, w: 80, h: 60 }, { x: 180, y: 150, w: 70, h: 90 }];
const SIZE = { w: 64, h: 44 };
const KEYS = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] };

const NOTE = {
  simple: 'Drag the yellow box past the grey ones. It clicks into line with their edges and middles, and a red line shows with what.',
  dev: 'The box is placed where your pointer wants it, and only then corrected. That is why you can always pull it free.',
  interview: 'Set the distance to 0 and then to 30. The first is useless, the second maddening. About five screen pixels is where most tools end up.',
};

const SnapLab = ({ mode = 'simple' }) => {
  const [want, setWant] = useState({ x: 120, y: 100 });
  const [limit, setLimit] = useState(6);
  const grip = useRef(null);
  const now = snap({ ...want, ...SIZE }, OTHERS, limit);
  const lined = [now.guideX !== null && 'across', now.guideY !== null && 'up and down'].filter(Boolean);

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { x: e.clientX - now.x, y: e.clientY - now.y };
  };
  const move = (e) => { if (grip.current) setWant({ x: e.clientX - grip.current.x, y: e.clientY - grip.current.y }); };
  const up = () => { grip.current = null; };
  const key = (e) => {
    const by = KEYS[e.key];
    if (!by) return;
    e.preventDefault();
    setWant({ x: want.x + by[0], y: want.y + by[1] });
  };

  return (
    <Stack>
      <Row>
        <span>Snap within</span>
        <Range min="0" max="30" value={limit} onChange={(e) => setLimit(Number(e.target.value))} aria-label="Snapping distance in pixels" />
        <output>{limit} px</output>
      </Row>
      <Canvas>
        {OTHERS.map((o) => <span key={o.x} style={{ left: o.x, top: o.y, width: o.w, height: o.h }} />)}
        {now.guideX !== null && <i style={{ left: now.guideX, top: 0, bottom: 0, width: 1 }} />}
        {now.guideY !== null && <i style={{ top: now.guideY, left: 0, right: 0, height: 1 }} />}
        <button type="button" aria-label="Box. Drag it, or move it with the arrow keys" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} style={{ width: SIZE.w, height: SIZE.h, transform: `translate(${now.x}px, ${now.y}px)` }} />
      </Canvas>
      <Row>
        <Btn type="button" onClick={() => setWant({ x: 120, y: 100 })}>Put it back</Btn>
        <span>{lined.length ? `In line ${lined.join(' and ')}` : 'Not in line with anything'}</span>
      </Row>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default SnapLab;
