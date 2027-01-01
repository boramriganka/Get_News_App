import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import Top, { CRITICAL, spinAt, turn } from '../../../explainers/stories/engine/physics';
import { OUTLINE } from '../../../explainers/stories/engine/profile';
import { clockText } from '../../../explainers/stories/walk';
import { Btn, Row } from '../interactives/kit';
import { sharp } from './figure';
import { useFrames } from './useFrames';

const Table = styled.canvas`
  display: block;
  width: 100%;
  height: clamp(280px, 40vw, 460px);
`;

const Say = styled.p`
  min-height: 3em;
  margin-top: 14px;
  font: 400 clamp(17px, 1.4vw, 20px)/1.5 var(--font-read);
`;

const LONG = 30;
const TURN = [Math.cos(1.35), Math.sin(1.35)];

// More rings than the outline has corners, so that the curves are round.
const RINGS = OUTLINE.slice(1, -1).flatMap(([r, y], i, all) => {
  const next = all[i + 1];
  if (!next) return [[r, y]];
  const n = Math.max(1, Math.ceil(Math.hypot(next[0] - r, next[1] - y) / 0.045));
  return Array.from({ length: n }, (_, k) => [r + ((next[0] - r) * k) / n, y + ((next[1] - y) * k) / n]);
});

const steel = (y) => ((y > 2.17 && y < 2.29) || y > 4.46 ? ['#5b3d16', '#f2cf8b', '#a8752e'] : ['#1f1d1d', '#d9d4cc', '#6a635c']);

