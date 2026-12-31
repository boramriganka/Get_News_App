import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { fetchAggregatedNews } from '../../actions/fetch_aggregated_news';
import { selectMuteItems } from '../../store/muteFiltersSlice';
import { applyMuteFilters } from '../../utils/applyMuteFilters';
import { layOut, makeEdition } from '../../utils/edition';
import Reader from './Reader';
import Story from './Story';

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.6,.02,.16,1)';
const dark = (theme) => theme.name !== 'light';

const Table = styled.div`
  overflow: clip;
  padding: clamp(10px, 2.2vw, 34px) clamp(8px, 2.4vw, 40px) 90px;
  background: ${({ theme }) => (dark(theme) ? '#070605' : '#cbc2ae')};
  perspective: 2600px;
`;

const Top = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px 26px;
  max-width: 1420px;
  margin: 0 auto clamp(12px, 1.6vw, 22px);
  color: ${({ theme }) => theme.text};

  nav { display: flex; gap: 2px 20px; min-width: 0; overflow-x: auto; scrollbar-width: none; }
  @media (max-width: 760px) { flex-wrap: nowrap; > :last-child { flex: none; } }
  nav button {
    flex: none;
    min-height: 40px;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: 480 15px/1 var(--font-sans);
    cursor: pointer;
    text-underline-offset: 7px;
  }
  nav button:hover { text-decoration: underline; }
  nav button[aria-current='page'] { font-weight: 620; text-decoration: underline 2px; }
`;

const land = keyframes`
  from { transform: rotate(-1090deg) scale(0.02); }
  to { transform: none; }
`;

const NOISE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .28 0 0 0 0 .16 0 0 0 .55 -.18'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='.34'/%3E%3C/svg%3E\")";

const Sheet = styled.section`
  position: relative;
  max-width: 1420px;
  margin: 0 auto;
  padding: clamp(14px, 2vw, 32px) clamp(14px, 2.6vw, 44px) clamp(18px, 2vw, 32px);
  background: ${NOISE}, ${({ theme }) => (dark(theme) ? '#1a1814' : '#f6f1e4')};
  color: ${({ theme }) => theme.text};
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.35) inset, 0 2px 3px rgba(40, 28, 8, 0.2), 0 26px 60px -18px rgba(40, 28, 8, 0.5);
  backface-visibility: hidden;

  &[data-landing='true'] { animation: ${land} 1.15s cubic-bezier(0.16, 0.8, 0.3, 1) both; }
  @media (prefers-reduced-motion: reduce) { &[data-landing='true'] { animation: none; } }

  /* where it was folded for the post */
  &::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: min(50%, 760px);
    height: 46px;
    pointer-events: none;
    background: linear-gradient(rgba(60, 40, 10, 0) 0, rgba(60, 40, 10, 0.075) 49%, rgba(255, 255, 255, ${({ theme }) => (dark(theme) ? 0.05 : 0.5)}) 51%, rgba(255, 255, 255, 0));
  }
`;

const Mast = styled.header`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: end;
  gap: 8px 26px;

  h1 {
    margin: 0;
    font: 400 clamp(76px, 15.5vw, 236px)/0.8 var(--font-serif);
    letter-spacing: -0.065em;
    padding: 0.02em 0.05em 0.1em 0;
  }
  p { max-width: 21em; padding-bottom: 14px; font: 440 14px/1.4 var(--font-sans); }
  p:last-child { justify-self: end; text-align: right; }

  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    h1 { grid-column: 1 / -1; grid-row: 1; font-size: 27vw; }
    p { padding-bottom: 8px; font-size: 13px; }
  }
`;

const Inside = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 20px;
  @media (max-width: 640px) { display: block; p { padding-bottom: 8px; } br { display: none; } }
  h1 { margin: 0; overflow-wrap: normal; font: 400 clamp(48px, 7vw, 108px)/1 var(--font-serif); letter-spacing: -0.045em; padding-bottom: 0.17em; }
  p { font: 440 14px/1.4 var(--font-sans); white-space: nowrap; }
`;

const Double = styled.div`
  height: 6px;
  border-block: 3px solid ${({ theme }) => theme.text};
  border-bottom-width: 1px;
`;

const Band = styled.div`
  display: grid;
  border-bottom: 1px solid ${({ theme }) => theme.text};
  &:last-of-type { border-bottom: 0; }
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 0 clamp(9px, 1.15vw, 18px);
  border-left: 1px solid ${({ theme }) => theme.borderStrong}99;
  &[data-first='true'] { padding-left: 0; border-left: 0; }
  &[data-last='true'] { padding-right: 0; }

  article { padding-block: 13px; }
  > div + div article { border-top: 1px solid ${({ theme }) => theme.borderStrong}99; }
`;

