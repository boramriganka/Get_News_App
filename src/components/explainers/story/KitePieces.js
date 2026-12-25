import React, { useEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { KITE, Quarters, toSheet, topmost, touches, zoomAt } from '../../../explainers/stories/board';
import { Btn, Range, Row } from '../interactives/kit';
import Board from './Board';
import { sharp } from './figure';
import { PAPERS, POSTER, SHEET, kite, note, outline, shape, sky } from './kiteArt';
import { still, useFrames, useGrab } from './useFrames';

const noTransient = { shouldForwardProp: (p) => !p.startsWith('$') };

const Wide = styled.canvas.withConfig(noTransient)`
  display: block;
  width: 100%;
  height: ${({ $h }) => $h || 'clamp(300px, 46vw, 560px)'};
  touch-action: pan-y;
`;

const Say = styled.p`
  min-height: 3em;
  max-width: 62ch;
  font: 400 clamp(18px, 1.5vw, 21px)/1.5 var(--font-read);
`;

const Tools = styled.div`
  display: grid;
  gap: 14px;
  padding-top: 18px;
`;

const random = (seed) => { let s = seed; return () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; };
const spot = (e, el) => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
const ease = (k) => k * k * (3 - 2 * k);

/* ---------- The sky at the top of the page: take one ---------- */

const Sky = styled.div`
  position: relative;
  margin-inline: calc(var(--gut) * -1);

  canvas { display: block; width: 100%; height: clamp(520px, calc(100vh - 57px), 980px); touch-action: pan-y; cursor: grab; }
  > div { position: absolute; left: var(--gut); right: var(--gut); top: clamp(26px, 5vw, 80px); pointer-events: none; color: #fffaf0; }
  && h1 { margin: 0; font: 400 clamp(84px, 16vw, 270px)/0.8 var(--font-serif); letter-spacing: -0.065em; text-shadow: 0 2px 30px rgba(20, 40, 70, 0.35); }
  p { max-width: 25em; margin-top: clamp(26px, 4.6vw, 84px); font: 400 clamp(19px, 1.7vw, 27px)/1.4 var(--font-read); text-shadow: 0 1px 14px rgba(20, 40, 70, 0.75); }
`;

export const KiteSky = ({ title, text }) => {
  const ref = useRef(null);
  const kites = useRef(null);
  const held = useRef(null);
  const size = () => [ref.current.clientWidth, ref.current.clientHeight];
  if (!kites.current) {
    const r = random(41);
    kites.current = Array.from({ length: 11 }, (_, i) => ({ id: i, c: i, u: 0.08 + 0.86 * ((i * 0.618) % 1), v: 0.54 + 0.26 * r(), s: 0.55 + 0.75 * r(), foot: 0.04 + 0.92 * r(), dx: 0, dy: 0, vx: 0, vy: 0, r: 0 })).sort((a, b) => a.s - b.s);
  }
  const place = (k, t, w, h) => {
    const calm = still() ? 0 : 1;
    const scale = Math.min(1.25, Math.max(0.62, w / 1200));
    return { ...k, kind: 'kite', x: k.u * w + k.dx + calm * (Math.sin(t * 0.55 + k.id * 2.1) * 24 + Math.sin(t * 1.4 + k.id) * 6) * scale, y: k.v * h + k.dy + calm * Math.cos(t * 0.7 + k.id * 1.7) * 18 * scale, w: 92 * k.s * scale, h: 122 * k.s * scale, r: k.r + calm * Math.sin(t * 0.9 + k.id * 1.3) * 0.16 };
  };
  const time = useRef(0);
  const under = (p) => { const [w, h] = size(); const list = kites.current.map((k) => place(k, time.current, w, h)); return topmost(list, p); };
  useGrab(ref, (p) => under(p) >= 0);
  useFrames(ref, (dt, t) => {
    time.current = t;
    const { g, w, h } = sharp(ref.current);
    sky(g, w, h, 0.5);
    g.save(); g.translate(w * 0.80, h * 0.30); shape(g, { kind: 'sun', x: 0, y: 0, w: Math.min(150, w * 0.17), h: Math.min(150, w * 0.17) }); g.restore();
    [[0.14, 0.60, 210], [0.55, 0.72, 260], [0.93, 0.52, 190]].forEach(([u, v, s], i) => shape(g, { kind: 'cloud', x: ((u * w + (still() ? 0 : t) * (5 + i * 2)) % (w + 300)) - 60, y: v * h, w: s * Math.min(1, w / 900), h: s * 0.36 * Math.min(1, w / 900) }));
    kites.current.forEach((k) => {
      const mine = held.current?.id === k.id;
      if (mine) { const [px, py] = held.current.at; const p = place({ ...k, dx: 0, dy: 0 }, t, w, h); const [ox, oy] = held.current.off; const [tx, ty] = [px - ox - p.x, py - oy - p.y]; k.r += (Math.max(-0.7, Math.min(0.7, (tx - k.dx) * 0.03)) - k.r) * 0.2; k.vx = (tx - k.dx) / Math.max(dt, 0.008); k.vy = (ty - k.dy) / Math.max(dt, 0.008); k.dx = tx; k.dy = ty; } else {
        // back to its place in the wind, on a string that gives a little
        k.vx += (-k.dx * 14 - k.vx * 2.2) * dt; k.vy += (-k.dy * 14 - k.vy * 2.2) * dt; k.dx += k.vx * dt; k.dy += k.vy * dt; k.r += (Math.max(-0.6, Math.min(0.6, k.vx * 0.0012)) - k.r) * Math.min(1, dt * 4);
      }
    });
    const list = kites.current.map((k) => place(k, t, w, h));
    list.forEach((s) => {
      const from = [s.foot * w, h * 0.96];
      const pull = Math.min(1, Math.hypot(s.dx, s.dy) / 260);
      g.strokeStyle = `rgba(255,252,240,${0.45 + 0.4 * pull})`; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(...from); g.quadraticCurveTo((from[0] + s.x) / 2 + 26 * (1 - pull), (from[1] + s.y) / 2 + 90 * (1 - pull), s.x, s.y - s.h * 0.1); g.stroke();
    });
    list.forEach((s) => shape(g, s, { t: still() ? 0 : t }));
    shape(g, { kind: 'roofs', x: w / 2, y: h - 44, w: w + 20, h: 150 });
  });
  return (
    <Sky>
      <canvas
        ref={ref} role="img" aria-label="Eleven kites over the roofs of a town, on strings"
        onPointerDown={(e) => { const p = spot(e, ref.current); const i = under(p); if (i >= 0) { const [w, h] = size(); const s = place(kites.current[i], time.current, w, h); held.current = { id: s.id, at: p, off: [p[0] - s.x, p[1] - s.y] }; ref.current.setPointerCapture(e.pointerId); } }}
        onPointerMove={(e) => { if (held.current) held.current.at = spot(e, ref.current); }}
        onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }}
      />
      <div><h1>{title}</h1><p>{text}</p></div>
    </Sky>
  );
};