const SpinningTop = () => {
  const ref = useRef(null);
  const top = useRef(null);
  const s = useRef({ p: 0, going: false, held: false });
  const [state, setState] = useState('rest');
  const [left, setLeft] = useState(LONG);
  const [turns, setTurns] = useState(0);

  useEffect(() => { top.current = new Top(); }, []);

  useFrames(ref, (dt) => {
    const t = top.current;
    if (!t) return;
    const now = s.current;
    if (now.going && !now.held) {
      now.p = Math.min(1, now.p + dt / LONG);
      if (now.p >= 1) { now.going = false; setState('over'); }
    }
    t.step(dt, { p: now.p, left: LONG * (1 - now.p), going: now.going, held: now.held });
    setLeft(Math.ceil(LONG * (1 - now.p)));
    setTurns(Math.round((t.state === 'rest' ? 0 : t.state === 'spinning' ? spinAt(now.p) : t.pose.w) / 6.2832));

    const { g, w, h } = sharp(ref.current);
    const evening = now.p * 0.72;
    const wall = g.createLinearGradient(0, 0, 0, h * 0.62);
    wall.addColorStop(0, `rgb(${58 - 30 * evening},${44 - 24 * evening},${32 - 14 * evening})`);
    wall.addColorStop(1, `rgb(${186 - 96 * evening},${128 - 78 * evening},${76 - 44 * evening})`);
    g.fillStyle = wall; g.fillRect(0, 0, w, h);
    const wood = g.createLinearGradient(0, h * 0.60, 0, h);
    wood.addColorStop(0, `rgb(${128 - 52 * evening},${78 - 34 * evening},${42 - 18 * evening})`);
    wood.addColorStop(1, `rgb(${58 - 20 * evening},${32 - 12 * evening},${17 - 6 * evening})`);
    g.fillStyle = wood; g.fillRect(0, h * 0.60, w, h * 0.40);
    g.strokeStyle = 'rgba(20,10,4,.13)'; g.lineWidth = 1;
    for (let i = 0; i < 22; i += 1) { const y = h * (0.61 + 0.39 * (i / 22) ** 1.3); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 3 * Math.sin(i * 2.1), w * 0.6, y - 3 * Math.sin(i * 1.3), w, y + 2 * Math.sin(i)); g.stroke(); }

    // seen a little from above
    const k = h / 7.9;
    const [cx, cy] = [w / 2, h * 0.79];
    const up = 0.94;
    const flat = 0.34;
    const { pose } = t;
    // looked at from the side it falls to, so that one sees it lie
    const round = ([x, y, z]) => [x * TURN[0] - z * TURN[1], y, x * TURN[1] + z * TURN[0]];
    const see = ([x, y, z]) => [cx + x * k, cy - y * k * up + z * k * flat];
    const axis = round(turn(pose.q, [0, 1, 0]));
    const foot = round([pose.x, 0, pose.z]);
    const at = (y) => [foot[0] + axis[0] * y, pose.y + axis[1] * y, foot[2] + axis[2] * y];
    const [mx, , mz] = at(2.1);
    const [sx, sy] = see([mx + 0.5, 0, mz]);
    const lying = 1 - Math.max(0, axis[1]);
    const dark = g.createRadialGradient(sx, sy, 0, sx, sy, k * 2.5);
    dark.addColorStop(0, 'rgba(10,5,2,.62)'); dark.addColorStop(1, 'rgba(10,5,2,0)');
    g.save(); g.translate(sx, sy); g.scale(1, 0.32 + 0.1 * lying); g.translate(-sx, -sy); g.fillStyle = dark; g.fillRect(sx - k * 3, sy - k * 3, k * 6, k * 6); g.restore();

    // The axis on the screen, and how open the rings look from here.
    const seen = [0, flat * up + 0.05, 1];
    const n = Math.hypot(...seen);
    const facing = (axis[0] * seen[0] + axis[1] * seen[1] + axis[2] * seen[2]) / n;
    const open = Math.max(0.06, Math.abs(facing));
    const [ax, ay] = [axis[0], -(axis[1] * up) + axis[2] * flat];
    const lean = Math.atan2(ax, -ay);
    const order = facing >= 0 ? RINGS : [...RINGS].reverse();
    order.forEach(([r, y]) => {
      const [x0, y0] = see(at(y));
      const [a, b, c] = steel(y);
      const [ux, uy] = [Math.cos(lean), Math.sin(lean)];
      const shine = g.createLinearGradient(x0 - ux * r * k, y0 - uy * r * k, x0 + ux * r * k, y0 + uy * r * k);
      shine.addColorStop(0, a); shine.addColorStop(0.24, b); shine.addColorStop(0.42, c); shine.addColorStop(0.72, a); shine.addColorStop(0.93, c); shine.addColorStop(1, a);
      g.fillStyle = shine;
      g.beginPath(); g.ellipse(x0, y0, r * k, r * k * open, lean, 0, 6.2832); g.fill();
    });
    g.fillStyle = `rgba(16,9,4,${0.16 * evening})`; g.fillRect(0, 0, w, h);
  });

  const start = () => {
    top.current.rest(); top.current.rise();
    s.current = { p: 0, going: true, held: false };
    setState('going');
  };
  const hold = () => { s.current.held = !s.current.held; setState(s.current.held ? 'held' : 'going'); };
  const late = () => { const p = 1 - 7 / LONG; s.current = { p, going: true, held: false }; top.current.put(p, 7); setState('going'); };

  const words = {
    rest: 'Thirty seconds is short for a session, but the steps are the same.',
    going: left > 24 ? 'Getting up: the recording of the fall, played backwards.' : left > 8 ? 'Spinning fast enough to stay upright.' : left > 3.5 ? 'Close to the critical speed. It leans more and circles faster.' : 'This is the recorded fall, started 3.5 seconds before the end.',
    held: 'On pause the simulation slows to 3 percent of its speed.',
    over: 'The rim hit the table at zero. The rest of the recording is it rolling to a stop.',
  };

  return (
    <>
      <Table ref={ref} role="img" aria-label="A steel spinning top on a walnut table" />
      <Row style={{ marginTop: 16 }}>
        <Btn type="button" $on={state === 'rest' || state === 'over'} onClick={start}>{state === 'over' ? 'Again' : 'Spin it for 30 seconds'}</Btn>
        <Btn type="button" disabled={state === 'rest' || state === 'over'} onClick={hold}>{state === 'held' ? 'Go on' : 'Hold time'}</Btn>
        <Btn type="button" onClick={late}>Only the fall</Btn>
        <output>{clockText(left)}, {turns} {turns === 1 ? 'turn' : 'turns'} a second{turns > 0 && turns * 6.2832 < CRITICAL * 0.99 && state === 'going' ? ', too slow to stand' : ''}</output>
      </Row>
      <Say aria-live="polite">{words[state]}</Say>
    </>
  );
};

export default SpinningTop;
