import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { useDispatch } from 'react-redux';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import { addHighlight } from '../../store/highlightsSlice';
import { showToast } from '../../store/toastSlice';

const Tip = styled.button`
  position: fixed;
  z-index: 9200;
  transform: translate(-50%, -100%);
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: ${({ theme }) => theme.text};
  color: ${({ theme }) => theme.body};
  border: none;
  border-radius: 6px;
  padding: 0.4rem 0.7rem;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
  white-space: nowrap;

  &::after {
    content: '';
    position: absolute;
    bottom: -5px;
    left: 50%;
    transform: translateX(-50%);
    border-left: 5px solid transparent;
    border-right: 5px solid transparent;
    border-top: 5px solid ${({ theme }) => theme.text};
  }
`;

// Selection-to-highlight tooltip. Mounts on a container ref; listens for
// pointerup, and when a non-trivial text selection exists inside the container
// it shows a "Highlight" button positioned above the selection. Clicking saves
// the exact selected text (robust against later DOM changes).
const HighlightTooltip = ({ containerRef, article }) => {
  const dispatch = useDispatch();
  const [tip, setTip] = useState(null); // { x, y, text } | null
  const tipRef = useRef(null);

  const clear = useCallback(() => setTip(null), []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !article) return undefined;

    const onPointerUp = (e) => {
      // Ignore clicks on the tooltip itself
      if (tipRef.current && tipRef.current.contains(e.target)) return;
      // Defer so the selection is finalised
      setTimeout(() => {
        const sel = window.getSelection();
        const text = sel ? sel.toString().trim() : '';
        if (!text || text.length < 4) { clear(); return; }
        if (!sel.rangeCount) { clear(); return; }
        const range = sel.getRangeAt(0);
        // Only react to selections inside our prose container
        if (!container.contains(range.commonAncestorContainer)) { clear(); return; }
        const rect = range.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) { clear(); return; }
        setTip({
          x: rect.left + rect.width / 2,
          y: rect.top - 8,
          text,
        });
      }, 10);
    };

    const onPointerDown = (e) => {
      if (tipRef.current && tipRef.current.contains(e.target)) return;
      clear();
    };

    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('scroll', clear, true);
    return () => {
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', clear, true);
    };
  }, [containerRef, article, clear]);

  if (!tip) return null;

  const save = () => {
    dispatch(addHighlight({ article, text: tip.text }));
    dispatch(showToast({ message: 'Highlight saved', duration: 1800 }));
    window.getSelection()?.removeAllRanges();
    clear();
  };

  return (
    <Tip ref={tipRef} style={{ left: tip.x, top: tip.y }} onClick={save}>
      <FormatQuoteIcon sx={{ fontSize: 14 }} /> Highlight
    </Tip>
  );
};

export default HighlightTooltip;