const Corner = styled.button`
  position: absolute;
  right: 0;
  bottom: 0;
  z-index: 3;
  width: 76px;
  height: 76px;
  padding: 0;
  border: 0;
  cursor: pointer;
  color: transparent;
  font-size: 0;
  background: linear-gradient(315deg, ${({ theme }) => (dark(theme) ? '#070605' : '#cbc2ae')} 49.5%, ${({ theme }) => (dark(theme) ? '#322e26' : '#e2d9c4')} 50%, ${({ theme }) => (dark(theme) ? '#25221c' : '#fffaf0')} 78%, rgba(60, 40, 10, 0.16) 80%, transparent 86%);
  clip-path: polygon(100% 0, 100% 100%, 0 100%, 0 0);
  transform: scale(0.72);
  transform-origin: 100% 100%;
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
  &:hover, &:focus-visible { transform: scale(1.12); }
`;

const Feet = styled.footer`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 22px;
  padding: 14px 74px 0 0;
  border-top: 1px solid ${({ theme }) => theme.text};
  font: 460 15px/1.4 var(--font-sans);
  button { min-height: 44px; padding: 0; border: 0; background: none; color: inherit; font: 560 15px/1 var(--font-sans); text-decoration: underline; text-underline-offset: 5px; cursor: pointer; }
`;

const ink = keyframes`from { transform: scaleX(0); } to { transform: scaleX(1); }`;
const Press = styled.div`
  columns: 4 200px;
  column-gap: 34px;
  padding: 26px 0 40px;
  i { display: block; height: 9px; margin-bottom: 11px; background: ${({ theme }) => theme.border}; transform-origin: 0 50%; animation: ${ink} 0.5s both; }
  @media (prefers-reduced-motion: reduce) { i { animation: none; } }
`;

const Empty = styled.div`
  padding: 60px 0 90px;
  max-width: 34em;
  font: 400 clamp(20px, 2vw, 27px)/1.45 var(--font-read);
  button { min-height: 48px; margin-top: 22px; padding: 0 20px; border: 0; background: ${({ theme }) => theme.text}; color: ${({ theme }) => theme.body}; font: 560 16px/1 var(--font-sans); cursor: pointer; }
`;

const edition = (d) => (d.getHours() < 11 ? 'Morning' : d.getHours() < 17 ? 'Midday' : 'Evening');

