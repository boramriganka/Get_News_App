import { useEffect, useRef } from 'react';

// Calls `draw(seconds since the last one, seconds in all)` for every picture, but only while the
// element is on the screen and the tab is looked at.
export const useFrames = (ref, draw, on = true) => {
  const latest = useRef(draw);
  latest.current = draw;
  useEffect(() => {
    const el = ref.current;
    if (!el || !on) return undefined;
    let id = 0;
    let last = 0;
    let all = 0;
    let seen = false;
    const tick = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      all += dt;
      latest.current(dt, all);
      id = requestAnimationFrame(tick);
    };
    const set = () => {
      cancelAnimationFrame(id);
      last = 0;
      if (seen && !document.hidden) id = requestAnimationFrame(tick);
    };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; set(); });
    eye.observe(el);
    document.addEventListener('visibilitychange', set);
    return () => { cancelAnimationFrame(id); eye.disconnect(); document.removeEventListener('visibilitychange', set); };
  }, [ref, on]);
};

export const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
