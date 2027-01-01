import React, { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled, { ThemeContext } from 'styled-components';
import { useDispatch, useSelector } from 'react-redux';
import { markRead } from '../../store/readingHistorySlice';
import { selectHighlightsForArticle } from '../../store/highlightsSlice';
import { headline, opening } from '../../utils/edition';
import HighlightTooltip from '../news/HighlightTooltip';
import { StoryParagraphs } from '../news/StoryText';
import { fetchText } from './articleText';
import { byHand, known, learn } from './knows';
import { SETTLE, rest, useSwipe } from './useSwipe';

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ---------- How you like to read ---------- */

const KEY = 'journal_reader';
const PLACES = 'journal_reader_places';
const load = (key, other) => { try { return { ...other, ...JSON.parse(localStorage.getItem(key)) }; } catch { return other; } };
const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } };

const PAPERS = {
  Paper: { back: '#f6f1e4', ink: '#16140f', soft: '#645e52', line: '#d3ccbd', mark: '#f1d675' },
  White: { back: '#ffffff', ink: '#111111', soft: '#595959', line: '#dddddd', mark: '#ffe58a' },
  Green: { back: '#d7e4d2', ink: '#16201a', soft: '#475347', line: '#b5c6b0', mark: '#f0df86' },
  Night: { back: '#0f0e0c', ink: '#cfc8ba', soft: '#9a9182', line: '#35322b', mark: '#5b4a16' },
};
const FACES = { Book: 'var(--font-read)', Plain: 'var(--font-sans)', Typewriter: 'var(--font-mono)' };
const SIZES = [16, 18, 20, 23, 27, 32, 38];
const GAPS = { Tight: 1.38, Normal: 1.55, Airy: 1.8 };
const SIDES = { Narrow: 0.5, Normal: 1, Wide: 1.7 };

const Shell = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1200;
  color: var(--ink);

  > .leaf { position: absolute; inset: 0; background: var(--back); transform-origin: 0 0; box-shadow: 0 30px 90px rgba(30, 20, 5, 0.45); }
  > .all { position: absolute; inset: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; }

  button { color: inherit; font: 520 15px/1 var(--font-sans); cursor: pointer; }
  :focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
  ::selection { background: var(--mark); color: var(--ink); }
  ::highlight(kept) { background: var(--mark); color: var(--ink); }
`;

const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 4px 20px;
  min-height: 58px;
  padding: 0 clamp(14px, 3vw, 40px);

  > span { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-align: center; font: 440 14px/1.3 var(--font-sans); color: var(--soft); }
  button { min-width: 44px; min-height: 44px; padding: 0 4px; border: 0; background: none; }
  @media (max-width: 640px) { .wide { display: none; } }
  button:hover { text-decoration: underline; text-underline-offset: 5px; }
`;

const Glass = styled.div`
  position: relative;
  min-height: 0;
  overflow: hidden;
  touch-action: pan-y pinch-zoom;
  && { outline: none; }
`;

const Flow = styled.div`
  height: 100%;
  column-fill: auto;
  will-change: transform;
  font-family: var(--face);
  font-size: var(--size);
  line-height: var(--gap);
  hyphens: auto;
  text-align: justify;
  hanging-punctuation: first last;

  h1 {
    margin: 0 0 0.35em;
    font: 420 clamp(34px, calc(var(--size) * 2.5), 84px)/1 var(--font-serif);
    letter-spacing: -0.035em;
    text-align: left;
    hyphens: manual;
    text-wrap: balance;
    overflow-wrap: break-word;
  }
  .deck { margin-bottom: 0.9em; font: italic 400 1.16em/1.38 var(--font-read); text-align: left; color: var(--soft); hyphens: manual; }
  .by { margin-bottom: 1.3em; padding-top: 0.7em; border-top: 1px solid var(--line); font: 460 14.5px/1.5 var(--font-sans); text-align: left; color: var(--soft); }
  .photo { height: min(42vh, 460px); @media (max-width: 640px) { height: 27vh; } margin: 0 0 1.4em; break-inside: avoid; overflow: hidden; background: var(--line); }
  .photo img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 28%; }
  .text p { orphans: 2; widows: 2; }
  .text p + p { text-indent: 1.5em; }
  .text p:first-child::first-letter { float: left; padding: 0.06em 0.09em 0 0; font: 400 3.5em/0.74 var(--font-serif); }
  a { color: inherit; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.18em; }
  .end { margin-top: 2em; padding-top: 1.1em; border-top: 1px solid var(--line); break-inside: avoid; text-align: left; hyphens: manual; font: 440 17px/1.5 var(--font-sans); }
  .end button { display: block; width: 100%; margin-top: 16px; padding: 16px 0 0; border: 0; border-top: 1px solid var(--line); background: none; text-align: left; }
  .end small { display: block; margin-bottom: 8px; font: 460 14px/1.3 var(--font-sans); color: var(--soft); }
  .end strong { font: 440 27px/1.14 var(--font-serif); letter-spacing: -0.02em; }
  .end button:hover strong { text-decoration: underline 1px; text-underline-offset: 4px; }
  .wait i { display: block; height: 0.6em; margin-bottom: 0.95em; background: var(--line); }
`;

