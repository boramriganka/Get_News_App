import React, { useEffect, useId, useRef, useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { getBySlug } from '../../explainers';
import { getCategory } from '../../explainers/categories';

const Anchor = styled.span`
  position: relative;
  display: inline;
`;

const Card = styled.span`
  position: fixed;
  z-index: 60;
  display: block;
  width: 320px;
  padding: 14px 16px 16px;
  background: ${({ theme }) => theme.body};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.text};
  font: 400 17px/1.45 var(--font-read);
  text-align: left;

  small { display: block; margin-bottom: 6px; font: 480 14px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  strong { display: block; margin-bottom: 6px; font: 420 23px/1.1 var(--font-serif); letter-spacing: -0.015em; }
`;

// A link to another piece that shows what is behind it, so that you can decide
// without leaving your place. Mouse and keyboard only: a tap just follows it.
const LinkPreview = ({ to, children }) => {
  const slug = to.startsWith('/explained/') ? to.slice(11).split('#')[0] : null;
  const piece = slug && getBySlug(slug);
  const [at, setAt] = useState(null);
  const timer = useRef(null);
  const id = useId();

  const hide = () => { clearTimeout(timer.current); setAt(null); };
  const show = (e, wait) => {
    const el = e.currentTarget;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const r = el.getClientRects()[0];
      if (!r) return;
      const left = Math.max(12, Math.min(r.left, window.innerWidth - 332));
      setAt(r.top > window.innerHeight / 2 ? { left, bottom: window.innerHeight - r.top + 6 } : { left, top: r.bottom + 6 });
    }, wait);
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!at) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') hide(); };
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('scroll', hide); window.removeEventListener('keydown', onKey); };
  }, [at]);

  if (!piece) return <Link className="prose-link" to={to}>{children}</Link>;

  return (
    <Anchor>
      <Link
        className="prose-link"
        to={to}
        aria-describedby={at ? id : undefined}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') show(e, 250); }}
        onPointerLeave={hide}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) show(e, 0); }}
        onBlur={hide}
        onClick={hide}
      >
        {children}
      </Link>
      {at && (
        <Card id={id} role="tooltip" style={at}>
          <small>{getCategory(piece.category)?.short}, {piece.readingTime} min</small>
          <strong>{piece.title}</strong>
          {piece.promise}
        </Card>
      )}
    </Anchor>
  );
};

export default LinkPreview;
