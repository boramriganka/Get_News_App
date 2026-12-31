import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { REACH, upTo, write } from '../../../explainers/stories/engine/glyph';
import { sharp } from './figure';

const Paper = styled.canvas`
  display: block;
  width: min(100%, 560px);
  aspect-ratio: 1;
  margin: 0 auto;
  background: radial-gradient(circle at 50% 45%, #dfe7e6, #a9b9b9 70%, #7d9091);
`;

const EACH = 5;

// Puts touches of ink number `from` to `to` on the paper.
const touch = (g, size, glyph, from, to, fine) => {
  const s = size / (2 * REACH);
  const { touches } = glyph;
  g.fillStyle = '#0b1113';
  for (let i = from; i < to; i += 1) {
    const o = i * EACH;
    const r = Math.max(0.45, touches[o + 2] * s * 1.25);
    g.globalAlpha = Math.min(1, touches[o + 3] * fine);
    g.beginPath();
    g.arc((touches[o] + REACH) * s, (touches[o + 1] + REACH) * s, r, 0, 6.2832);
    g.fill();
  }
  g.globalAlpha = 1;
};

// One session as one ring of ink, by the same code that writes it in the app, with fewer touches.
const Ink = ({ session, p = 1, label, canvasRef, fine = 0.4 }) => {
  const own = useRef(null);
  const ref = canvasRef || own;
  const [glyph, setGlyph] = useState(null);
  const done = useRef({ glyph: null, n: 0, size: 0 });
  const { start, minutes, kind } = session;

  useEffect(() => {
    const work = write({ start, minutes, kind }, fine);
    let id = 0;
    const go = () => {
      const until = performance.now() + 10;
      let r = work.next();
      while (!r.done && performance.now() < until) r = work.next();
      if (r.done) setGlyph(r.value); else id = setTimeout(go, 0);
    };
    go();
    return () => clearTimeout(id);
  }, [start, minutes, kind, fine]);

  useEffect(() => {
    if (!glyph || !ref.current) return;
    const { g, w, h } = sharp(ref.current);
    const n = upTo(glyph, p);
    const was = done.current;
    const same = was.glyph === glyph && was.size === w && n >= was.n;
    if (!same) g.clearRect(0, 0, w, h);
    touch(g, w, glyph, same ? was.n : 0, n, 0.75);
    done.current = { glyph, n, size: w };
  }, [glyph, p, ref]);

  return <Paper ref={ref} role="img" aria-label={label} />;
};

export default Ink;
