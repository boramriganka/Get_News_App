import React, { useRef } from 'react';
import styled from 'styled-components';
import { drawWalker, sharp } from './figure';
import { still, useFrames } from './useFrames';

const Strip = styled.div`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  height: 96px;
  pointer-events: none;
  background: linear-gradient(${({ theme }) => theme.body}, ${({ theme }) => theme.body}) bottom / 100% 24px no-repeat;

  /* a thin edge of paper round him, so that he can be seen on any ground */
  canvas { display: block; width: 100%; height: 100%; filter: drop-shadow(0 0 1.2px ${({ theme }) => theme.body}) drop-shadow(0 0 1.2px ${({ theme }) => theme.body}); }
  @media (max-width: 700px) { height: 80px; }
`;

const clamp = (v) => Math.min(1, Math.max(0, v));

// He walks along the bottom of the page as far as it has been read, and waits when the reader
// does. His feet are set down on the page, so they stay put while he moves over them.
const Companion = ({ from, to, ink }) => {
  const ref = useRef(null);
  const me = useRef({ v: 0, go: 0, sit: 0, first: true });

  useFrames(ref, (dt, t) => {
    if (!from.current || !to.current) return;
    const { g, w, h } = sharp(ref.current);
    const ground = h - 17;
    const scale = (h - 24) / 1.95;
    const start = from.current.getBoundingClientRect().top + window.scrollY;
    const end = to.current.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45;
    const read = clamp((window.scrollY - start) / Math.max(1, end - start));
    const road = [Math.min(w * 0.08, 90), w - Math.min(w * 0.12, 130)];
    const goal = (road[0] + (road[1] - road[0]) * read) / scale;
    const m = me.current;
    if (m.first || still()) { m.v = goal; m.first = false; }
    const off = goal - m.v;
    // he hurries a little when there is far to go, and never slides
    const pace = Math.sign(off) * Math.min(Math.abs(off) * 2.2, 0.9 + Math.abs(off) * 0.9);
    const walking = Math.abs(off) > 0.02;
    m.v += Math.abs(pace * dt) > Math.abs(off) ? off : pace * dt;
    m.go += ((walking ? 1 : 0) - m.go) * Math.min(1, dt * (walking ? 7 : 4));
    const there = read > 0.995 && Math.abs(off) < 0.05;
    m.sit += ((there ? 1 : 0) - m.sit) * Math.min(1, dt * 1.8);
    if (still()) { m.go = 0; m.sit = there ? 1 : 0; }

    g.clearRect(0, 0, w, h);
    g.strokeStyle = ink; g.globalAlpha = 0.28; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, ground + 1); g.lineTo(w, ground + 1); g.stroke();
    g.globalAlpha = 1; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, ground + 1); g.lineTo(m.v * scale, ground + 1); g.stroke();
    if (off < -0.02) { g.save(); g.translate(2 * m.v * scale, 0); g.scale(-1, 1); drawWalker(g, -m.v, m.v * scale, ground, scale, { go: m.go, sit: m.sit, t }); g.restore(); } else drawWalker(g, m.v, m.v * scale, ground, scale, { go: m.go, sit: m.sit, t });
  });

  return <Strip aria-hidden="true"><canvas ref={ref} data-companion /></Strip>;
};

export default Companion;
