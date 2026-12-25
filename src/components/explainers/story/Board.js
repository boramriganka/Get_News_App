import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import styled from 'styled-components';
import { begin, commit, face, handleAt, pull, redo, resize, toScreen, toSheet, topmost, undo } from '../../../explainers/stories/board';
import { POSTER, SHEET, note, outline, shape, sky } from './kiteArt';
import { sharp } from './figure';
import { still, useFrames, useGrab } from './useFrames';

const Canvas = styled.canvas`
  display: block;
  width: 100%;
  aspect-ratio: ${({ $ratio }) => $ratio || '8 / 5'};
  touch-action: pan-y;
  cursor: grab;
  &:active { cursor: grabbing; }
  &:focus-visible { outline: 3px solid #e9b949; outline-offset: 3px; }
`;

const HANDLES = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const BLUE = '#1769ff';

// One small drawing tool, with its skills switched on one by one:
//   handles, magnets (how strong, in pixels of the screen), dots (where the hand has been),
//   ghost (what happens if the zoom is ignored), fly (the kites are let go)
const Board = forwardRef(({ view = { x: 0, y: 0, zoom: 1 }, handles, magnets = 0, dots, ghost, fly, late, first = POSTER, start = 4, onChange, label, ratio }, out) => {
  const ref = useRef(null);
  const m = useRef({ h: begin(first), sel: start, drag: null, lines: null, trail: [], wind: 0, settle: 1, count: 0 });
  const tell = () => onChange?.({ history: m.current.h, sel: m.current.sel, drag: m.current.drag, count: m.current.count });

  // The view is given in sheet widths; the canvas may have any size.
  const now = () => { const k = ref.current.clientWidth / SHEET[0]; return { x: view.x * k, y: view.y * k, zoom: view.zoom * k }; };
  const shapes = () => { const { h, drag } = m.current; return drag?.to ? h.now.map((s) => (s.id === drag.to.id ? drag.to : s)) : h.now; };

  const save = (next) => { m.current.h = commit(m.current.h, next); tell(); };
  useImperativeHandle(out, () => ({
    undo: () => { m.current.h = undo(m.current.h); tell(); },
    redo: () => { m.current.h = redo(m.current.h); tell(); },
    add: (s) => { const id = Math.max(0, ...m.current.h.now.map((x) => x.id)) + 1; m.current.sel = id; save([...m.current.h.now, { ...s, id }]); },
    remove: () => { const { sel, h } = m.current; if (h.now.some((s) => s.id === sel)) { m.current.sel = null; save(h.now.filter((s) => s.id !== sel)); } },
    change: (f) => { const { sel, h } = m.current; if (h.now.some((s) => s.id === sel)) save(h.now.map((s) => (s.id === sel ? f(s) : s))); },
    reset: () => { m.current.h = begin(first); m.current.sel = start; tell(); },
    canvas: () => ref.current,
    paint: (g, w) => { const k = w / SHEET[0]; g.save(); g.scale(k, k); sky(g, ...SHEET, late ? 1 : 0.5); m.current.h.now.forEach((s) => shape(g, s)); g.restore(); },
  }));

  const point = (e) => { const b = ref.current.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const spin = (s, v) => { const [x, y] = toScreen(handleAt(s, [0, -1]), v); const r = s.r || 0; return [x + Math.sin(r) * 30, y - Math.cos(r) * 30]; };

  const down = (e) => {
    if (fly) return;
    const p = point(e);
    const v = now();
    const c = m.current;
    const chosen = c.h.now.find((s) => s.id === c.sel);
    c.trail = [p]; c.count = 0; c.fold = 0;
    if (handles && chosen) {
      const near = (q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 20;
      if (near(spin(chosen, v))) c.drag = { how: 'turn', was: chosen, from: p };
      else { const h = HANDLES.find((x) => near(toScreen(handleAt(chosen, x), v))); if (h) c.drag = { how: 'size', handle: h, was: chosen, from: p }; }
      if (c.drag) { ref.current.setPointerCapture(e.pointerId); tell(); return; }
    }
    const i = topmost(c.h.now, toSheet(p, v));
    const s = c.h.now[i];
    if (!s || s.kind === 'roofs') { c.sel = null; tell(); return; }
    c.sel = s.id;
    c.drag = { how: 'move', was: s, from: p };
    ref.current.setPointerCapture(e.pointerId);
    tell();
  };

  const move = (e) => {
    const c = m.current;
    const { drag } = c;
    if (!drag) return;
    const p = point(e);
    const v = now();
    c.count += 1;
    c.trail.push(p);
    if (c.trail.length > 90) c.trail.shift();
    const { was, from } = drag;
    if (drag.how === 'move') {
      const d = [(p[0] - from[0]) / v.zoom, (p[1] - from[1]) / v.zoom];
      let to = { ...was, x: was.x + d[0], y: was.y + d[1] };
      c.lines = null;
      if (magnets) { const hit = pull(to, c.h.now.filter((s) => s.id !== was.id && s.kind !== 'roofs'), magnets / v.zoom); to = hit.shape; c.lines = hit; }
      drag.to = to;
      drag.wrong = ghost ? { ...was, x: was.x + (p[0] - from[0]) / (v.zoom / view.zoom), y: was.y + (p[1] - from[1]) / (v.zoom / view.zoom) } : null;
    } else if (drag.how === 'size') drag.to = resize(was, drag.handle, toSheet(p, v));
    else { let r = face(was, toSheet(p, v)); if (e.shiftKey) r = Math.round(r / (Math.PI / 12)) * (Math.PI / 12); drag.to = { ...was, r }; }
    drag.at = p;
    tell();
  };

  const up = () => {
    const c = m.current;
    const { drag } = c;
    c.drag = null; c.lines = null; c.fold = 1;
    if (drag?.to) save(c.h.now.map((s) => (s.id === drag.to.id ? drag.to : s))); else tell();
  };

  const key = (e) => {
    const by = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    const c = m.current;
    if (by && c.sel) { e.preventDefault(); save(c.h.now.map((s) => (s.id === c.sel ? { ...s, x: s.x + by[0], y: s.y + by[1] } : s))); } else if ((e.key === 'Delete' || e.key === 'Backspace') && c.sel && handles) { e.preventDefault(); const id = c.sel; c.sel = null; save(c.h.now.filter((s) => s.id !== id)); } else if (e.key === 'Escape' && c.drag) { c.drag = null; c.lines = null; tell(); }
  };

  useGrab(ref, (p) => {
    if (fly) return false;
    const v = now();
    const { h, sel } = m.current;
    const chosen = handles && h.now.find((s) => s.id === sel);
    if (chosen && [...HANDLES.map((q) => toScreen(handleAt(chosen, q), v)), spin(chosen, v)].some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 24)) return true;
    const s = h.now[topmost(h.now, toSheet(p, v))];
    return !!s && s.kind !== 'roofs';
  });

  useFrames(ref, (dt, t) => {
    const { g, w, h } = sharp(ref.current);
    const v = now();
    const c = m.current;
    const calm = still();
    c.wind += ((fly ? 1 : 0) - c.wind) * Math.min(1, dt * 1.2);
    sky(g, w, h, late ? 1 : 0.5);
    const list = shapes();
    const hand = [SHEET[0] * 0.5, SHEET[1] * 0.93];
    const flown = (s) => {
      if (s.kind !== 'kite' || c.wind < 0.01) return s;
      const k = c.wind * (calm ? 0.2 : 1);
      return { ...s, x: s.x + k * (Math.sin(t * 0.7 + s.id * 1.9) * 26 + Math.sin(t * 1.9 + s.id) * 7), y: s.y + k * (Math.cos(t * 0.9 + s.id * 2.3) * 17 - 14), r: (s.r || 0) * (1 - 0.6 * k) + k * Math.sin(t * 1.3 + s.id) * 0.22 };
    };
    g.save();
    g.translate(v.x, v.y); g.scale(v.zoom, v.zoom);
    list.map(flown).forEach((s) => {
      if (s.kind === 'kite' && c.wind > 0.01) {
        g.strokeStyle = `rgba(255,250,235,${0.75 * c.wind})`; g.lineWidth = 1.4;
        const from = [hand[0] + ((s.id * 97) % 520) - 260, hand[1]];
        g.beginPath(); g.moveTo(...from); g.quadraticCurveTo((from[0] + s.x) / 2 + 30, (from[1] + s.y) / 2 + 60, s.x, s.y - s.h * 0.1); g.stroke();
      }
      shape(g, s, { t: calm ? 0 : t });
    });
    if (c.drag?.wrong) { g.globalAlpha = 0.45; shape(g, c.drag.wrong, { t: 0, tail: false }); g.globalAlpha = 1; outline(g, c.drag.wrong, '#e8593f', 2.5 / v.zoom); }
    const chosen = list.find((s) => s.id === c.sel);
    if (chosen && !fly) outline(g, chosen, BLUE, 2.5 / v.zoom);
    g.restore();

    // From here on in pixels of the screen: what belongs to the tool and not to the drawing.
    if (chosen && handles && !fly) {
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((q) => toScreen(handleAt(chosen, q), v));
      g.strokeStyle = BLUE; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.beginPath(); corners.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.stroke(); g.setLineDash([]);
      const top = toScreen(handleAt(chosen, [0, -1]), v);
      const knob = spin(chosen, v);
      g.beginPath(); g.moveTo(...top); g.lineTo(...knob); g.stroke();
      if (c.drag?.how === 'turn') {
        const mid = toScreen([chosen.x, chosen.y], v);
        const a = (chosen.r || 0) - Math.PI / 2;
        g.fillStyle = 'rgba(23,105,255,.20)'; g.beginPath(); g.moveTo(...mid); g.arc(mid[0], mid[1], 74, (c.drag.was.r || 0) - Math.PI / 2, a, Math.sin(a - (c.drag.was.r || 0) + Math.PI / 2) < 0); g.closePath(); g.fill();
        note(g, `${Math.round(((chosen.r || 0) * 180) / Math.PI)}\u00b0`, mid[0] + 84, mid[1]);
      }
      HANDLES.forEach((q) => { const [x, y] = toScreen(handleAt(chosen, q), v); const a = w < 520 ? 3.5 : 5.5; g.fillStyle = '#fff'; g.fillRect(x - a, y - a, a * 2, a * 2); g.strokeRect(x - a, y - a, a * 2, a * 2); });
      g.fillStyle = '#fff'; g.beginPath(); g.arc(knob[0], knob[1], w < 520 ? 5 : 7, 0, 7); g.fill(); g.stroke();
      if (c.drag?.how === 'size') {
        const pin = toScreen(handleAt(chosen, c.drag.handle.map((x) => -x)), v);
        const beat = 11 + 3 * Math.sin(t * 6);
        g.fillStyle = '#e8593f'; g.beginPath(); g.arc(pin[0], pin[1], 6, 0, 7); g.fill();
        g.strokeStyle = '#e8593f'; g.lineWidth = 2; g.beginPath(); g.arc(pin[0], pin[1], beat, 0, 7); g.stroke();
        if (w > 520) note(g, 'this one stays', pin[0], pin[1] + (pin[1] > h * 0.7 ? -30 : 30), { align: 'center', size: 14 });
      }
    }
    if (c.lines) {
      const line = (a, b) => { g.strokeStyle = '#ff2d87'; g.lineWidth = 2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); [a, b].forEach((q) => { g.fillStyle = '#ff2d87'; g.beginPath(); g.arc(q[0], q[1], 4, 0, 7); g.fill(); }); };
      const s = c.lines.shape;
      if (c.lines.x) { const { line: x, to } = c.lines.x; line(toScreen([x, Math.min(s.y, to.y) - 40], v), toScreen([x, Math.max(s.y, to.y) + 40], v)); }
      if (c.lines.y) { const { line: y, to } = c.lines.y; line(toScreen([Math.min(s.x, to.x) - 40, y], v), toScreen([Math.max(s.x, to.x) + 40, y], v)); }
    }
    if (dots && c.trail.length > 1) {
      if (c.fold > 0) c.fold = Math.max(0, c.fold - dt * 0.9);
      const gather = c.drag ? 0 : 1 - c.fold;
      const goal = [w - 62, 40];
      c.trail.forEach(([x, y], i) => { const k = Math.min(1, Math.max(0, gather * 1.5 - (i / c.trail.length) * 0.5)); const e = k * k * (3 - 2 * k); g.globalAlpha = 1 - e * 0.9; g.fillStyle = '#16140f'; g.beginPath(); g.arc(x + (goal[0] - x) * e, y + (goal[1] - y) * e, 3.4, 0, 7); g.fill(); });
      g.globalAlpha = 1;
      note(g, c.drag ? `${c.count} moves` : '1 step', w - 20, 40, { align: 'right', back: c.drag ? '#f6f1e7' : '#e9b949' });
    }
    if (c.drag?.at && ghost) { const [x, y] = c.drag.at; g.strokeStyle = '#16140f'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke(); }
  });

  return <Canvas ref={ref} $ratio={ratio} tabIndex={0} role="application" aria-label={`${label}. Drag a shape, or choose one and use the arrow keys.`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { m.current.drag = null; }} onKeyDown={key} />;
});

Board.displayName = 'Board';
export default Board;
