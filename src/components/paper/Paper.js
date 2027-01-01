import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { fetchAggregatedNews } from '../../actions/fetch_aggregated_news';
import { selectMuteItems } from '../../store/muteFiltersSlice';
import { applyMuteFilters } from '../../utils/applyMuteFilters';
import { layOut, makeEdition } from '../../utils/edition';
import { byHand, known, learn } from './knows';
import Reader from './Reader';
import Handheld from './Handheld';
import { arc, fold, polygon } from './fold';
import { Band, Column, Double, Inside, Mast, NOISE, StoryAt, dark, edition } from './print';

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.6,.02,.16,1)';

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
  @media (max-width: 760px) { nav { padding-right: 34px; mask-image: linear-gradient(90deg, #000 calc(100% - 40px), transparent); } }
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

const Sheet = styled.section`
  position: relative;
  max-width: 1420px;
  margin: 0 auto;
  padding: clamp(14px, 2vw, 32px) clamp(14px, 2.6vw, 44px) clamp(18px, 2vw, 32px);
  background: ${NOISE}, ${({ theme }) => (dark(theme) ? '#1a1814' : '#f6f1e4')};
  color: ${({ theme }) => theme.text};
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.35) inset, 0 2px 3px rgba(40, 28, 8, 0.2), 0 26px 60px -18px rgba(40, 28, 8, 0.5);
  backface-visibility: hidden;
  touch-action: pan-y pinch-zoom;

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
const Hint = styled.p`
  padding: 10px 0 9px;
  border-bottom: 1px solid ${({ theme }) => theme.borderStrong}99;
  text-align: center;
  font: italic 400 18px/1.35 var(--font-read);
`;

const Unseen = styled.p`position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap;`;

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

const SMALL = '(max-width: 900px)';

const Paper = ({ switcher, onList }) => {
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
  const [knows, setKnows] = useState(known);
  const [hand] = useState(byHand);
  const [said, setSaid] = useState('');
  const tabs = useRef(null);
  const found = useCallback((what) => { learn(what); setKnows(known()); }, []);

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

  const [small, setSmall] = useState(() => window.matchMedia(SMALL).matches);
  useEffect(() => {
    const q = window.matchMedia(SMALL);
    const on = () => setSmall(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  const pages = useMemo(() => (status === 'ready' ? makeEdition(applyMuteFilters(raw.filter((a) => a.rank !== undefined), mute), now, small ? 6 : undefined) : []), [status, raw, mute, now, small]);
  const at = Math.min(Math.max(0, (Number(params.get('page')) || 1) - 1), Math.max(0, pages.length - 1));
  const page = pages[at];
  const papers = useMemo(() => new Set(raw.map((a) => a.source?.name).filter(Boolean)).size, [raw]);

  useLayoutEffect(() => {
    if (!inner.current) return undefined;
    const measure = () => setWidth(inner.current?.clientWidth || 0);
    measure();
    const eye = new ResizeObserver(measure);
    eye.observe(inner.current);
    return () => eye.disconnect();
  }, [small, status]);
  const plan = useMemo(() => (page && width ? layOut(page.stories, width, at % 2 === 1) : null), [page, width, at]);

  /* ---------- Turning a page ---------- */

  const turn = useCallback((to) => {
    if (to === at || to < 0 || to >= pages.length) return;
    found('turn');
    setSaid(`${pages[to].name}, page ${to + 1} of ${pages.length}`);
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
    const [W, H] = [el.offsetWidth, el.offsetHeight];
    const back = document.createElement('div');
    back.setAttribute('aria-hidden', 'true');
    Object.assign(back.style, { position: 'absolute', left: copy.style.left, top: copy.style.top, width: `${W}px`, height: `${H}px`, zIndex: 6, transformOrigin: '0 0', background: getComputedStyle(el).backgroundColor, overflow: 'hidden' });
    const print = copy.cloneNode(true); // what shines through from the other side
    print.removeAttribute('style');
    Object.assign(print.style, { position: 'absolute', inset: 0, margin: 0, maxWidth: 'none', height: `${H}px`, opacity: 0.1, boxShadow: 'none' });
    back.appendChild(print);
    const shade = document.createElement('div');
    Object.assign(shade.style, { position: 'absolute', left: 0, top: 0, width: '260px', height: `${H * 3}px`, transformOrigin: '0 50%', background: 'linear-gradient(90deg, rgba(40,25,5,.42), rgba(40,25,5,.06) 14%, rgba(255,255,255,.5) 30%, rgba(255,255,255,0) 60%)' });
    back.appendChild(shade);
    el.parentNode.appendChild(back);
    // To go back, the page you leave is folded from the other side: the same sheet, mirrored.
    const flip = to < at;
    const cy = H;
    const began = performance.now();
    const step = (time) => {
      const t = Math.min(1, (time - began) / 780);
      const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      const f = fold(arc(e, W, H, cy), W, H, cy);
      const mx = (pts) => (flip ? pts.map(([x, y]) => [W - x, y]) : pts);
      copy.style.clipPath = polygon(mx(f.front));
      if (!f.flat) {
        const [a, b, c, d, x, y] = f.matrix;
        back.style.clipPath = polygon(mx(f.flap));
        back.style.transform = flip ? `matrix(${a},${-b},${-c},${d},${W - a * W - x},${b * W + y})` : `matrix(${f.matrix.join(',')})`;
        shade.style.transform = `translate(${flip ? W - f.crease[0] : f.crease[0]}px, ${f.crease[1] - H * 1.5}px) rotate(${flip ? Math.PI - f.angle : f.angle}rad)`;
      }
      if (t < 1) requestAnimationFrame(step); else { copy.remove(); back.remove(); }
    };
    requestAnimationFrame(step);
  }, [at, pages, setParams, found]);

  useEffect(() => {
    const nav = tabs.current;
    const tab = nav?.children[at];
    if (tab) nav.scrollTo({ left: tab.offsetLeft - nav.offsetLeft - 20, behavior: calm() ? 'auto' : 'smooth' });
  }, [at, pages.length]);

  const jump = useCallback((to) => setParams((p) => { const q = new URLSearchParams(p); if (to) q.set('page', to + 1); else q.delete('page'); return q; }, { replace: true, preventScrollReset: true }), [setParams]);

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
    found('open');
    const r = el.getBoundingClientRect();
    last.current = { left: r.left, top: r.top, width: r.width, height: r.height };
    pushed.current = true;
    fly(last.current);
    setReading({ story, from: last.current });
    setParams((p) => { const q = new URLSearchParams(p); q.set('read', story.id); return q; }, { preventScrollReset: true });
  }, [fly, setParams, found]);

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

  // The bar stays outside of the table: inside, its perspective would keep it from the window's edge.
  const reader = reading && <Reader key={reading.story.id} story={reading.story} from={reading.from} to={leaving ? target : null} leaving={leaving} onClose={close} next={next} onNext={readNext} more={more} now={now} />;

  if (small && page) {
    return (
      <>
        <Handheld pages={pages} at={at} go={jump} sheet={sheet} landing={landing} landed={() => setLanding(false)} onOpen={open} busy={!!reading} now={now} date={date} papers={papers} onList={onList} knows={knows} found={found} />
        {reader}
      </>
    );
  }

  return (
    <>
    <Table>
      <Top>
        <nav aria-label="Pages of the paper" ref={tabs}>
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
          {page && !(knows.open && knows.turn) && (
            <Hint>
              {!knows.open && `${hand ? 'Tap' : 'Click'} any story to read it.`}{!knows.open && !knows.turn && ' '}
              {!knows.turn && pages.length > 1 && (hand ? 'Swipe to turn the page.' : 'The arrow keys turn the page.')}
            </Hint>
          )}
          <div ref={inner}>
            {status === 'loading' && <Press role="status" aria-label="Printing today’s paper">{Array.from({ length: 64 }, (_, i) => <i key={i} style={{ width: `${i % 7 === 6 ? 46 : 88 + ((i * 7) % 13)}%`, animationDelay: `${i * 28}ms` }} />)}</Press>}
            {status === 'failed' && <Empty><p>The paper has not arrived yet. Sometimes it takes a few hours.</p><button type="button" onClick={load}>Ask again</button></Empty>}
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
      <Unseen role="status">{said}</Unseen>
      {reader}
    </Table>
    </>
  );
};

export default Paper;
