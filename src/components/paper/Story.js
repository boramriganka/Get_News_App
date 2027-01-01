import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { ago, headline, opening } from '../../utils/edition';
import { fetchText } from './articleText';

const Cell = styled.article`
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  cursor: zoom-in;

  h2 {
    flex: none;
    font-family: var(--font-serif);
    font-weight: 480;
    line-height: 1.02;
    letter-spacing: -0.022em;
    text-wrap: balance;
    padding-right: 2px;
  }
  &[data-lead='true'] h2 { font-weight: 420; line-height: 0.95; letter-spacing: -0.04em; padding-bottom: 0.1em; }
  &[data-small='true'] h2 { font-weight: 560; letter-spacing: -0.01em; line-height: 1.1; }

  a { color: inherit; text-decoration: none; }
  a::after { content: ''; position: absolute; inset: 0; z-index: 2; }
  a:focus-visible { outline: none; }
  a:focus-visible::after { outline: 3px solid ${({ theme }) => theme.accent}; outline-offset: -3px; }

  h2 span {
    background: linear-gradient(currentColor, currentColor) 0 96% / 0 1px no-repeat;
    transition: background-size 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  &:hover h2 span { background-size: 100% 1px; }
`;

const Small = styled.p`
  flex: none;
  padding-bottom: 7px;
  font: 520 12.5px/1.3 var(--font-sans);
  color: ${({ theme }) => theme.textSecondary};
  b { font-weight: 620; color: ${({ theme }) => theme.accent}; }
  ${Cell}[data-hand='true'] & { padding-bottom: 9px; font-size: 18px; }
`;

// Printed in black, with dots. It gets its colours back when you look at it.
const Photo = styled.div`
  position: relative;
  flex: 1 1 0;
  min-height: 0;
  margin-top: 11px;
  overflow: hidden;
  background: ${({ theme }) => theme.surface};

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 28%;
    filter: grayscale(1) contrast(1.22) brightness(1.06);
    transition: filter 0.6s, transform 1.2s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 50%, rgba(20, 16, 10, 0.5) 24%, transparent 30%) 0 0 / 3px 3px;
    mix-blend-mode: overlay;
    transition: opacity 0.6s;
  }
  ${Cell}:hover & img, ${Cell}:focus-within & img { filter: none; transform: scale(1.025); }
  ${Cell}:hover &::after, ${Cell}:focus-within &::after { opacity: 0; }
`;

const Text = styled.div`
  flex: none;
  position: relative;
  margin-top: 10px;
  overflow: hidden;
  font-family: var(--font-read);
  hyphens: auto;
  text-align: justify;
  column-gap: 20px;
  column-rule: 1px solid ${({ theme }) => theme.border};
  p + p { text-indent: 1.1em; }
`;

// Sits on the end of the last line when there is more, as "continued on page 4" would.
const On = styled.span`
  position: absolute;
  right: 0;
  bottom: 0;
  padding-left: 30px;
  background: linear-gradient(90deg, transparent, ${({ theme }) => (theme.name === 'light' ? '#f4eee0' : '#1a1814')} 24px);
  color: ${({ theme }) => theme.accent};
  font: 560 0.88em/inherit var(--font-sans);
  line-height: inherit;
  hyphens: manual;
  &[hidden] { display: none; }
  ${Cell}:hover & { text-decoration: underline; text-underline-offset: 3px; }
`;

