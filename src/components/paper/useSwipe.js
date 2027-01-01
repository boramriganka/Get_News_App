import { useEffect, useRef } from 'react';

// Something that sticks to the finger. It waits until it is sure that the finger goes sideways
// (the browser keeps everything that goes up or down), moves one to one from there, and then
// decides by distance or by speed.
//   can(dir)        is there anything in that direction? 1 is the next, -1 the one before
//   start()         may return where the thing is right now, if it is still moving
//   move(d, dir, sure)   d in pixels; sure: letting go now would turn
//   end(dir, d, speed)   dir is 0 if it goes back to where it was
const SLOP = 7;
const EDGE = 22; // the phone's own way back starts there

export const decide = (d, speed, width) => {
  const fast = Math.abs(speed) > 0.32 && Math.abs(d) > 14;
  if (fast) return Math.sign(speed) === Math.sign(d) ? -Math.sign(d) : 0;
  return Math.abs(d) > width * 0.33 ? -Math.sign(d) : 0;
};

export const useSwipe = (ref, options) => {
  const latest = useRef(options);
  latest.current = options;
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let s = null;
    let ended = 0;
    const speed = (now) => {
      const old = s.trail.find((p) => now - p.t < 90) || s.trail[s.trail.length - 1];
      const last = s.trail[s.trail.length - 1];
      return now - last.t > 70 || last.t === old.t ? 0 : (last.x - old.x) / (last.t - old.t);
    };
    const down = (e) => {
      if (e.pointerType === 'mouse' || !e.isPrimary || latest.current.off || e.target.closest('input')) { s = null; return; }
      if (e.clientX < EDGE || e.clientX > window.innerWidth - EDGE || (window.visualViewport?.scale || 1) > 1.05) return;
      s = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, trail: [{ x: e.clientX, t: e.timeStamp }] };
    };
    const move = (e) => {
      if (!s || e.pointerId !== s.id) return;
      const [dx, dy] = [e.clientX - s.x, e.clientY - s.y];
      if (!s.on) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < SLOP) return;
        if (Math.abs(dx) < Math.abs(dy) * 1.15 || String(window.getSelection())) { s = null; return; }
        s.on = true;
        s.from = Math.sign(dx) * SLOP;
        s.was = latest.current.start?.() || 0;
        try { el.setPointerCapture(s.id); } catch { /* the finger is gone already */ }
      }
      s.trail.push({ x: e.clientX, t: e.timeStamp });
      if (s.trail.length > 12) s.trail.shift();
      // Where the finger wants to go counts from the finger, not from where the page was caught.
      s.own = dx - s.from;
      const d = s.own + s.was;
      const dir = s.own < 0 ? 1 : -1;
      s.d = latest.current.can(dir) ? d : Math.sign(d) * 70 * (1 - Math.exp(-Math.abs(d) / 180)); // nothing there: it gives a little
      latest.current.move(s.d, dir, latest.current.can(dir) && decide(s.own, 0, window.innerWidth) !== 0);
    };
    const up = (e) => {
      if (!s || e.pointerId !== s.id) return;
      const was = s;
      if (was.on) {
        const v = e.type === 'pointerup' ? speed(e.timeStamp) : 0;
        const dir = e.type === 'pointerup' ? decide(was.own, v, window.innerWidth) : 0;
        ended = Date.now();
        latest.current.end(dir && latest.current.can(dir) ? dir : 0, was.d, Math.abs(v));
      }
      s = null;
    };
    // A finger that has moved the page did not mean to open what was under it.
    const click = (e) => { if (Date.now() - ended < 350) { e.preventDefault(); e.stopPropagation(); } };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('click', click, true);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('click', click, true);
    };
  }, [ref]);
};

// How long the rest of the way takes at the speed the finger had.
export const rest = (left, speed) => Math.round(Math.max(150, Math.min(320, left / Math.max(speed, 0.9))));
export const SETTLE = 'cubic-bezier(.2,.75,.25,1)';