const Foot = styled.div`
  display: grid;
  grid-template-columns: 48px minmax(78px, 1fr) minmax(0, 5fr) minmax(78px, 1fr) 48px;
  align-items: center;
  gap: 12px;
  min-height: 58px;
  padding: 0 clamp(4px, 2vw, 28px) env(safe-area-inset-bottom);
  button { color: var(--ink); }
  @media (max-width: 640px) { grid-template-columns: 48px minmax(0, 1fr) auto 48px; gap: 8px; input { display: none; } }
  font: 440 14px/1.3 var(--font-sans);
  color: var(--soft);
  font-variant-numeric: tabular-nums;
  span + input + span { text-align: right; }

  input { width: 100%; height: 44px; margin: 0; appearance: none; background: none; cursor: pointer; color: var(--ink); }
  input::-webkit-slider-runnable-track { height: 2px; background: linear-gradient(90deg, var(--ink) var(--done), var(--line) var(--done)); }
  input::-moz-range-track { height: 2px; background: linear-gradient(90deg, var(--ink) var(--done), var(--line) var(--done)); }
  input::-webkit-slider-thumb { appearance: none; width: 16px; height: 16px; margin-top: -7px; border-radius: 50%; background: var(--ink); }
  input::-moz-range-thumb { width: 16px; height: 16px; border: 0; border-radius: 50%; background: var(--ink); }
`;

const Turn = styled.button`
  display: grid;
  place-items: center;
  min-width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  background: none;
  &:disabled { opacity: 0.25; cursor: default; }
`;

const Tip = styled.p`
  position: absolute;
  left: 50%;
  bottom: calc(70px + env(safe-area-inset-bottom));
  transform: translateX(-50%);
  width: max-content;
  max-width: calc(100vw - 40px);
  padding: 11px 18px;
  background: var(--ink);
  color: var(--back);
  text-align: center;
  font: 500 15px/1.35 var(--font-sans);
  pointer-events: none;
  @media (min-width: 641px) { bottom: 8px; }
`;

const Panel = styled.div`
  position: absolute;
  right: clamp(8px, 3vw, 40px);
  top: 58px;
  z-index: 4;
  width: min(390px, calc(100vw - 16px));
  max-height: calc(100% - 74px);
  overflow: auto;
  padding: 6px 20px 18px;
  background: var(--back);
  border: 1px solid var(--ink);
  box-shadow: 0 20px 50px -12px rgba(30, 20, 5, 0.45);

  fieldset { margin: 0; padding: 12px 0; border: 0; border-bottom: 1px solid var(--line); display: flex; flex-wrap: wrap; gap: 8px; }
  fieldset:last-child { border-bottom: 0; }
  legend { float: left; width: 100%; padding: 0 0 2px; font: 460 14px/1.3 var(--font-sans); color: var(--soft); }
  button { flex: 1; min-height: 44px; padding: 0 8px; border: 1px solid var(--line); background: none; }
  button[aria-pressed='true'] { border: 2px solid var(--ink); }
  button:disabled { opacity: 0.4; cursor: default; }
`;