const Story = ({ story, lead, height, onOpen, fetchAll, now, hand }) => {
  const { lead: a, papers, subject } = story;
  const box = useRef(null);
  const title = useRef(null);
  const text = useRef(null);
  const [broken, setBroken] = useState(false);
  const [paragraphs, setParagraphs] = useState(null);
  const [picture, setPicture] = useState(false);

  useEffect(() => {
    if (!fetchAll) return undefined;
    let on = true;
    fetchText(a.url).then((d) => { if (on && d) setParagraphs(d.paragraphs.slice(0, 9)); });
    return () => { on = false; };
  }, [fetchAll, a.url]);

  const has = !!a.urlToImage && !broken;

  // The compositor: finds the largest headline that fits, then gives what is left to the
  // picture and to whole lines of text. Nothing is ever cut through the middle of a line.
  const fit = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const w = el.clientWidth;
    const pad = parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el).paddingBottom);
    const h = el.clientHeight - pad;
    const small = title.current.previousSibling?.offsetHeight || 0;
    const show = has && w >= 170 && h >= (hand ? 330 : w > 300 ? 270 : 300);
    const room = h * (lead ? (show ? (hand ? 0.42 : 0.36) : 0.56) : show ? 0.4 : text.current ? 0.62 : 0.9);
    let low = hand ? 23 : 16;
    let high = lead ? Math.min(118, w / 4.4) : Math.min(58, w / 5.2);
    if (high < low) high = low;
    const h2 = title.current;
    h2.style.overflowWrap = 'normal';
    for (let i = 0; i < 7; i += 1) {
      const mid = (low + high) / 2;
      h2.style.fontSize = `${mid}px`;
      if (h2.scrollHeight <= room && h2.scrollWidth <= w) low = mid; else high = mid;
    }
    h2.style.fontSize = `${low}px`;
    h2.style.overflowWrap = h2.scrollWidth > w ? 'anywhere' : 'normal';
    el.dataset.small = String(low < (hand ? 30 : 24) && !lead);
    setPicture(show);
    const t = text.current;
    if (!t) return;
    const size = hand ? 20 : lead ? 17 : w > 260 ? 16 : 15;
    const line = Math.round(size * 1.36);
    const cols = w > (hand ? 380 : 560) ? 2 : 1;
    t.style.fontSize = `${size}px`;
    t.style.lineHeight = `${line}px`;
    t.style.columnCount = cols;
    t.style.textAlign = w / cols < 210 ? 'left' : 'justify';
    const on = t.lastElementChild;
    on.hidden = true;
    t.style.height = 'auto';
    const all = Math.ceil(t.scrollHeight / line);
    const free = Math.max(0, h - small - h2.offsetHeight - 10);
    const lines = Math.min(all, Math.floor((show ? free * (lead ? 0.34 : 0.42) : free) / line));
    t.style.height = `${lines * line}px`;
    t.style.display = lines > 0 ? 'block' : 'none';
    on.hidden = lines >= all || (hand && lines < 2);
  }, [has, lead, hand]);

  useLayoutEffect(() => { if (text.current) text.current.style.display = 'block'; fit(); }, [fit, height, paragraphs, picture]);
  useEffect(() => {
    let on = true;
    document.fonts?.ready.then(() => { if (on) fit(); });
    const eye = new ResizeObserver(() => fit());
    eye.observe(box.current);
    return () => { on = false; eye.disconnect(); };
  }, [fit]);

  const words = paragraphs || [opening(a)].filter(Boolean);
  return (
    <Cell
      ref={box} data-hand={!!hand} data-lead={!!lead} data-story={story.id} lang="en"
      onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); onOpen(story, box.current); }}
    >
      <Small>{papers > 1 ? <><b>In {papers} papers</b>, </> : subject && <><b>{subject.papers} papers on {subject.name}</b>, </>}{[a.source?.name, ago(a.publishedAt, now)].filter(Boolean).join(', ')}</Small>
      <h2 ref={title}><a href={`/news?read=${story.id}`}><span>{headline(a)}</span></a></h2>
      {has && <Photo style={picture ? undefined : { display: 'none' }}><img src={a.urlToImage} alt="" loading={lead ? 'eager' : 'lazy'} referrerPolicy="no-referrer" onError={() => setBroken(true)} /></Photo>}
      {words.length > 0 && <Text ref={text}>{words.map((p, i) => <p key={i}>{p}</p>)}<On aria-hidden="true" hidden>read on</On></Text>}
    </Cell>
  );
};

export default React.memo(Story);
