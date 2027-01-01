import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { lastPaper } from '../../utils/newsCache';
import { ago, headline, makeEdition, opening } from '../../utils/edition';

// Today's paper, folded, on the table of the homepage. The headlines are the real ones.
const dark = (theme) => theme.name !== 'light';

const Table = styled.section`
  position: relative;
  grid-column: 1 / -1;
  overflow: hidden;
  padding: clamp(26px, 3.4vw, 56px) clamp(14px, 4vw, 64px) 0;
  background: ${({ theme }) => (dark(theme) ? '#070605' : '#cbc2ae')};
  color: ${({ theme }) => theme.text};
`;

const Sheet = styled.div`
  position: relative;
  max-width: 1180px;
  height: clamp(430px, 40vw, 560px);
  margin: 0 auto;
  padding: clamp(14px, 1.8vw, 26px) clamp(14px, 2.4vw, 36px) 0;
  overflow: hidden;
  background: ${({ theme }) => (dark(theme) ? '#1a1814' : '#f6f1e4')};
  box-shadow: 0 -1px 0 rgba(255, 255, 255, 0.3) inset, 0 20px 60px -10px rgba(40, 28, 8, 0.55);
  transform: rotate(-1.3deg) translateY(10px);
  transform-origin: 50% 100%;
  transition: transform 0.6s cubic-bezier(0.2, 0.75, 0.2, 1);

  ${Table}:hover &, ${Table}:focus-within & { transform: none; }

  /* the fold, where the lower half goes under */
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 120px;
    background: linear-gradient(transparent, ${({ theme }) => (dark(theme) ? 'rgba(0,0,0,.7)' : 'rgba(70,50,20,.34)')});
    pointer-events: none;
  }
  @media (max-width: 760px) { height: 520px; }
  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

const Mast = styled.header`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: end;
  padding-bottom: 10px;
  border-bottom: 3px double ${({ theme }) => theme.text};

  h2 { margin: 0; font: 400 clamp(46px, 7vw, 104px)/0.86 var(--font-serif); letter-spacing: -0.055em; padding-bottom: 0.06em; }
  p { font: 440 14px/1.4 var(--font-sans); }
  p:last-child { text-align: right; }
  @media (max-width: 760px) { grid-template-columns: auto minmax(0, 1fr); gap: 14px; h2 { grid-row: 1; } p:first-child { display: none; } p { font-size: 13px; } }
`;

const Columns = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);

  > div { padding-top: 12px; }
  > div + div { margin-left: clamp(14px, 1.6vw, 24px); padding-left: clamp(14px, 1.6vw, 24px); border-left: 1px solid ${({ theme }) => theme.borderStrong}99; }
  small { display: block; margin-bottom: 6px; font: 520 12.5px/1.3 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  small b { font-weight: 620; color: ${({ theme }) => theme.accent}; }
  h3 { margin: 0 0 12px; font: 440 clamp(30px, 4vw, 62px)/0.98 var(--font-serif); letter-spacing: -0.032em; text-wrap: balance; }
  h4 { margin: 0 0 14px; padding-bottom: 14px; border-bottom: 1px solid ${({ theme }) => theme.borderStrong}99; font: 500 clamp(19px, 1.75vw, 27px)/1.1 var(--font-serif); letter-spacing: -0.015em; text-wrap: balance; }
  h4:last-child { border: 0; }
  p { font: 400 17px/1.4 var(--font-read); }
  i { display: block; height: 22px; margin-bottom: 12px; background: ${({ theme }) => theme.border}; }

  @media (max-width: 760px) { grid-template-columns: minmax(0, 1fr); > div + div { margin: 0; padding-left: 0; border: 0; } }
`;

const Photo = styled.div`
  position: relative;
  height: clamp(150px, 17vw, 260px);
  margin-bottom: 12px;
  overflow: hidden;
  background: ${({ theme }) => theme.surface};
  img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 28%; filter: grayscale(1) contrast(1.22) brightness(1.06); transition: filter 0.6s; }
  &::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 50% 50%, rgba(20, 16, 10, 0.5) 24%, transparent 30%) 0 0 / 3px 3px; mix-blend-mode: overlay; transition: opacity 0.6s; }
  ${Table}:hover & img { filter: none; }
  ${Table}:hover &::after { opacity: 0; }
`;

const Open = styled(Link)`
  position: absolute;
  left: 50%;
  bottom: 26px;
  z-index: 2;
  transform: translateX(-50%);
  padding: 17px 26px;
  background: ${({ theme }) => theme.text};
  color: ${({ theme }) => theme.body};
  font: 560 17px/1 var(--font-sans);
  white-space: nowrap;
  &::before { content: ''; position: absolute; inset: -900px; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.accent}; outline-offset: 3px; }
`;

const FoldedPaper = () => {
  const box = useRef(null);
  const here = useSelector((s) => s.CustomSearch.customNews);
  const [now] = useState(() => Date.now());
  const [stories, setStories] = useState(() => { const mine = here.filter((a) => a.rank !== undefined); const kept = lastPaper(); const l = mine.length ? mine : kept?.fresh ? kept.articles : []; return l.length ? makeEdition(l, now)[0].stories.slice(0, 5) : null; });
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    if (stories) return undefined;
    let on = true;
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      eye.disconnect();
      fetch('/api/news?endpoint=top-headlines&country=us&category=general&pageSize=100')
        .then((r) => r.json())
        .then((d) => {
          const list = (d.articles || []).filter((a) => a?.title && a.title !== '[Removed]' && a.url).map((a, rank) => ({ ...a, rank, category: 'general', _id: a.url }));
          const use = list.length ? list : lastPaper()?.articles || []; if (on) setStories(use.length ? makeEdition(use, now)[0].stories.slice(0, 5) : []);
        })
        .catch(() => { if (on) setStories([]); });
    }, { rootMargin: '300px' });
    eye.observe(box.current);
    return () => { on = false; eye.disconnect(); };
  }, [stories, now]);

  const [first, ...others] = stories || [];
  const line = (s) => <small>{s.subject && <><b>{s.subject.papers} papers on {s.subject.name}</b>, </>}{[s.lead.source?.name, ago(s.lead.publishedAt, now)].filter(Boolean).join(', ')}</small>;
  return (
    <Table ref={box} aria-labelledby="todays-paper">
      <Sheet>
        <Mast>
          <p>The news, printed by size:<br />the larger, the more it matters today.</p>
          <h2 id="todays-paper">Today’s paper</h2>
          <p>{new Date(now).toLocaleDateString('en-GB', { weekday: 'long' })}<br />{new Date(now).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</p>
        </Mast>
        {first ? (
          <Columns>
            <div>
              {line(first)}
              <h3>{headline(first.lead)}</h3>
              {first.lead.urlToImage && !broken && <Photo><img src={first.lead.urlToImage} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} /></Photo>}
              <p>{opening(first.lead)}</p>
            </div>
            <div>{others.map((s) => <React.Fragment key={s.id}>{line(s)}<h4>{headline(s.lead)}</h4></React.Fragment>)}</div>
          </Columns>
        ) : stories ? (
          <Columns><div><h3>All the headlines on seven pages, set like a real newspaper</h3></div></Columns>
        ) : (
          <Columns aria-hidden="true"><div>{[92, 78, 60, 96, 90, 94].map((w) => <i key={w} style={{ width: `${w}%` }} />)}</div><div>{[88, 62, 91, 55, 84].map((w) => <i key={w} style={{ width: `${w}%` }} />)}</div></Columns>
        )}
      </Sheet>
      <Open to="/news">Open today’s paper</Open>
    </Table>
  );
};

export default FoldedPaper;