export const Chevron = ({ back }) => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={back ? 'M14 4 7 11l7 7' : 'm8 4 7 7-7 7'} /></svg>
);

const Reader = ({ story, from, to, leaving, onClose, next, onNext, more = [] }) => {
  const a = story.lead;
  const dispatch = useDispatch();
  const saved = useSelector((s) => s.Bookmarks.bookmarks.some((b) => b.title === a.title));
  const marks = useSelector(selectHighlightsForArticle(story.id));
  const [how, setHow] = useState(() => load(KEY, { paper: null, face: 'Book', size: 2, gap: 'Normal', side: 'Normal' }));
  const [panel, setPanel] = useState(false);
  const [tip, setTip] = useState(false);
  const [text, setText] = useState(undefined); // undefined while it comes, null if it does not
  const [arrived, setArrived] = useState(!from || calm());
  const [broken, setBroken] = useState(false);
  const [page, setPage] = useState(0);
  const [m, setM] = useState({ pages: 1, step: 1, cols: 1, col: 1, gap: 0 });
  const shell = useRef(null);
  const leaf = useRef(null);
  const glass = useRef(null);
  const flow = useRef(null);
  const place = useRef(load(PLACES, {})[story.id] || 0); // the first paragraph on the page you were on
  const down = useRef(null);
  const nudge = useRef(null);

  const night = useContext(ThemeContext).name !== 'light';
  const look = PAPERS[how.paper] ? how.paper : night ? 'Night' : 'Paper';
  const set = (x) => { const v = { ...how, ...x }; setHow(v); store(KEY, v); };

  useEffect(() => { let on = true; fetchText(a.url).then((d) => { if (on) setText(d); }); return () => { on = false; }; }, [a.url]);
  useEffect(() => { dispatch(markRead(a)); }, [a, dispatch]);

  /* ---------- In and out ---------- */

  useLayoutEffect(() => {
    const el = leaf.current;
    const { innerWidth: w, innerHeight: h } = window;
    const small = (r) => ({ transform: `translate(${r.left}px, ${r.top}px) scale(${r.width / w}, ${r.height / h})`, opacity: 0 });
    if (leaving) {
      if (to && !calm()) el.animate([{ transform: 'none', opacity: 1 }, small(to)], { duration: 480, easing: 'cubic-bezier(.6,.02,.16,1)', fill: 'forwards' });
      return undefined;
    }
    if (!from || calm()) return undefined;
    const run = el.animate([small(from), { opacity: 0, offset: 0.5 }, { transform: 'none', opacity: 1 }], { duration: 660, easing: 'cubic-bezier(.6,.02,.16,1)' });
    let on = true;
    run.finished.catch(() => {}).then(() => { if (on) setArrived(true); });
    return () => { on = false; };
  }, [leaving]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const root = document.getElementById('root');
    if (root) root.inert = true;
    glass.current.focus({ preventScroll: true });
    return () => { document.body.style.overflow = before; if (root) root.inert = false; };
  }, []);

  /* ---------- Cutting the text into pages ---------- */

  const words = (text?.paragraphs || []).reduce((n, p) => n + p.split(/\s+/).length, 0);
  const paragraphs = useCallback(() => [...flow.current.querySelectorAll('.text p')], []);

  const cut = useCallback(() => {
    const g = glass.current;
    if (!g) return;
    const w = g.clientWidth;
    const size = SIZES[how.size];
    const cols = w >= 1000 && w / size > 46 ? 2 : 1;
    let gap = cols === 2 ? Math.round(w * 0.07) : 60;
    const most = size * 33; // about 66 letters
    const side = Math.max(w < 600 ? 20 * SIDES[how.side] : w * 0.05 * SIDES[how.side], (w - (cols * most * (how.side === 'Narrow' ? 1.25 : how.side === 'Wide' ? 0.82 : 1) + (cols - 1) * gap)) / 2);
    const col = Math.floor((w - side * 2 - (cols - 1) * gap) / cols);
    const f = flow.current;
    const open = col * cols + gap * (cols - 1);
    const edge = Math.round((w - open) / 2);
    // One column: the next page begins exactly where the window ends, so it can be pushed in from
    // there. Two columns: a frame hides the pages on either side.
    if (cols === 1) gap = w - col;
    Object.assign(f.parentNode.style, cols === 1 ? { width: '100%', marginLeft: 0 } : { width: `${open}px`, marginLeft: `${edge}px` });
    Object.assign(f.style, { width: `${open}px`, marginLeft: cols === 1 ? `${edge}px` : 0, columnWidth: `${col}px`, columnCount: cols, columnGap: `${gap}px` });
    const step = (col + gap) * cols;
    const pages = Math.max(1, Math.ceil((f.scrollWidth - 2) / step));
    setM({ pages, step, cols, col, gap });
    // Another size of type moves everything. Go to where you were, and not to the same number.
    const p = paragraphs()[place.current];
    if (place.current && p) {
      const x = p.getClientRects()[0].left - f.getBoundingClientRect().left;
      setPage(Math.max(0, Math.min(pages - 1, Math.floor((x + 4) / step))));
    } else setPage((n) => Math.min(n, pages - 1));
  }, [how.size, how.side, paragraphs]);

  useLayoutEffect(() => { cut(); }, [cut, text, how, broken]);
  useEffect(() => {
    let on = true;
    document.fonts?.ready.then(() => { if (on) cut(); });
    const eye = new ResizeObserver(() => cut());
    eye.observe(glass.current);
    return () => { on = false; eye.disconnect(); };
  }, [cut]);

  const go = useCallback((to_) => {
    const n = Math.max(0, Math.min(m.pages - 1, to_));
    nudge.current?.cancel();
    if (n) { learn('leaf'); setTip(false); }
    setPage(n);
    if (!text) return;
    const start = flow.current.getBoundingClientRect().left;
    const on = (r) => Math.floor((r.left - start + 4) / m.step) === n;
    const all = paragraphs();
    const begins = all.findIndex((p) => on(p.getClientRects()[0])); // better one that starts here than one that goes on here
    const first = n === 0 ? 0 : begins >= 0 ? begins : all.findIndex((p) => [...p.getClientRects()].some(on));
    place.current = Math.max(0, first);
    const kept = Object.entries(load(PLACES, {})).filter(([id]) => id !== story.id).slice(-60);
    store(PLACES, Object.fromEntries(first > 0 ? [...kept, [story.id, first]] : kept));
  }, [m, text, paragraphs, story.id]);

  // The first time, the page moves a little to the side, so you can see there is another.
  useEffect(() => {
    if (!arrived || !text || m.pages < 2 || page || known().leaf) return undefined;
    setTip(true);
    if (calm()) return undefined;
    const id = setTimeout(() => { nudge.current = flow.current?.animate([{ transform: 'none' }, { transform: 'translateX(-46px)', offset: 0.45 }, { transform: 'none' }], { duration: 950, easing: 'ease-in-out' }); }, 700);
    return () => clearTimeout(id);
  }, [arrived, text, m.pages > 1, page > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!tip) return undefined;
    const id = setTimeout(() => setTip(false), 5000);
    return () => clearTimeout(id);
  }, [tip]);

  /* ---------- Marked passages ---------- */

  useEffect(() => {
    if (typeof window.Highlight === 'undefined' || !window.CSS?.highlights) return undefined;
    const ranges = [];
    paragraphs().forEach((p) => {
      const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walk.nextNode()) nodes.push(walk.currentNode);
      const whole = nodes.map((n) => n.data).join('');
      const spot = (i) => { let left = i; for (const n of nodes) { if (left <= n.data.length) return [n, left]; left -= n.data.length; } return null; };
      marks.forEach(({ text: t }) => { const i = whole.indexOf(t); if (i >= 0) { const r = new Range(); r.setStart(...spot(i)); r.setEnd(...spot(i + t.length)); ranges.push(r); } });
    });
    window.CSS.highlights.set('kept', new window.Highlight(...ranges));
    return () => window.CSS.highlights.delete('kept');
  }, [marks, text, paragraphs]);

  /* ---------- Hands and keys ---------- */

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); if (panel) setPanel(false); else onClose(); return; }
      if (e.key === 'Tab') {
        const list = [...shell.current.querySelectorAll('button, a[href], input')].filter((x) => !x.disabled && x.getClientRects().length && (!flow.current.contains(x) || (x.getBoundingClientRect().left >= 0 && x.getBoundingClientRect().left < window.innerWidth)));
        const i = list.indexOf(document.activeElement);
        e.preventDefault();
        list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length]?.focus({ preventScroll: true });
        return;
      }
      if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
      const on = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key] || (e.key === ' ' && e.target.tagName !== 'BUTTON' ? (e.shiftKey ? -1 : 1) : 0);
      if (on) { e.preventDefault(); go(page + on); }
      if (e.key === 'Home') go(0);
      if (e.key === 'End') go(m.pages - 1);
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [panel, onClose, go, page, m.pages]);

  const at = useCallback((x) => { flow.current.style.transform = `translate3d(${x}px, 0, 0)`; }, []);
  useSwipe(glass, {
    off: m.pages < 2,
    can: (dir) => page + dir >= 0 && page + dir < m.pages,
    start: () => {
      const now = new DOMMatrix(getComputedStyle(flow.current).transform).e;
      nudge.current?.cancel();
      flow.current.style.transition = 'none';
      return now + page * m.step; // caught while it was still moving
    },
    move: (d) => at(-page * m.step + d),
    end: (dir, d, speed) => {
      const to = page + dir;
      flow.current.style.transition = calm() ? 'none' : `transform ${rest(Math.abs((page - to) * m.step - d), speed)}ms ${SETTLE}`;
      at(-to * m.step);
      if (dir) go(to);
    },
  });

  // A focused link in a column further on must not drag the text sideways.
  const still = (e) => { e.currentTarget.scrollLeft = 0; };

  const lift = (e) => {
    const d = down.current;
    down.current = null;
    if (!d || e.target.closest('a, button')) return;
    if (panel) { setPanel(false); return; }
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || Date.now() - d.t > 450 || String(window.getSelection())) return;
    const x = e.clientX / window.innerWidth;
    if (x < 0.3) go(page - 1); else go(page + 1);
  };

  const share = m.pages > 1 ? page / (m.pages - 1) : 1;
  const left = Math.ceil((words * (1 - (page + 1) / m.pages)) / 230);
  const source = a.source?.name || 'the paper';
  const c = PAPERS[look];
  const vars = { '--back': c.back, '--ink': c.ink, '--soft': c.soft, '--line': c.line, '--mark': c.mark, '--face': FACES[how.face], '--size': `${SIZES[how.size]}px`, '--gap': GAPS[how.gap], '--done': `${share * 100}%` };
  const choose = (name, list, key) => (
    <fieldset><legend>{name}</legend>{list.map((x) => <button key={x} type="button" aria-pressed={(key === 'paper' ? look : how[key]) === x} onClick={() => set({ [key]: x })} style={key === 'paper' ? { background: PAPERS[x].back, color: PAPERS[x].ink } : key === 'face' ? { fontFamily: FACES[x] } : undefined}>{x}</button>)}</fieldset>
  );
  const excerpt = opening(a);
  const deck = opening({ description: a.description });
  const date = a.publishedAt && new Date(a.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return createPortal(
    <Shell ref={shell} role="dialog" aria-modal="true" aria-label={headline(a)} style={{ ...vars, colorScheme: look === 'Night' ? 'dark' : 'light' }}>
      <div className="leaf" ref={leaf} />
      <div className="all" style={{ opacity: arrived && !leaving ? 1 : 0, transition: leaving ? 'opacity .12s' : 'opacity .28s' }}>
        <Bar>
          <button type="button" onClick={onClose} aria-label="Back to the paper">Back<span className="wide"> to the paper</span></button>
          <span>{source}</span>
          <button type="button" aria-pressed={saved} onClick={() => dispatch({ type: 'TOGGLE_BOOKMARK', payload: a })}>{saved ? 'Saved' : 'Save'}</button>
          <button type="button" aria-label="Type and paper" aria-expanded={panel} onClick={() => setPanel(!panel)} style={{ font: '500 22px/1 var(--font-serif)' }}>Aa</button>
        </Bar>
        <Glass ref={glass} tabIndex={-1} onPointerDown={(e) => { down.current = { x: e.clientX, y: e.clientY, t: Date.now() }; }} onPointerUp={lift} onPointerCancel={() => { down.current = null; }}>
          <div style={{ height: '100%', overflow: 'hidden' }} onScroll={still}>
          <Flow ref={flow} lang="en" style={{ transform: `translate3d(${-page * m.step}px, 0, 0)`, transition: calm() ? 'none' : 'transform .42s cubic-bezier(.3,.1,.1,1)' }}>
            <h1>{headline(a)}</h1>
            {deck && <p className="deck">{deck}</p>}
            <p className="by">{[text?.byline || a.author, source, date].filter(Boolean).join(', ')}</p>
            {a.urlToImage && !broken && <div className="photo"><img src={a.urlToImage} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} /></div>}
            {text === undefined && <div className="wait" role="status" aria-label="The article is on its way">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ width: `${i % 5 === 4 ? 52 : 94 + (i % 3) * 3}%` }} />)}</div>}
            {text && <div className="text"><StoryParagraphs paragraphs={text.paragraphs} /></div>}
            {text === null && excerpt && excerpt !== deck && <div className="text"><p>{excerpt}</p></div>}
            {text !== undefined && (
              <div className="end">
                {text ? 'That was the whole article. ' : "Only the beginning of this one is here. "}
                <a href={a.url} target="_blank" rel="noopener noreferrer">{text ? `See it at ${source}` : `Read the rest at ${source}`}</a>
                {story.others.length > 0 && <>. Also in {story.others.slice(0, 4).map((o, i) => <React.Fragment key={o.url}>{i > 0 && ', '}<a href={o.url} target="_blank" rel="noopener noreferrer">{o.source?.name}</a></React.Fragment>)}</>}.
                {more.map((s) => <button key={s.id} type="button" onClick={() => onNext(s)}><small>Also on {story.subject.name}, from {s.lead.source?.name}</small><strong>{headline(s.lead)}</strong></button>)}
                {next && !more.includes(next) && <button type="button" onClick={() => onNext(next)}><small>Next in the paper</small><strong>{headline(next.lead)}</strong></button>}
              </div>
            )}
          </Flow>
          </div>
        </Glass>
        <Foot>
          <Turn type="button" disabled={page === 0} onClick={() => go(page - 1)} aria-label="Previous page"><Chevron back /></Turn>
          <span aria-live="polite">Page {page + 1} of {m.pages}</span>
          <input type="range" min="0" max={Math.max(1, m.pages - 1)} value={page} disabled={m.pages < 2} onChange={(e) => go(Number(e.target.value))} aria-label="Page" aria-valuetext={`Page ${page + 1} of ${m.pages}`} />
          <span>{!text ? '' : left < 1 ? 'Last page' : `${left} min left`}</span>
          <Turn type="button" disabled={page >= m.pages - 1} onClick={() => go(page + 1)} aria-label="Next page"><Chevron /></Turn>
        </Foot>
        {tip && !panel && <Tip>{byHand() ? 'Tap or swipe for the next page' : 'Click the page, or use the arrow keys'}</Tip>}
        {panel && (
          <Panel role="group" aria-label="Type and paper">
            <fieldset>
              <legend>Size of the type</legend>
              <button type="button" disabled={how.size === 0} onClick={() => set({ size: how.size - 1 })} aria-label="Smaller" style={{ fontSize: 15 }}>A</button>
              <button type="button" disabled={how.size === SIZES.length - 1} onClick={() => set({ size: how.size + 1 })} aria-label="Larger" style={{ fontSize: 25 }}>A</button>
            </fieldset>
            {choose('Typeface', Object.keys(FACES), 'face')}
            {choose('Paper', Object.keys(PAPERS), 'paper')}
            {choose('Between the lines', Object.keys(GAPS), 'gap')}
            {choose('Margins', Object.keys(SIDES), 'side')}
          </Panel>
        )}
      </div>
      {!leaving && <HighlightTooltip containerRef={flow} article={a} />}
    </Shell>,
    document.body
  );
};

export default Reader;
