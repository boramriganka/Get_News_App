import React, { useRef, useState } from 'react';
import styled from 'styled-components';
import { dragged } from '../../../explainers/models/apps';
import { Btn, Caption, Label, Row, Stack } from './kit';

const Canvas = styled.div`
  position: relative;
  height: 280px;
  overflow: hidden;
  background: ${({ theme }) => theme.surface};
  touch-action: none;

  button {
    position: absolute;
    left: 0;
    top: 0;
    border: 0;
    background: #e9b949;
    cursor: grab;
    touch-action: none;
  }
  i { position: absolute; left: 0; top: 0; width: 14px; height: 14px; margin: -7px; border: 2px solid ${({ theme }) => theme.text}; border-radius: 50%; pointer-events: none; }
`;

const START = { x: 40, y: 30 };
const SIZE = { w: 70, h: 45 };

const NOTE = {
  simple: 'Zoom in or out, then drag the box. With the zoom ignored, it slides away from your finger. You can also focus it and use the arrow keys.',
  dev: 'Pointer events arrive in screen pixels. The box lives in canvas units. Divide the movement by the zoom, once, where the event comes in.',
  interview: 'While you drag, only a draft changes. Letting go writes one move to the history, so one undo reverses the whole drag and not the last pixel of it.',
};

const KEYS = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };

const DragLab = ({ mode = 'simple' }) => {
  const [zoom, setZoom] = useState(2);
  const [convert, setConvert] = useState(false);
  const [history, setHistory] = useState([START]);
  const [drag, setDrag] = useState(null);
  const canvas = useRef(null);
  const saved = history[history.length - 1];
  const box = drag ? dragged(saved, drag, zoom, convert) : saved;

  const point = (e) => {
    const r = canvas.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e);
    setDrag({ from: p, at: p, dx: 0, dy: 0, moves: 0 });
  };
  const move = (e) => {
    if (!drag) return;
    const p = point(e);
    setDrag({ ...drag, at: p, dx: p.x - drag.from.x, dy: p.y - drag.from.y, moves: drag.moves + 1 });
  };
  const up = () => {
    if (drag && (drag.dx || drag.dy)) setHistory([...history, box]);
    setDrag(null);
  };
  const key = (e) => {
    const by = KEYS[e.key];
    if (!by) return;
    e.preventDefault();
    setHistory([...history, { x: saved.x + by[0], y: saved.y + by[1] }]);
  };

  return (
    <Stack>
      <Row role="group" aria-label="Zoom">
        <span>Zoom</span>
        {[0.5, 1, 2, 3].map((z) => <Btn key={z} type="button" $on={zoom === z} aria-pressed={zoom === z} onClick={() => setZoom(z)}>{z * 100}%</Btn>)}
      </Row>
      <Row role="group" aria-label="Zoom handling while dragging">
        <span>While dragging</span>
        <Btn type="button" $on={!convert} aria-pressed={!convert} onClick={() => setConvert(false)}>ignore the zoom</Btn>
        <Btn type="button" $on={convert} aria-pressed={convert} onClick={() => setConvert(true)}>divide by the zoom</Btn>
      </Row>
      <Canvas ref={canvas}>
        <button
          type="button"
          aria-label="Box. Drag it, or move it with the arrow keys"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={() => setDrag(null)}
          onKeyDown={key}
          style={{ width: SIZE.w * zoom, height: SIZE.h * zoom, transform: `translate(${box.x * zoom}px, ${box.y * zoom}px)` }}
        />
        {drag && <i style={{ transform: `translate(${drag.at.x}px, ${drag.at.y}px)` }} />}
      </Canvas>
      <Row>
        <Btn type="button" disabled={history.length < 2} onClick={() => setHistory(history.slice(0, -1))}>Undo</Btn>
        <Btn type="button" onClick={() => { setHistory([START]); setZoom(2); }}>Put it back</Btn>
        <span>{history.length - 1} {history.length === 2 ? 'step' : 'steps'} to undo{drag ? `, ${drag.moves} pointer moves in this drag` : ''}</span>
      </Row>
      <Label>The box is at {Math.round(box.x)}, {Math.round(box.y)} on the canvas and {Math.round(box.x * zoom)}, {Math.round(box.y * zoom)} on screen.</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default DragLab;