/* ---------- 1: who remembers? ---------- */

const Swarm = styled.div`
  position: relative;
  height: clamp(300px, 44vw, 520px);
  overflow: hidden;
  background: linear-gradient(#28507e, #7fa9bf 50%, #f3c98b);
  canvas, svg { position: absolute; inset: 0; width: 100%; height: 100%; }
`;

const Pulse = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: end;
  gap: 18px;
  strong { min-width: 4.2ch; font: 300 clamp(44px, 6vw, 84px)/0.9 var(--font-serif); letter-spacing: -0.04em; font-variant-numeric: tabular-nums lining-nums; }
  small { display: block; font: 450 15px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  canvas { width: 100%; height: 64px; }
`;

const KITE_PATH = `M${KITE.map((p) => p.join(' ')).join('L')}Z`;
const Remember = () => {
  const box = useRef(null);
  const bars = useRef(null);
  const [many, setMany] = useState(400);
  const [who, setWho] = useState('paint');
  const [fps, setFps] = useState(null);
  const mem = useRef({ last: 0, times: [], shown: 0 });

  const where = (i, t, w, h) => {
    const a = i * 2.39996;
    const far = Math.sqrt((i + 0.5) / many);
    const x = w * (0.5 + 0.56 * far * Math.cos(a + t * 0.14) + 0.03 * Math.sin(t * 1.1 + i));
    const y = h * (0.5 + 0.60 * far * Math.sin(a + t * 0.14) + 0.03 * Math.cos(t * 1.3 + i * 1.7));
    return [x, y, 0.35 * Math.sin(t * 1.6 + i * 0.7), Math.max(7, Math.min(40, 640 / Math.sqrt(many)) * (0.7 + 0.5 * ((i * 0.37) % 1)))];
  };

  useEffect(() => {
    if (who !== 'keep') return undefined;
    const svg = box.current.querySelector('svg');
    const all = Array.from({ length: many }, (_, i) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', KITE_PATH); p.setAttribute('fill', PAPERS[i % PAPERS.length][0]); svg.appendChild(p); return p; });
    const m = mem.current;
    m.nodes = all;
    return () => { m.nodes = null; all.forEach((p) => p.remove()); };
  }, [who, many]);

  useFrames(box, (_, t0) => {
    const t = still() ? 1 : t0;
    const c = mem.current;
    const now = performance.now();
    if (c.last) { c.times.push(now - c.last); if (c.times.length > 60) c.times.shift(); }
    c.last = now;
    const { clientWidth: w, clientHeight: h } = box.current;
    if (who === 'paint') {
      const { g } = sharp(box.current.querySelector('canvas'));
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < many; i += 1) {
        const [x, y, r, s] = where(i, t, w, h);
        const [cos, sin] = [Math.cos(r) * s, Math.sin(r) * s];
        g.fillStyle = PAPERS[i % PAPERS.length][0];
        g.beginPath();
        for (let k = 0; k < 4; k += 1) { const [a, b] = [KITE[k][0], KITE[k][1] * 1.3]; g.lineTo(x + a * cos - b * sin, y + a * sin + b * cos); }
        g.fill();
      }
    } else if (c.nodes) c.nodes.forEach((p, i) => { const [x, y, r, s] = where(i, t, w, h); p.setAttribute('transform', `translate(${x} ${y}) rotate(${(r * 180) / Math.PI}) scale(${s} ${s * 1.3})`); });
    if (now - c.shown > 400 && c.times.length > 8) { c.shown = now; setFps(Math.round(1000 / (c.times.slice(-24).reduce((a, b) => a + b, 0) / Math.min(24, c.times.length)))); }
    const { g, w: bw, h: bh } = sharp(bars.current);
    g.clearRect(0, 0, bw, bh);
    const each = bw / 60;
    c.times.forEach((ms, i) => { const k = Math.min(1, ms / 70); g.fillStyle = ms > 34 ? '#e8593f' : ms > 20 ? '#e9b949' : '#7fc2a5'; g.fillRect(i * each, bh - k * bh, each - 1.5, k * bh); });
    g.strokeStyle = 'rgba(241,236,226,.55)'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(0, bh - (16.7 / 70) * bh); g.lineTo(bw, bh - (16.7 / 70) * bh); g.stroke(); g.setLineDash([]);
  });

  const pick = (w) => { mem.current.times = []; setWho(w); if (w === 'keep' && many > 4000) setMany(4000); };
  return (
    <>
      <Swarm ref={box} role="img" aria-label={`${many} kites going round`}><canvas style={{ display: who === 'paint' ? 'block' : 'none' }} /><svg /></Swarm>
      <Tools>
        <Pulse><div><strong>{fps ?? '\u2013\u2013'}</strong><small>pictures a second, on your device</small></div><canvas ref={bars} role="img" aria-label="How long each picture took" /></Pulse>
        <Row role="group" aria-label="Who draws them">
          <Btn type="button" $on={who === 'paint'} aria-pressed={who === 'paint'} onClick={() => pick('paint')}>Paint them and forget</Btn>
          <Btn type="button" $on={who === 'keep'} aria-pressed={who === 'keep'} onClick={() => pick('keep')}>Let the browser remember each one</Btn>
        </Row>
        <Row><span>Kites</span><Range min="1" max={who === 'keep' ? 60 : 200} value={Math.round(Math.sqrt(many))} onChange={(e) => { mem.current.times = []; setMany(Number(e.target.value) ** 2); }} aria-label="How many kites" /><output>{many.toLocaleString('en-US')}</output></Row>
      </Tools>
    </>
  );
};

/* ---------- 2: the glass ---------- */

const Two = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
  gap: 18px;
  align-items: start;
  small { display: block; margin-bottom: 8px; font: 480 15px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  @media (max-width: 700px) { grid-template-columns: minmax(0, 1fr); > div:last-child { width: 62%; } }
`;

const Glass = () => {
  const [zoom, setZoom] = useState(2);
  const [ignore, setIgnore] = useState(true);
  const [state, setState] = useState({ history: { now: POSTER }, drag: null });
  const over = useRef(null);
  const view = useMemo(() => zoomAt({ x: 0, y: 0, zoom: 1 }, zoom, [330, 235]), [zoom]);
  const live = useRef(state);
  live.current = state;
  useFrames(over, (_, t) => {
    const { g, w } = sharp(over.current);
    const k = w / SHEET[0];
    g.save(); g.scale(k, k);
    sky(g, ...SHEET, 0.5);
    const { history, drag } = live.current;
    history.now.forEach((s) => shape(g, drag?.to?.id === s.id ? drag.to : s, { t: 0 }));
    const [x0, y0] = toSheet([0, 0], view);
    const [x1, y1] = toSheet(SHEET, view);
    g.fillStyle = 'rgba(12,16,24,.55)';
    g.beginPath(); g.rect(0, 0, ...SHEET); g.rect(x0, y1, x1 - x0, y0 - y1); g.fill('evenodd');
    g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    if (drag?.to) { g.strokeStyle = '#e9b949'; g.lineWidth = 5; g.setLineDash([14, 10]); g.lineDashOffset = -t * 40; g.beginPath(); g.moveTo(drag.was.x, drag.was.y); g.lineTo(drag.to.x, drag.to.y); g.stroke(); g.setLineDash([]); }
    g.restore();
  });
  const d = state.drag?.to && [state.drag.to.x - state.drag.was.x, state.drag.to.y - state.drag.was.y].map(Math.round);
  return (
    <>
      <Two>
        <div><small>What you see</small><Board view={view} ghost={ignore} onChange={setState} label="A kite, seen through a magnifying glass" /></div>
        <div><small>The whole sheet</small><Wide ref={over} style={{ aspectRatio: '8 / 5', height: 'auto' }} role="img" aria-label="The whole poster, with a frame round the part you see" /></div>
      </Two>
      <Tools>
        <Row><span>Glass</span><Range min="1" max="4" step="0.1" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="How strong the glass is" /><output>{zoom.toFixed(1)}×</output></Row>
        <Row><Btn type="button" $on={ignore} aria-pressed={ignore} onClick={() => setIgnore(!ignore)}>{ignore ? 'Showing where it would go if we forgot the glass' : 'Show where it would go if we forgot the glass'}</Btn></Row>
        <Say aria-live="polite">{d ? `Your finger went ${Math.round(d[0] * zoom)}, ${Math.round(d[1] * zoom)}. The kite went ${d[0]}, ${d[1]}.` : 'Drag the red kite. Its pale twin does what a careless program would do.'}</Say>
      </Tools>
    </>
  );
};

/* ---------- 3: layers, and a needle ---------- */

const STACK = [POSTER[2], POSTER[0], { ...POSTER[1], x: 330, y: 150, w: 250, h: 100 }, { ...POSTER[3], x: 360, y: 220, w: 150, h: 196 }, { ...POSTER[4], x: 455, y: 250, w: 124, h: 160 }];
const NAMES = { roofs: 'the roofs', sun: 'the sun', cloud: 'the cloud', kite: 'a kite' };
const Layers = () => {
  const ref = useRef(null);
  const [apart, setApart] = useState(0.85);
  const [at, setAt] = useState([335, 245]);
  const a = useRef({ open: 0, drop: 0, down: false });
  const hits = STACK.map((s) => touches(s, at));
  const first = hits.lastIndexOf(true);

  // Each layer is a sheet of glass, laid down flat and lifted by its place in the pile.
  const plane = (w, h, open, z) => {
    const k = Math.min(w / 940, h / 720);
    const e = ease(open);
    const m = [1 - 0.22 * e, 0.24 * e, -0.44 * e, 1 - 0.50 * e];
    const lift = (z - 2) * 92 * e;
    return [m[0] * k, m[1] * k, m[2] * k, m[3] * k, w / 2 - (m[0] * 400 + m[2] * 250) * k, h / 2 - (m[1] * 400 + m[3] * 250) * k - lift * k];
  };
  const put = ([p, q, r, s, x, y], [u, v]) => [p * u + r * v + x, q * u + s * v + y];
  const back = ([p, q, r, s, x, y], [u, v]) => { const d = p * s - q * r; const [i, j] = [u - x, v - y]; return [(s * i - r * j) / d, (p * j - q * i) / d]; };

  useEffect(() => { a.current.drop = 0; }, [at]);
  useFrames(ref, (dt) => {
    const { g, w, h } = sharp(ref.current);
    const c = a.current;
    c.open += (apart - c.open) * (still() ? 1 : Math.min(1, dt * 5));
    c.drop = still() ? 1 : Math.min(1, c.drop + dt * 1.1);
    g.fillStyle = '#16140f'; g.fillRect(0, 0, w, h);
    const last = STACK.length - 1;
    const reached = last + 1.6 - ease(c.drop) * (last + 1.6 - Math.max(first, -0.6));
    const tipOf = (z) => { const lo = Math.max(0, Math.min(last, Math.floor(z))); const p = put(plane(w, h, c.open, lo), at); const q = put(plane(w, h, c.open, lo + 1), at); return [p[0] + (q[0] - p[0]) * (z - lo), p[1] + (q[1] - p[1]) * (z - lo)]; };
    STACK.forEach((s, z) => {
      const m = plane(w, h, c.open, z);
      g.save(); g.transform(...m);
      if (z === 0) { g.save(); g.beginPath(); g.rect(0, 0, ...SHEET); g.clip(); sky(g, ...SHEET, 0.5); g.restore(); } else { g.fillStyle = `rgba(200,225,245,${0.07 * c.open})`; g.fillRect(0, 0, ...SHEET); }
      g.strokeStyle = `rgba(241,236,226,${0.28 * c.open})`; g.lineWidth = 2; g.strokeRect(0, 0, ...SHEET);
      g.save(); g.beginPath(); g.rect(0, 0, ...SHEET); g.clip();
      const done = reached <= z + 0.05;
      g.globalAlpha = c.open > 0.3 && done && z !== first ? 0.45 : 1;
      shape(g, s, { tail: false });
      g.restore();
      if (done && z === first) outline(g, s, '#1769ff', 7);
      if (c.open > 0.3 && done) { g.strokeStyle = z === first ? '#1769ff' : '#e8593f'; g.lineWidth = 4; g.beginPath(); g.arc(at[0], at[1], 13, 0, 7); g.stroke(); }
      g.restore();
      // the needle goes down behind the layers it has not reached yet
      if (z === Math.max(0, Math.ceil(reached)) || (z === last && reached > last)) {
        const [x0, y0] = tipOf(last + 1.6);
        const [x1, y1] = tipOf(reached);
        g.strokeStyle = '#fffaf0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      }
    });
    const [x, y] = tipOf(reached);
    g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
    if (c.drop >= 1 && w > 560) STACK.forEach((s, z) => { if (c.open > 0.5) { const [px, py] = put(plane(w, h, c.open, z), [800, 0]); note(g, z === first ? `${NAMES[s.kind]}: that is it` : z > first ? 'not here' : 'nobody asks', Math.min(px + 14, w - 120), py + 14, { size: 13, back: z === first ? '#1769ff' : '#2c2820', colour: z === first ? '#fff' : '#cfc7b7' }); } });
  });
  const aim = (e) => { const { clientWidth: w, clientHeight: h } = ref.current; const [x, y] = back(plane(w, h, a.current.open, STACK.length - 1), spot(e, ref.current)); setAt([Math.max(5, Math.min(795, x)), Math.max(5, Math.min(495, y))]); };
  return (
    <>
      <Wide ref={ref} style={{ cursor: 'crosshair' }} role="img" aria-label={`Five layers of the poster. The needle touches ${first < 0 ? 'nothing' : NAMES[STACK[first].kind]}.`} onPointerDown={aim} />
      <Tools>
        <Row><span>Pull the poster apart</span><Range min="0" max="1" step="0.01" value={apart} onChange={(e) => setApart(Number(e.target.value))} aria-label="How far the layers are apart" /></Row>
        <Row><span>Needle</span><Range min="60" max="740" value={at[0]} onChange={(e) => setAt([Number(e.target.value), at[1]])} aria-label="Where the needle goes down, from left to right" /></Row>
        <Say aria-live="polite">{first < 0 ? 'Only sky here. Nothing is chosen.' : `The needle stops at ${NAMES[STACK[first].kind]}. ${STACK.length - first === 1 ? 'It was on top, so nobody else had to be asked.' : `It asked ${STACK.length - first} of ${STACK.length}, from the top.`}`} Click the top sheet to try another place.</Say>
      </Tools>
    </>
  );
};

/* ---------- 4: not asking everybody ---------- */

const Search = () => {
  const ref = useRef(null);
  const [smart, setSmart] = useState(false);
  const [at, setAt] = useState([0.42, 0.45]);
  const [told, setTold] = useState([0, 0]);
  const W = [1000, 560];
  const all = useMemo(() => { const r = random(77); return Array.from({ length: 640 }, (_, id) => { const s = 13 + r() * 14; const tight = r() < 0.55; return { id, c: id, kind: 'kite', x: tight ? 250 + 300 * (r() + r() - 0.6) : r() * W[0], y: tight ? 190 + 220 * (r() + r() - 0.5) : r() * W[1], w: s, h: s * 1.35, r: (r() - 0.5) * 1.2 }; }).filter((s) => s.x > 8 && s.y > 8 && s.x < 992 && s.y < 552); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tree = useMemo(() => new Quarters(all, [0, 0, ...W]), [all]); // eslint-disable-line react-hooks/exhaustive-deps
  const wave = useRef(0);
  useEffect(() => { wave.current = 0; }, [smart]);
  useFrames(ref, (dt, t) => {
    const { g, w, h } = sharp(ref.current);
    const [kx, ky] = [w / W[0], h / W[1]];
    wave.current = Math.min(1, wave.current + dt * 1.6);
    const p = [at[0] * W[0], at[1] * W[1]];
    const way = tree.way(p);
    const few = smart && way.length ? way[way.length - 1].shapes : all;
    const ask = new Set(few.map((s) => s.id));
    const hit = topmost(few, p);
    sky(g, w, h, 0.5);
    if (smart) {
      const lines = (q, deep) => { if (!q.parts || deep / 7 > wave.current) return; const [x, y, a, b] = q.box; g.strokeStyle = `rgba(20,30,50,${0.42 - deep * 0.045})`; g.lineWidth = 1; g.beginPath(); g.moveTo((x + a / 2) * kx, y * ky); g.lineTo((x + a / 2) * kx, (y + b) * ky); g.moveTo(x * kx, (y + b / 2) * ky); g.lineTo((x + a) * kx, (y + b / 2) * ky); g.stroke(); q.parts.forEach((c) => lines(c, deep + 1)); };
      lines(tree, 0);
      way.forEach((q, i) => { const [x, y, a, b] = q.box; g.fillStyle = i === way.length - 1 ? 'rgba(255,250,235,.62)' : 'rgba(255,250,235,.07)'; g.fillRect(x * kx, y * ky, a * kx, b * ky); });
    }
    const k = Math.min(kx, ky) * 1.05;
    all.forEach((s, i) => {
      g.save(); g.translate(s.x * kx, s.y * ky); g.rotate(s.r); g.globalAlpha = ask.has(s.id) ? 1 : 0.5;
      kite(g, { ...s, w: s.w * k, h: s.h * k }, { plain: true });
      g.restore();
      if (!smart && !still() && Math.floor(t * 900) % all.length > i - 40 && Math.floor(t * 900) % all.length <= i) { g.strokeStyle = '#e8593f'; g.lineWidth = 2; g.beginPath(); g.arc(s.x * kx, s.y * ky, s.w * k * 0.9, 0, 7); g.stroke(); }
    });
    if (hit >= 0) { const s = few[hit]; g.save(); g.translate(s.x * kx, s.y * ky); g.scale(k, k); outline(g, { ...s, x: 0, y: 0 }, '#1769ff', 4 / k); g.restore(); }
    g.strokeStyle = '#16140f'; g.lineWidth = 2.5; g.beginPath(); g.arc(p[0] * kx, p[1] * ky, 12, 0, 7); g.stroke();
    if (told[0] !== few.length || told[1] !== way.length) setTold([few.length, way.length]);
  });
  const go = (e) => { const [x, y] = spot(e, ref.current); setAt([Math.max(0, Math.min(1, x / ref.current.clientWidth)), Math.max(0, Math.min(1, y / ref.current.clientHeight))]); };
  return (
    <>
      <Wide ref={ref} role="img" aria-label={`${all.length} kites, ${told[0]} of which are asked`} onPointerMove={go} onPointerDown={go} style={{ cursor: 'crosshair' }} />
      <Tools>
        <Row role="group" aria-label="How to find the kite under the pointer">
          <Btn type="button" $on={!smart} aria-pressed={!smart} onClick={() => setSmart(false)}>Ask every kite</Btn>
          <Btn type="button" $on={smart} aria-pressed={smart} onClick={() => setSmart(true)}>Cut the sky into quarters</Btn>
        </Row>
        <Say aria-live="off">{smart ? `Asked ${told[0]} of ${all.length}, after ${told[1] - 1} cuts. Where it is crowded there are more cuts.` : `Asked all ${all.length}. And again, for every bit the pointer moves.`} Move over the sky.</Say>
      </Tools>
    </>
  );
};

/* ---------- 5, 6: pulling, and falling into line ---------- */

const Pulling = () => {
  const [s, set] = useState({ drag: null, history: { past: [] } });
  return (
    <>
      <Board handles dots onChange={set} label="A kite with handles" />
      <Tools><Say aria-live="polite">{s.drag?.how === 'size' ? 'Your corner moves. The one across from it is nailed down.' : s.drag?.how === 'turn' ? 'It turns about its middle. Hold Shift for steps of 15 degrees.' : s.drag ? 'Every dot is a message from your hand.' : s.history.past.length ? `You let go, and all those dots became one thing to remember. ${s.history.past.length} so far.` : 'Pull a corner of the red kite, or the round knob above it.'}</Say></Tools>
    </>
  );
};

const Magnets = () => {
  const [near, setNear] = useState(9);
  return (
    <>
      <Board magnets={near} label="Kites that fall into line" first={[POSTER[2], { ...POSTER[0], x: 400, y: 110 }, { ...POSTER[4], x: 180, y: 250, r: 0 }, { ...POSTER[4], id: 6, x: 620, y: 250, r: 0, c: 3 }, { ...POSTER[3], x: 470, y: 300, r: 0 }]} />
      <Tools>
        <Row><span>Pull of the lines</span><Range min="0" max="40" value={near} onChange={(e) => setNear(Number(e.target.value))} aria-label="How near is near enough, in pixels" /><output>{near} px</output></Row>
        <Say aria-live="polite">{near === 0 ? 'No help at all. Try to hang the red kite exactly under the sun.' : near > 24 ? 'Too strong. It jumps, and you cannot put it where you want.' : 'Drag the red kite under the sun, then level with the two others.'}</Say>
      </Tools>
    </>
  );
};

/* ---------- 7: one door ---------- */

const FROM = ['Mouse', 'Arrow key', 'Number field', 'A friend'];
const Doors = () => {
  const ref = useRef(null);
  const [one, setOne] = useState(false);
  const [locked, setLocked] = useState(false);
  const c = useRef({ dots: [], x: 0, seen: 0, wait: 0, turn: 0, in: 0, out: 0, shake: 0 });
  const [n, setN] = useState([0, 0]);
  const send = (from) => c.current.dots.push({ from, k: 0, back: false });
  useFrames(ref, (dt) => {
    const { g, w, h } = sharp(ref.current);
    const m = c.current;
    const small = w < 620;
    g.fillStyle = '#16140f'; g.fillRect(0, 0, w, h);
    if (!still()) { m.wait -= dt; if (m.wait <= 0) { m.wait = 0.75; send(m.turn % 4); m.turn += 1; } }
    const ys = FROM.map((_, i) => h * (0.17 + i * 0.22));
    const left = small ? 96 : 170;
    const door = w * (small ? 0.52 : 0.46);
    const goal = [w - (small ? 74 : 160), h * 0.5];
    // Without one door, everybody has a way of their own, and the last one was written later.
    const path = (i, k) => {
      const a = [left, ys[i]];
      const b = one ? [door, h * 0.5] : [door, ys[i]];
      const e = [goal[0] - (small ? 52 : 104), goal[1]];
      if (k < 0.5) { const u = ease(k * 2); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      const u = ease(k * 2 - 1); return [b[0] + (e[0] - b[0]) * u, b[1] + (e[1] - b[1]) * u];
    };
    const guard = (i) => (one ? locked : locked && i !== 3);
    FROM.forEach((name, i) => {
      g.strokeStyle = 'rgba(241,236,226,.22)'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 1.001; k += 0.04) { const p = path(i, k); if (k) g.lineTo(...p); else g.moveTo(...p); } g.stroke();
      note(g, name, left - 14, ys[i], { align: 'right', size: small ? 12 : 15, back: PAPERS[i][0], colour: '#fff' });
      if (!one || i === 0) {
        const [x, y] = path(i, 0.5);
        const shut = one ? locked : guard(i);
        g.fillStyle = shut ? '#e8593f' : '#7fc2a5'; g.fillRect(x - 7, y - (one ? 44 : 19), 14, one ? 88 : 38);
        if (locked && !one && i === 3 && !small) note(g, 'nobody told this one', x + 20, y - 26, { size: 13, back: '#e9b949' });
      }
    });
    m.dots = m.dots.filter((d) => {
      const stop = 0.5;
      if (d.back) { d.k -= dt * 0.9; d.life = (d.life ?? 1) - dt * 1.4; if (d.life <= 0) return false; } else {
        const was = d.k; d.k += dt * 0.5;
        if (was < stop && d.k >= stop && guard(d.from)) { d.k = stop - 0.02; d.back = true; m.out += 1; setN([m.in, m.out]); }
        if (d.k >= 1) { m.x += 1; m.in += 1; m.shake = locked ? 1 : 0; setN([m.in, m.out]); return false; }
      }
      const p = path(d.from, Math.max(0, d.k));
      g.globalAlpha = d.life ?? 1; g.save(); g.translate(...p); g.scale(0.9, 0.9); kite(g, { id: d.from, c: d.from, w: 22, h: 30 }, { flat: true }); g.restore(); g.globalAlpha = 1;
      return true;
    });
    m.seen += (m.x - m.seen) * Math.min(1, dt * 7);
    m.shake = Math.max(0, m.shake - dt * 1.2);
    const [pw, ph] = small ? [104, 78] : [208, 144];
    g.save(); g.translate(goal[0] + Math.sin(m.shake * 40) * 6 * m.shake, goal[1]);
    g.beginPath(); g.rect(-pw / 2, -ph / 2, pw, ph); g.save(); g.clip(); g.translate(-pw / 2, -ph / 2); sky(g, pw, ph, 0.5); g.translate(pw * (0.18 + 0.64 * (0.5 - 0.5 * Math.cos(m.seen * 0.35))), ph * 0.46); kite(g, { id: 0, c: 0, w: pw * 0.18, h: pw * 0.24 }, { t: m.seen }); g.restore();
    g.strokeStyle = m.shake > 0 ? '#e8593f' : '#f1ece2'; g.lineWidth = m.shake > 0 ? 5 : 2; g.strokeRect(-pw / 2, -ph / 2, pw, ph);
    g.restore();
    if (m.shake > 0) note(g, 'it was locked!', goal[0], goal[1] + ph / 2 + 22, { align: 'center', size: 13, back: '#e8593f', colour: '#fff' });
  });
  return (
    <>
      <Wide ref={ref} $h="clamp(280px, 34vw, 400px)" role="img" aria-label={one ? 'Four sources, one door, one drawing' : 'Four sources, each with a way of its own into the drawing'} />
      <Tools>
        <Row role="group" aria-label="How changes get in">
          <Btn type="button" $on={!one} aria-pressed={!one} onClick={() => setOne(false)}>Everybody has their own way in</Btn>
          <Btn type="button" $on={one} aria-pressed={one} onClick={() => setOne(true)}>One door</Btn>
          <Btn type="button" $on={locked} aria-pressed={locked} onClick={() => setLocked(!locked)}>{locked ? 'Unlock the drawing' : 'Lock the drawing'}</Btn>
        </Row>
        <Row><span>Send one yourself</span>{FROM.map((f, i) => <Btn key={f} type="button" onClick={() => send(i)}>{f}</Btn>)}</Row>
        <Say aria-live="polite">{!locked ? `${n[0]} changes got in. Lock the drawing and watch who still gets through.` : one ? 'One door, one lock. Whoever comes tomorrow has to go through it too.' : 'Three ways were locked. The fourth was built later, for a friend, by somebody who did not know.'}</Say>
      </Tools>
    </>
  );
};

/* ---------- 8: the film of what you did ---------- */

const STEPS = [
  ['moved the kite', (l) => l.map((s) => (s.id === 4 ? { ...s, x: 250, y: 250 } : s))],
  ['made it bigger', (l) => l.map((s) => (s.id === 4 ? { ...s, w: 150, h: 196 } : s))],
  ['turned it', (l) => l.map((s) => (s.id === 4 ? { ...s, r: 0.5 } : s))],
  ['added a kite', (l) => [...l, { id: 7, kind: 'kite', x: 620, y: 300, w: 84, h: 110, r: -0.2, c: 3 }]],
];
const OTHER = ['another colour', (l) => l.map((s) => (s.id === 4 ? { ...s, c: 5 } : s))];

const Film = () => {
  const ref = useRef(null);
  const frames = useMemo(() => STEPS.reduce((all, [name, f]) => [...all, { name, list: f(all[all.length - 1].list) }], [{ name: 'the start', list: POSTER }]), []);
  const [film, setFilm] = useState(frames);
  const [at, setAt] = useState(4);
  const m = useRef({ x: 4, falling: [] });
  const change = () => {
    const lost = film.slice(at + 1);
    m.current.falling = lost.map((f, i) => ({ ...f, i: at + 1 + i, y: 0, v: -90 - 50 * i, r: 0 }));
    setFilm([...film.slice(0, at + 1), { name: OTHER[0], list: OTHER[1](film[at].list) }]);
    setAt(at + 1);
  };
  useFrames(ref, (dt) => {
    const { g, w, h } = sharp(ref.current);
    const c = m.current;
    c.x += (at - c.x) * (still() ? 1 : Math.min(1, dt * 7));
    g.fillStyle = '#16140f'; g.fillRect(0, 0, w, h);
    const bw = Math.min(w * 0.62, (h * 0.52 * 8) / 5);
    const bh = (bw * 5) / 8;
    const small = Math.min(w / 5.6, 158);
    const sh = (small * 5) / 8;
    const paint = (list, x, y, pw) => { const k = pw / SHEET[0]; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, pw, (pw * 5) / 8); g.clip(); g.scale(k, k); sky(g, ...SHEET, 0.5); list.forEach((s) => shape(g, s, { t: 0 })); g.restore(); };
    paint(film[at].list, (w - bw) / 2, 14, bw);
    note(g, film[at].name, w / 2, 14 + bh - 22, { align: 'center' });
    const y0 = 14 + bh + 34;
    const gap = small + 14;
    const from = w / 2 - small / 2 - c.x * gap;
    film.forEach((f, i) => {
      const x = from + i * gap;
      if (x > w || x < -small) return;
      g.globalAlpha = i > at ? 0.4 : 1;
      g.fillStyle = '#0b0a08'; g.fillRect(x - 7, y0 - 14, small + 14, sh + 28);
      g.fillStyle = '#6b6455'; for (let k = 0; k < 8; k += 1) { g.fillRect(x + (k * small) / 8 + 3, y0 - 10, small / 16, 5); g.fillRect(x + (k * small) / 8 + 3, y0 + sh + 5, small / 16, 5); }
      paint(f.list, x, y0, small); g.globalAlpha = 1;
    });
    g.strokeStyle = '#e9b949'; g.lineWidth = 4; g.strokeRect(w / 2 - small / 2 - 3, y0 - 3, small + 6, sh + 6);
    c.falling = c.falling.filter((f) => {
      f.v += 900 * dt; f.y += f.v * dt; f.r += dt * (f.i % 2 ? 1.1 : -0.8);
      g.save(); g.translate(from + f.i * gap + small / 2, y0 + sh / 2 + f.y); g.rotate(f.r); paint(f.list, -small / 2, -sh / 2, small); g.restore();
      return f.y < h;
    });
  });
  return (
    <>
      <Wide ref={ref} $h="clamp(330px, 46vw, 520px)" role="img" aria-label={`A strip of film with ${film.length} pictures. You are at ${at + 1}: ${film[at].name}.`} />
      <Tools>
        <Row>
          <Btn type="button" disabled={at === 0} onClick={() => setAt(at - 1)}>Undo</Btn>
          <Btn type="button" disabled={at === film.length - 1} onClick={() => setAt(at + 1)}>Redo</Btn>
          <Btn type="button" $on={at < film.length - 1} disabled={at === film.length - 1} onClick={change}>Change something here</Btn>
          <Btn type="button" onClick={() => { setFilm(frames); setAt(4); }}>New film</Btn>
        </Row>
        <Say aria-live="polite">{film[at].name === OTHER[0] ? 'You took another road, and the old future fell off the table. Redo has nothing left to show.' : at < film.length - 1 ? 'You can still go forward. Or change something from here, and watch the rest of the film.' : 'Go back two or three pictures.'}</Say>
      </Tools>
    </>
  );
};

/* ---------- 9: only what shows ---------- */

const Window = () => {
  const ref = useRef(null);
  const map = useRef(null);
  const [lazy, setLazy] = useState(false);
  const [told, setTold] = useState([0, 0]);
  const FIELD = [6400, 4000];
  const all = useMemo(() => { const r = random(9); return Array.from({ length: 5000 }, (_, id) => { const s = 40 + r() * 60; return { id, c: id, kind: 'kite', x: r() * FIELD[0], y: r() * FIELD[1], w: s, h: s * 1.32, r: (r() - 0.5) * 0.9 }; }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const c = useRef({ x: 3000, y: 1800, held: null, cost: [], shown: 0, vx: 60, vy: 22 });
  const behind = useRef(null);
  useFrames(ref, (dt) => {
    const { g, w, h } = sharp(ref.current);
    const m = c.current;
    if (!m.held && !still()) { m.x += m.vx * dt; m.y += m.vy * dt; if (m.x < 0 || m.x > FIELD[0] - w) m.vx *= -1; if (m.y < 0 || m.y > FIELD[1] - h) m.vy *= -1; }
    m.x = Math.max(0, Math.min(FIELD[0] - w, m.x)); m.y = Math.max(0, Math.min(FIELD[1] - h, m.y));
    const t0 = performance.now();
    sky(g, w, h, 0.5);
    let painted = 0;
    for (let i = 0; i < all.length; i += 1) {
      const s = all[i];
      const [x, y] = [s.x - m.x, s.y - m.y];
      if (!(lazy && (x < -90 || y < -90 || x > w + 90 || y > h + 90))) { painted += 1; g.save(); g.translate(x, y); g.rotate(s.r); kite(g, s, { flat: true }); g.restore(); }
    }
    m.cost.push(performance.now() - t0); if (m.cost.length > 20) m.cost.shift();
    if (t0 - m.shown > 350) { m.shown = t0; setTold([painted, m.cost.reduce((a, b) => a + b, 0) / m.cost.length]); }
    const { g: q, w: mw, h: mh } = sharp(map.current);
    const [kx, ky] = [mw / FIELD[0], mh / FIELD[1]];
    if (!behind.current || behind.current.w !== mw) {
      // every kite as a dot, painted once and kept
      const d = document.createElement('canvas'); d.width = mw * 2; d.height = mh * 2; const e = d.getContext('2d'); e.scale(2, 2);
      all.forEach((s) => { e.fillStyle = PAPERS[s.c % PAPERS.length][0]; e.fillRect(s.x * kx - 1, s.y * ky - 1, 2, 2); });
      behind.current = { d, w: mw };
    }
    q.fillStyle = '#0b0a08'; q.fillRect(0, 0, mw, mh);
    q.globalAlpha = lazy ? 0.22 : 1; q.drawImage(behind.current.d, 0, 0, mw, mh); q.globalAlpha = 1;
    q.save(); q.beginPath(); q.rect(m.x * kx, m.y * ky, w * kx, h * ky); q.clip(); q.drawImage(behind.current.d, 0, 0, mw, mh); q.restore();
    q.strokeStyle = '#fffaf0'; q.lineWidth = 2; q.strokeRect(m.x * kx, m.y * ky, w * kx, h * ky);
  });
  const look = (e) => { const b = map.current.getBoundingClientRect(); c.current.held = true; c.current.x = ((e.clientX - b.left) / b.width) * FIELD[0] - ref.current.clientWidth / 2; c.current.y = ((e.clientY - b.top) / b.height) * FIELD[1] - ref.current.clientHeight / 2; };
  return (
    <>
      <Two>
        <div><small>What you see</small><Wide ref={ref} $h="clamp(240px, 32vw, 420px)" role="img" aria-label="A part of a very large sky full of kites" /></div>
        <div><small>Everything there is. Drag the frame.</small><Wide ref={map} style={{ aspectRatio: '8 / 5', height: 'auto', cursor: 'move', touchAction: 'none' }} role="img" aria-label="The whole sky, 5,000 kites as dots" onPointerDown={(e) => { map.current.setPointerCapture(e.pointerId); look(e); }} onPointerMove={(e) => { if (c.current.held) look(e); }} onPointerUp={() => { c.current.held = null; }} onPointerCancel={() => { c.current.held = null; }} /></div>
      </Two>
      <Tools>
        <Row role="group" aria-label="What is painted">
          <Btn type="button" $on={!lazy} aria-pressed={!lazy} onClick={() => setLazy(false)}>Paint all 5,000</Btn>
          <Btn type="button" $on={lazy} aria-pressed={lazy} onClick={() => setLazy(true)}>Paint what shows</Btn>
        </Row>
        <Say aria-live="off">{told[0].toLocaleString('en-US')} kites painted, {told[1] < 1 ? 'less than 1' : Math.round(told[1])} ms for each picture on your device. You have 16.</Say>
      </Tools>
    </>
  );
};

/* ---------- The end: your poster ---------- */

const Poster = () => {
  const board = useRef(null);
  const [s, set] = useState({ history: { past: [], future: [], now: POSTER }, sel: 4 });
  const [fly, setFly] = useState(false);
  const [n, setN] = useState(0);
  const add = (kind) => {
    const sizes = { kite: [84, 112], sun: [90, 90], cloud: [170, 66] };
    const [w, h] = sizes[kind];
    board.current.add({ kind, x: 160 + ((n * 173) % 480), y: 130 + ((n * 89) % 190), w, h, r: kind === 'kite' ? ((n % 5) - 2) * 0.14 : 0, c: n + 2 });
    setN(n + 1);
  };
  const keep = () => {
    const to = document.createElement('canvas'); to.width = 1600; to.height = 1000;
    board.current.paint(to.getContext('2d'), 1600);
    const a = document.createElement('a'); a.download = 'kite-day.png'; a.href = to.toDataURL('image/png'); a.click();
  };
  const kites = s.history.now.filter((x) => x.kind === 'kite').length;
  return (
    <>
      <Board ref={board} handles magnets={7} fly={fly} late={fly} onChange={set} label="Your poster" />
      <Tools>
        <Row>
          <Btn type="button" $on={!fly} aria-pressed={fly} onClick={() => setFly(!fly)}>{fly ? 'Bring them down' : 'Let them fly'}</Btn>
          <Btn type="button" onClick={keep}>Keep the poster</Btn>
        </Row>
        <Row>
          {[['kite', 'Add a kite'], ['sun', 'a sun'], ['cloud', 'a cloud']].map(([k, label]) => <Btn key={k} type="button" disabled={fly} onClick={() => add(k)}>{label}</Btn>)}
          <Btn type="button" disabled={fly || !s.history.now.some((x) => x.id === s.sel && x.kind === 'kite')} onClick={() => board.current.change((x) => ({ ...x, c: (x.c ?? x.id) + 1 }))}>Other paper</Btn>
          <Btn type="button" disabled={fly || !s.history.now.some((x) => x.id === s.sel)} onClick={() => board.current.remove()}>Take it away</Btn>
          <Btn type="button" disabled={fly || !s.history.past.length} onClick={() => board.current.undo()}>Undo</Btn>
          <Btn type="button" disabled={fly || !s.history.future.length} onClick={() => board.current.redo()}>Redo</Btn>
        </Row>
        <Say aria-live="polite">{fly ? `${kites} ${kites === 1 ? 'kite' : 'kites'} in the evening wind.` : 'Move, pull, turn. It falls into line by itself, and every mistake can be undone. When it is done, let them fly.'}</Say>
      </Tools>
    </>
  );
};

export const KITE_PIECES = { Remember, Glass, Layers, Search, Pulling, Magnets, Doors, Film, Window, Poster };
