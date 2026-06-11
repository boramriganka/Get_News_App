import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

const Ring = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 36px;
  height: 36px;
  margin: -18px 0 0 -18px;
  border: 1.5px solid ${({ theme }) => theme.accent};
  border-radius: 50%;
  pointer-events: none;
  z-index: 4000;
  opacity: 0;
  transition: width 0.25s ease, height 0.25s ease, margin 0.25s ease,
    opacity 0.3s ease, background 0.25s ease;
  will-change: transform;

  &.active {
    opacity: 0.9;
  }

  &.hovering {
    width: 56px;
    height: 56px;
    margin: -28px 0 0 -28px;
    background: ${({ theme }) => theme.accent}14;
  }
`;

const Dot = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 5px;
  height: 5px;
  margin: -2.5px 0 0 -2.5px;
  border-radius: 50%;
  background: ${({ theme }) => theme.accent};
  pointer-events: none;
  z-index: 4000;
  opacity: 0;
  transition: opacity 0.3s ease;
  will-change: transform;

  &.active {
    opacity: 1;
  }
`;

const INTERACTIVE = 'a, button, [role="button"], input, select, label, .MuiBadge-root';

// Trailing dot + ring cursor (native cursor stays visible). Desktop-only:
// renders nothing on coarse pointers or under prefers-reduced-motion.
const Cursor = () => {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const ring = ringRef.current;
    const dot = dotRef.current;
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let raf;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
      ring.classList.add('active');
      dot.classList.add('active');
      ring.classList.toggle('hovering', Boolean(e.target.closest?.(INTERACTIVE)));
    };

    const onLeave = () => {
      ring.classList.remove('active');
      dot.classList.remove('active');
    };

    const loop = () => {
      // Lerp the ring towards the pointer for the trailing "magnetic" feel
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
      raf = requestAnimationFrame(loop);
    };

    document.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      document.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <Ring ref={ringRef} aria-hidden="true" />
      <Dot ref={dotRef} aria-hidden="true" />
    </>
  );
};

export default Cursor;