const Paper = ({ switcher }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const raw = useSelector((s) => s.CustomSearch.customNews);
  const mute = useSelector(selectMuteItems);
  const [status, setStatus] = useState(() => (raw.some((a) => a.rank !== undefined) ? 'ready' : 'loading'));
  const [now] = useState(() => Date.now());
  const sheet = useRef(null);
  const inner = useRef(null);
  const [width, setWidth] = useState(0);
  const [landing, setLanding] = useState(false);
  const [reading, setReading] = useState(null); // { story, from }
  const [leaving, setLeaving] = useState(false);

  const load = useCallback(() => {
    setStatus('loading');
    return dispatch(fetchAggregatedNews()).then((list) => {
      let seen = true;
      try { seen = !!sessionStorage.getItem('journal_paper_landed'); sessionStorage.setItem('journal_paper_landed', '1'); } catch { /* private mode */ }
      if (list.length && !seen) setLanding(true);
      setStatus(list.length ? 'ready' : 'failed');
    });
  }, [dispatch]);
  useEffect(() => { if (status === 'loading') load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pages = useMemo(() => (status === 'ready' ? makeEdition(applyMuteFilters(raw.filter((a) => a.rank !== undefined), mute), now) : []), [status, raw, mute, now]);
  const at = Math.min(Math.max(0, (Number(params.get('page')) || 1) - 1), Math.max(0, pages.length - 1));
  const page = pages[at];
  const papers = useMemo(() => new Set(raw.map((a) => a.source?.name).filter(Boolean)).size, [raw]);

  useLayoutEffect(() => {
    const measure = () => setWidth(inner.current?.clientWidth || 0);
    measure();
    const eye = new ResizeObserver(measure);
    eye.observe(inner.current);
    return () => eye.disconnect();
  }, []);
  const plan = useMemo(() => (page && width ? layOut(page.stories, width, at % 2 === 1) : null), [page, width, at]);

  /* ---------- Turning a page ---------- */

  const turn = useCallback((to) => {
    if (to === at || to < 0 || to >= pages.length) return;
    const el = sheet.current;
    const go = () => setParams((p) => { const q = new URLSearchParams(p); if (to) q.set('page', to + 1); else q.delete('page'); return q; }, { replace: true, preventScrollReset: true });
    const up = () => { const y = el.getBoundingClientRect().top + window.scrollY - 70; if (window.scrollY > y) window.scrollTo({ top: Math.max(0, y), behavior: 'instant' }); };
    if (calm()) { go(); up(); return; }
    // The page you leave is copied and laid on top, and it is the copy that turns.
    const seen = el.getBoundingClientRect().top;
    const copy = el.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.removeAttribute('data-landing');
    copy.inert = true;
    copy.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
    up();
    const shift = seen - el.getBoundingClientRect().top;
    Object.assign(copy.style, { position: 'absolute', left: `${el.offsetLeft}px`, top: `${el.offsetTop + shift}px`, width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px`, margin: 0, zIndex: 5, transformOrigin: to > at ? '0 50%' : '100% 50%', overflow: 'hidden' });
    el.parentNode.appendChild(copy);
    go();
    const side = to > at ? -1 : 1;
    copy.animate([
      { transform: 'rotateY(0deg)', filter: 'brightness(1)' },
      { transform: `rotateY(${side * 62}deg) skewY(${side * 2.5}deg)`, filter: 'brightness(.86)', offset: 0.6 },
      { transform: `rotateY(${side * 94}deg)`, filter: 'brightness(.6)' },
    ], { duration: 720, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' }).finished.catch(() => {}).then(() => copy.remove());
  }, [at, pages.length, setParams]);

  /* ---------- Flying into a story, and back out ---------- */

  // Moves the whole paper towards you until one story fills the window.
  const fly = useCallback((rect, back) => {
    const el = sheet.current;
    if (!el || !rect || calm()) return null;
    const s = Math.min(3.4, Math.max(1.25, Math.min(window.innerWidth / rect.width, window.innerHeight / rect.height)));
    const box = el.getBoundingClientRect();
    const [cx, cy] = [rect.left + rect.width / 2, rect.top + rect.height / 2];
    el.style.transformOrigin = `${cx - box.left}px ${cy - box.top}px`;
    const near = `translate(${window.innerWidth / 2 - cx}px, ${window.innerHeight / 2 - cy}px) scale(${s})`;
    const frames = [{ transform: 'none' }, { transform: near }];
    const run = el.animate(back ? frames.reverse() : frames, { duration: back ? 480 : 620, easing: EASE });
    return run.finished.catch(() => {});
  }, []);

  const wanted = params.get('read');
  const all = useMemo(() => pages.flatMap((p) => p.stories), [pages]);
  const last = useRef(null);
  const pushed = useRef(false);

  const open = useCallback((story, el) => {
    const r = el.getBoundingClientRect();
    last.current = { left: r.left, top: r.top, width: r.width, height: r.height };
    pushed.current = true;
    fly(last.current);
    setReading({ story, from: last.current });
    setParams((p) => { const q = new URLSearchParams(p); q.set('read', story.id); return q; }, { preventScrollReset: true });
  }, [fly, setParams]);

  // The address decides what is open, so the back button closes the story, and a link opens it.
  useEffect(() => {
    if (status !== 'ready') return undefined;
    if (wanted) {
      setLeaving(false);
      if (reading?.story.id !== wanted) { const story = all.find((s) => s.id === wanted); if (story) setReading({ story, from: null }); }
      return undefined;
    }
    if (!reading) return undefined;
    setLeaving(true);
    const el = sheet.current?.querySelector(`[data-story="${reading.story.id}"]`);
    const r = el?.getBoundingClientRect();
    if (r) fly(r, true);
    const id = setTimeout(() => { setReading(null); setLeaving(false); setTimeout(() => el?.querySelector('a')?.focus({ preventScroll: true }), 30); }, calm() ? 0 : 470);
    return () => clearTimeout(id);
  }, [wanted, status]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = useCallback(() => {
    if (pushed.current) { pushed.current = false; navigate(-1); return; }
    setParams((p) => { const q = new URLSearchParams(p); q.delete('read'); return q; }, { replace: true, preventScrollReset: true });
  }, [navigate, setParams]);

  const next = reading && all[(all.findIndex((s) => s.id === reading.story.id) + 1) % all.length];
  const more = reading?.story.subject ? all.filter((s) => s.subject?.key === reading.story.subject.key && s.id !== reading.story.id).slice(0, 3) : [];
  const readNext = useCallback((s) => { if (s) { setReading({ story: s, from: null }); setParams((p) => { const q = new URLSearchParams(p); q.set('read', s.id); return q; }, { replace: true, preventScrollReset: true }); } }, [setParams]);

  useEffect(() => {
    if (reading) return undefined;
    const key = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || [...document.querySelectorAll('[role=dialog]')].some((d) => getComputedStyle(d).visibility !== 'hidden' && d.getClientRects().length)) return;
      if (e.key === 'ArrowRight') turn(at + 1);
      if (e.key === 'ArrowLeft') turn(at - 1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [reading, turn, at]);

  const today = new Date(now);
  const date = today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const target = reading && sheet.current?.querySelector(`[data-story="${reading.story.id}"]`)?.getBoundingClientRect();

  return (
    <Table>
      <Top>
        <nav aria-label="Pages of the paper">
          {pages.map((p, i) => <button key={p.name} type="button" aria-current={i === at ? 'page' : undefined} onClick={() => turn(i)}>{p.name}</button>)}
        </nav>
        {switcher}
      </Top>
      <div style={{ position: 'relative', transformStyle: 'preserve-3d' }}>
        <Sheet ref={sheet} data-landing={landing} onAnimationEnd={(e) => { if (e.target === sheet.current) setLanding(false); }} aria-label={page ? page.name : 'Today’s paper'} aria-busy={status === 'loading'}>
          {at === 0 ? (
            <Mast>
              <p>The larger it is printed, the more papers write about it, the higher they put it, and the newer it is. Nobody pays for a place.</p>
              <h1>Journal</h1>
              <p>{date}<br />{status === 'ready' ? `${edition(today)} edition, from ${papers} papers` : 'Going to press'}</p>
            </Mast>
          ) : (
            <Inside><h1>{page.name}</h1><p>Page {at + 1}, <br />{date}</p></Inside>
          )}
          <Double />
          <div ref={inner}>
            {status === 'loading' && <Press role="status" aria-label="Printing today’s paper">{Array.from({ length: 64 }, (_, i) => <i key={i} style={{ width: `${i % 7 === 6 ? 46 : 88 + ((i * 7) % 13)}%`, animationDelay: `${i * 28}ms` }} />)}</Press>}
            {status === 'failed' && <Empty><p>No paper today. The news did not arrive, which is usually over in a few minutes.</p><button type="button" onClick={load}>Ask again</button></Empty>}
            {status === 'ready' && !pages.length && <Empty><p>You have muted everything that is in the paper. <Link to="/news/settings">Look at what you muted</Link>.</p></Empty>}
            {plan?.bands.map((band, n) => (
              <Band key={`${at}-${n}`} style={{ gridTemplateColumns: `repeat(${plan.cols}, minmax(0, 1fr))`, height: band.height }}>
                {[...band.groups].sort((a, b) => (n === 0 ? b.stories[0].story.weight - a.stories[0].story.weight : 0)).map((g) => (
                  <Column key={g.from} data-first={g.from === 1} data-last={g.from + g.cols > plan.cols} style={{ gridColumn: `${g.from} / span ${g.cols}`, gridRow: 1 }}>
                    {g.stories.map(({ story, part }) => (
                      <StoryAt key={story.id} part={part} story={story} lead={story === page.stories[0]} height={band.height} onOpen={open} fetchAll={story === page.stories[0] || (at === 0 && n === 0 && plan.cols === 12)} now={now} />
                    ))}
                  </Column>
                ))}
              </Band>
            ))}
          </div>
          {page && (
            <Feet>
              <span>Page {at + 1} of {pages.length}</span>
              {at > 0 && <button type="button" onClick={() => turn(at - 1)}>Back to {pages[at - 1].name}</button>}
              {at < pages.length - 1 && <button type="button" onClick={() => turn(at + 1)}>Turn to {pages[at + 1].name}</button>}
            </Feet>
          )}
          {at < pages.length - 1 && <Corner type="button" tabIndex={-1} aria-hidden="true" onClick={() => turn(at + 1)} />}
        </Sheet>
      </div>
      {reading && <Reader key={reading.story.id} story={reading.story} from={reading.from} to={leaving ? target : null} leaving={leaving} onClose={close} next={next} onNext={readNext} more={more} now={now} />}
    </Table>
  );
};

const StoryAt = ({ part, ...props }) => (
  <div style={{ flex: `${part} 1 0`, minHeight: 0, minWidth: 0, display: 'grid' }}><Story {...props} /></div>
);

export default Paper;
