import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import styled, { createGlobalStyle, keyframes } from 'styled-components';
import { Link } from 'react-router-dom';
import { headline, layOut } from '../../utils/edition';
import { arc, fold, polygon } from './fold';
import { learn } from './knows';
import { Band, Column, Double, Inside, Mast, NOISE, StoryAt, dark, edition, sheetColour } from './print';
import { Chevron } from './Reader';
import { decide, rest } from './useSwipe';

// The paper in your hand: one whole sheet in the shape of a real one, lying on a table. Its
// corner can be taken and folded over, two fingers bring it closer, a tap opens a story.
const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const MOST = 3.2;

const Still = createGlobalStyle`html, body { overflow: hidden; overscroll-behavior: none; }`;

const Desk = styled.div`
  position: fixed;
  inset: 57px 0 0;
  z-index: 10;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  overflow: hidden;
  background:
    radial-gradient(120% 80% at 30% 8%, rgba(255, 244, 214, ${({ theme }) => (dark(theme) ? 0.07 : 0.5)}), transparent 60%),
    ${({ theme }) => (dark(theme) ? '#0c0b09' : '#a99b7d')};
`;

const Hold = styled.div`
  position: relative;
  min-height: 0;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
`;

const land = keyframes`from { transform: rotate(-1090deg) scale(0.02); } to { transform: none; }`;
const Whole = styled.div`
  position: absolute;
  &[data-landing='true'] { animation: ${land} 1.15s cubic-bezier(0.16, 0.8, 0.3, 1) both; }
  @media (prefers-reduced-motion: reduce) { &[data-landing='true'] { animation: none; } }
`;
const Near = styled.div`position: absolute; inset: 0; transform-origin: 0 0;`;

// The pages still to come, seen as a stack of edges, and the shadow of all of them.
const Stack = styled.div`
  position: absolute;
  inset: 0;
  background: ${sheetColour};
  i { position: absolute; inset: 0; background: ${sheetColour}; border-right: 1px solid rgba(70, 50, 20, 0.35); border-bottom: 1px solid rgba(70, 50, 20, 0.3); }
  box-shadow: 0 2px 4px rgba(30, 20, 5, 0.35), 0 24px 46px -10px rgba(30, 20, 5, 0.65);
`;

const Slot = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: ${sheetColour};
  visibility: hidden;
  contain: strict;

  /* how the light falls on a sheet that has been folded twice and opened again */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(90deg, rgba(50, 35, 10, 0.24), rgba(50, 35, 10, 0.05) 5%, transparent 14%, transparent 88%, rgba(50, 35, 10, 0.07)),
      linear-gradient(transparent 46%, rgba(50, 35, 10, 0.1) 49.9%, rgba(255, 255, 255, ${({ theme }) => (dark(theme) ? 0.07 : 0.5)}) 50.1%, transparent 54%),
      linear-gradient(90deg, transparent 47%, rgba(50, 35, 10, 0.06) 49.9%, rgba(255, 255, 255, ${({ theme }) => (dark(theme) ? 0.03 : 0.16)}) 50.1%, transparent 53%);
  }
`;

const Shade = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  z-index: 2;
  width: 130px;
  transform-origin: 0 50%;
  pointer-events: none;
`;
const OnNext = styled(Shade)`background: linear-gradient(90deg, rgba(30, 18, 2, 0.5), rgba(30, 18, 2, 0.17) 22%, transparent 70%);`;
const OnBack = styled(Shade)`background: linear-gradient(90deg, rgba(40, 25, 5, 0.4), rgba(40, 25, 5, 0.08) 9%, rgba(255, 255, 255, ${({ theme }) => (dark(theme) ? 0.1 : 0.55)}) 22%, rgba(255, 255, 255, 0) 52%, rgba(40, 25, 5, 0.06));`;

const Flap = styled.div`
  position: absolute;
  inset: 0;
  z-index: 4;
  transform-origin: 0 0;
  visibility: hidden;
  pointer-events: none;
  background: ${({ theme }) => (dark(theme) ? '#25221c' : '#ebe4d2')};
  /* the print on the other side shines through */
  > .through { position: absolute; inset: 0; opacity: 0.13; filter: blur(0.5px); }
`;
const Cast = styled.div`position: absolute; inset: 0; z-index: 3; transform-origin: 0 0; visibility: hidden; pointer-events: none; background: #1c1202; opacity: 0.13;`;

const Face = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: 0 0;
  display: flex;
  flex-direction: column;
  padding: 24px 30px 20px;
  background: ${NOISE};
  color: ${({ theme }) => theme.text};

  ${Mast} { h1 { font-size: 196px; line-height: 0.78; text-align: center; } grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); h1 { grid-column: 1 / -1; grid-row: 1; } p { max-width: none; padding-bottom: 8px; font-size: 18px; white-space: nowrap; } }
  ${Inside} { display: flex; h1 { font-size: 78px; white-space: nowrap; letter-spacing: -0.05em; } p { font-size: 18px; text-align: right; br { display: block; } } }
  ${Column} { padding-inline: 14px; &[data-first='true'] { padding-left: 0; } &[data-last='true'] { padding-right: 0; } }
  .body { flex: 1; min-height: 0; }
`;

const Bar = styled.nav`
  display: grid;
  grid-template-columns: 60px minmax(0, 1fr) 60px;
  padding-bottom: env(safe-area-inset-bottom);
  background: ${({ theme }) => (dark(theme) ? '#1d1b17' : '#16140f')};
  color: #f1ece2;

  button { min-height: 60px; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; font: 540 16px/1.25 var(--font-sans); }
  button:disabled { opacity: 0.28; }
  button:focus-visible { outline: 3px solid #f1ece2; outline-offset: -5px; }
  small { display: block; font: 440 13px/1.35 var(--font-sans); opacity: 0.82; }
  svg { display: block; margin: auto; }
`;

const Index = styled.div`
  position: absolute;
  inset: 0;
  z-index: 30;
  overflow: auto;
  padding: 20px 20px calc(24px + env(safe-area-inset-bottom));
  background: ${NOISE}, ${sheetColour};
  color: ${({ theme }) => theme.text};

  header { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding-bottom: 8px; border-bottom: 3px double currentColor; }
  h2 { margin: 0; font: 400 40px/1 var(--font-serif); letter-spacing: -0.035em; }
  button, a { color: inherit; font: 520 16px/1.3 var(--font-sans); }
  header button { min-height: 44px; padding: 0 4px; border: 0; background: none; text-decoration: underline; text-underline-offset: 4px; }
  ol { margin: 0; padding: 0; list-style: none; }
  ol button { display: grid; grid-template-columns: 34px minmax(0, 1fr); width: 100%; padding: 15px 0; border: 0; border-bottom: 1px solid ${({ theme }) => theme.border}; background: none; text-align: left; cursor: pointer; }
  ol b { font: 420 25px/1.1 var(--font-serif); color: ${({ theme }) => theme.accent}; }
  ol strong { display: block; font: 460 25px/1.1 var(--font-serif); letter-spacing: -0.02em; }
  ol span span { display: block; margin-top: 4px; font: 400 17px/1.35 var(--font-read); color: ${({ theme }) => theme.textSecondary}; }
  ol button[aria-current] strong { text-decoration: underline 2px; text-underline-offset: 4px; }
  footer { display: flex; flex-wrap: wrap; gap: 4px 22px; padding-top: 14px; }
  footer > * { display: inline-flex; align-items: center; min-height: 44px; padding: 0; border: 0; background: none; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
`;

const Unseen = styled.p`position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap;`;

/* ---------- One printed page ---------- */

const Sheet = React.memo(({ page, n, count, V, H, scale, now, date, papers, onOpen, near }) => {
  const body = useRef(null);
  const [room, setRoom] = useState(0);
  useLayoutEffect(() => { setRoom(body.current.clientHeight); }, [V, H]);
  const plan = room ? layOut(page.stories, V - 60, n % 2 === 1, room) : null;
  return (
    <Face style={{ width: V, height: H, transform: `scale(${scale})` }}>
      {n === 0
        ? <Mast><p>{edition(new Date(now))} edition, {papers} papers</p><h1>Journal</h1><p>{date}</p></Mast>
        : <Inside><h1>{page.name}</h1><p>Page {n + 1} of {count}<br />{date.split(' ').slice(0, 3).join(' ')}</p></Inside>}
      <Double />
      <div className="body" ref={body}>
        {plan?.bands.map((band, b) => (
          <Band key={b} style={{ gridTemplateColumns: `repeat(${plan.cols}, minmax(0, 1fr))`, height: band.height }}>
            {[...band.groups].sort((x, y) => (b === 0 ? y.stories[0].story.weight - x.stories[0].story.weight : 0)).map((g) => (
              <Column key={g.from} data-first={g.from === 1} data-last={g.from + g.cols > plan.cols} style={{ gridColumn: `${g.from} / span ${g.cols}`, gridRow: 1 }}>
                {g.stories.map(({ story, part }) => <StoryAt key={story.id} hand part={part} story={story} lead={story === page.stories[0]} height={band.height} onOpen={onOpen} fetchAll={near && story === page.stories[0]} now={now} />)}
              </Column>
            ))}
          </Band>
        ))}
      </div>
    </Face>
  );
});
Sheet.displayName = 'Sheet';

/* ---------- The whole thing ---------- */

const Handheld = ({ pages, at: asked, go, sheet, landing, landed, onOpen, busy, now, date, papers, onList, knows, found }) => {
  const [at, setAt] = useState(asked);
  const [box, setBox] = useState(null); // { W, H, x, y }
  const [around, setAround] = useState(false); // the pages before and after are printed a moment later
  const [index, setIndex] = useState(false);
  const [said, setSaid] = useState('');
  const hold = useRef(null);
  const near = useRef(null);
  const slots = useRef({});
  const flap = useRef(null);
  const cast = useRef(null);
  const through = useRef(null);
  const onBack = useRef(null);
  const onNext = useRef(null);
  const indexButton = useRef(null);
  const run = useRef({ id: 0, view: { z: 1, x: 0, y: 0 }, ghost: null });
  const last = pages.length - 1;

  useEffect(() => { setAt(asked); }, [asked]);

  useLayoutEffect(() => {
    const el = hold.current;
    const measure = () => {
      const [w, h] = [el.clientWidth - 22, el.clientHeight - 24];
      const W = Math.min(w, h / 1.42);
      const H = Math.min(h, W * 1.83);
      setBox({ W: Math.round(W), H: Math.round(H), x: Math.round((el.clientWidth - W) / 2) - 2, y: Math.round((el.clientHeight - H) / 2) - 2 });
    };
    measure();
    const eye = new ResizeObserver(measure);
    eye.observe(el);
    return () => eye.disconnect();
  }, []);
  const { W = 0, H = 0 } = box || {};
  const V = W > 560 ? 980 : 720;

  /* ---------- Painting a fold ---------- */

  const clear = useCallback(() => {
    Object.entries(slots.current).forEach(([i, el]) => { if (el) { el.style.visibility = Number(i) === run.current.at ? 'visible' : 'hidden'; el.style.clipPath = ''; el.style.zIndex = ''; } });
    [flap, cast, onNext].forEach((r) => { if (r.current) r.current.style.visibility = 'hidden'; });
    run.current.ghost = null;
    run.current.turning = null;
  }, []);

  const paint = useCallback((front, p, cy) => {
    const r = run.current;
    const top = slots.current[front];
    const under = slots.current[front + 1];
    if (!top) return;
    const f = fold(p, W, H, cy);
    top.style.visibility = 'visible'; top.style.zIndex = 2;
    if (under) { under.style.visibility = 'visible'; under.style.zIndex = 1; }
    top.style.clipPath = f.flat ? '' : polygon(f.front);
    const shown = f.flat ? 'hidden' : 'visible';
    flap.current.style.visibility = shown; cast.current.style.visibility = shown; onNext.current.style.visibility = shown;
    if (f.flat) return;
    if (r.ghost !== front) {
      r.ghost = front;
      const copy = top.firstChild.cloneNode(true);
      copy.querySelectorAll('[data-story]').forEach((x) => x.removeAttribute('data-story'));
      copy.querySelectorAll('a').forEach((x) => x.removeAttribute('href'));
      through.current.replaceChildren(copy);
    }
    const [a, b, c, d, x, y] = f.matrix;
    const shape = polygon(f.flap);
    flap.current.style.clipPath = shape;
    flap.current.style.transform = `matrix(${a},${b},${c},${d},${x},${y})`;
    cast.current.style.clipPath = shape;
    cast.current.style.transform = `matrix(${a},${b},${c},${d},${x - 5 - 8 * f.lift},${y + 4 + 6 * f.lift})`;
    const lay = `translate(${f.crease[0]}px, ${f.crease[1] - H * 1.5}px) rotate(${f.angle}rad)`;
    onBack.current.style.transform = lay;
    onNext.current.style.transform = `${lay} scaleX(${0.35 + 1.1 * f.lift})`;
  }, [W, H]);

  const run$ = run.current;
  useLayoutEffect(() => { run$.at = at; clear(); }, [at, around, clear, box, run$]);

  const finish = useCallback((to) => {
    const r = run.current;
    cancelAnimationFrame(r.id);
    r.turning = null;
    if (to !== r.at) {
      flushSync(() => setAt(to));
      go(to);
      found('turn');
      setSaid(`${pages[to].name}, page ${to + 1} of ${pages.length}`);
      navigator.vibrate?.(6);
    } else clear();
  }, [clear, go, found, pages]);

  // Lets the corner go from where it is to one side or the other.
  const settle = useCallback((front, from, cy, over, speed = 0) => {
    const r = run.current;
    const to = over ? front + 1 : front;
    if (calm()) { finish(to); return; }
    const end = over ? [-W, cy] : [W, cy];
    const way = Math.abs(from[0] - end[0]);
    const ms = Math.max(200, Math.min(620, Math.max(rest(way, speed), way * 0.85)));
    const began = performance.now();
    r.turning = { to };
    const frame = (time) => {
      const t = Math.min(1, Math.max(0, (time - began) / ms));
      const e = speed > 0.3 ? 1 - (1 - t) ** 2.2 : t * t * (3 - 2 * t);
      const high = Math.sin(Math.PI * Math.min(1, Math.max(0, (W - (from[0] + (end[0] - from[0]) * e)) / (2 * W)))) * H * 0.07;
      paint(front, [from[0] + (end[0] - from[0]) * e, from[1] + (end[1] - from[1]) * e + (cy ? -1 : 1) * high * Math.min(1, t * 3) * (over ? 1 : 1 - e)], cy);
      if (t < 1) r.id = requestAnimationFrame(frame); else finish(to);
    };
    r.id = requestAnimationFrame(frame);
  }, [W, H, paint, finish]);

  const turn = useCallback((dir) => {
    const r = run.current;
    if (r.turning) finish(r.turning.to);
    const to = r.at + dir;
    if (!pages[to]) return;
    if (!slots.current[to] || calm()) { finish(to); return; }
    zoom({ z: 1, x: 0, y: 0 }, true);
    if (dir > 0) settle(r.at, arc(0.02, W, H, H), H, true); else settle(to, arc(0.98, W, H, H), H, false);
  }, [pages, finish, settle, W, H]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- Coming closer ---------- */

  const zoom = useCallback((v, slowly) => {
    const z = Math.max(1, Math.min(MOST, v.z));
    const keep = (x, size) => Math.min(0, Math.max(size - size * z, x));
    const next = { z, x: keep(v.x, W), y: keep(v.y, H) };
    run.current.view = next;
    const el = near.current;
    el.style.transition = slowly && !calm() ? 'transform .3s cubic-bezier(.2,.75,.25,1)' : 'none';
    el.style.transform = z === 1 ? '' : `translate(${next.x}px, ${next.y}px) scale(${z})`;
  }, [W, H]);

  /* ---------- Fingers ---------- */

  const latest = useRef({});
  latest.current = { paint, settle, finish, zoom, busy: busy || index, last, W, H };
  useEffect(() => {
    const el = hold.current;
    const fingers = new Map();
    let s = null;
    let moved = 0;
    const r = run.current;
    const local = (e) => { const b = near.current.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const two = () => { const [a, b] = [...fingers.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, far: Math.hypot(a[0] - b[0], a[1] - b[1]) }; };

    const down = (e) => {
      const L = latest.current;
      if (L.busy || e.button) return;
      cancelAnimationFrame(r.glide);
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (r.turning) L.finish(r.turning.to);
      if (fingers.size === 2) {
        if (s?.how === 'fold') L.finish(r.at);
        const b = el.getBoundingClientRect();
        const w = near.current.parentNode;
        s = { how: 'pinch', was: { ...r.view }, from: two(), at: [b.left + w.offsetLeft, b.top + w.offsetTop] };
        moved = Date.now();
        return;
      }
      if (fingers.size > 2) return;
      const [, y] = local(e);
      s = { how: '', x: e.clientX, y: e.clientY, trail: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }], cy: y / r.view.z > L.H * 0.42 ? L.H : 0, was: { ...r.view }, mine: e.clientX > 14 && e.clientX < window.innerWidth - 4 };
    };

    const move = (e) => {
      if (!fingers.has(e.pointerId) || !s) return;
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      const L = latest.current;
      if (s.how === 'pinch') {
        if (fingers.size < 2) return;
        const t = two();
        const z = Math.max(1, Math.min(MOST, (s.was.z * t.far) / s.from.far));
        // what was between the fingers stays between them
        const px = (s.from.x - s.at[0] - s.was.x) / s.was.z;
        const py = (s.from.y - s.at[1] - s.was.y) / s.was.z;
        L.zoom({ z, x: t.x - s.at[0] - px * z, y: t.y - s.at[1] - py * z });
        moved = Date.now();
        return;
      }
      const [dx, dy] = [e.clientX - s.x, e.clientY - s.y];
      if (!s.how) {
        if (Math.hypot(dx, dy) < 7) return;
        try { el.setPointerCapture(e.pointerId); } catch { /* gone */ }
        if (r.view.z > 1.02) s.how = 'pan';
        else if (!s.mine || Math.abs(dx) < Math.abs(dy) * 0.6) { s.how = 'nothing'; } else {
          s.dir = dx < 0 ? 1 : -1;
          s.front = s.dir > 0 ? r.at : r.at - 1;
          s.how = slots.current[s.front] && s.front >= 0 ? 'fold' : 'nothing';
          s.end = s.front >= L.last; // there is nothing behind the last page
          // A quick flick can come as one single movement. Only the slack is left out.
          s.x += Math.sign(dx) * 6;
        }
      }
      moved = Date.now();
      s.trail.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
      if (s.trail.length > 12) s.trail.shift();
      if (s.how === 'pan') { L.zoom({ z: s.was.z, x: s.was.x + dx, y: s.was.y + dy }); return; }
      if (s.how !== 'fold') return;
      let go_ = Math.max(0, -s.dir * (e.clientX - s.x));
      if (s.end) go_ = 90 * (1 - Math.exp(-go_ / 160));
      // The corner goes a little further than the finger, or nobody could get it across.
      const far = Math.min(2 * L.W, go_ * (s.end ? 1 : 1.55));
      const lift = (e.clientY - s.y) * 0.8 + (s.cy ? -1 : 1) * Math.min(1, far / L.W) * L.H * 0.05;
      s.p = [s.dir > 0 ? L.W - far : -L.W + far, s.cy + lift];
      s.far = go_;
      if (!s.paint) s.paint = requestAnimationFrame(() => { if (s?.p) { L.paint(s.front, s.p, s.cy); s.paint = 0; } });
    };

    const up = (e) => {
      if (!fingers.delete(e.pointerId) || !s) return;
      const L = latest.current;
      const was = s;
      if (was.how === 'pinch') {
        if (r.view.z < 1.12) L.zoom({ z: 1, x: 0, y: 0 }, true);
        const [left] = fingers.values();
        s = left ? { how: 'pan', x: left[0], y: left[1], trail: [], was: { ...r.view } } : null;
        return;
      }
      s = null;
      cancelAnimationFrame(was.paint);
      const old = was.trail?.find((p) => e.timeStamp - p.t < 90) || was.trail?.[0];
      const now_ = was.trail?.[was.trail.length - 1];
      const fresh = old && now_ && e.timeStamp - now_.t < 70 && now_.t > old.t;
      const [vx, vy] = fresh ? [(now_.x - old.x) / (now_.t - old.t), (now_.y - old.y) / (now_.t - old.t)] : [0, 0];
      if (was.how === 'fold' && was.p) {
        const turned = e.type === 'pointerup' && !was.end && decide(-was.dir * was.far, vx, L.W * 0.95) === was.dir;
        L.settle(was.front, was.p, was.cy, was.dir > 0 ? turned : !turned, Math.abs(vx));
      } else if (was.how === 'pan' && !calm()) {
        // and it glides on a little
        let [a, b] = [vx * 16, vy * 16];
        const glide = () => { a *= 0.94; b *= 0.94; L.zoom({ z: r.view.z, x: r.view.x + a, y: r.view.y + b }); if (Math.hypot(a, b) > 0.3) r.glide = requestAnimationFrame(glide); };
        if (Math.hypot(a, b) > 1) r.glide = requestAnimationFrame(glide);
      }
    };
    const click = (e) => { if (Date.now() - moved < 320 || latest.current.busy) { e.preventDefault(); e.stopPropagation(); } };
    const wheel = (e) => { if (!e.ctrlKey && r.view.z === 1) return; e.preventDefault(); const L = latest.current; if (e.ctrlKey) { const [x, y] = local(e); const z = Math.max(1, Math.min(MOST, r.view.z * Math.exp(-e.deltaY / 200))); const k = z / r.view.z; L.zoom({ z, x: r.view.x + x - x * k, y: r.view.y + y - y * k }); } else L.zoom({ z: r.view.z, x: r.view.x - e.deltaX, y: r.view.y - e.deltaY }); };
    const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]];
    on.forEach(([n, f]) => el.addEventListener(n, f));
    el.addEventListener('click', click, true);
    el.addEventListener('dragstart', (e) => e.preventDefault());
    el.addEventListener('wheel', wheel, { passive: false });
    return () => { on.forEach(([n, f]) => el.removeEventListener(n, f)); el.removeEventListener('click', click, true); el.removeEventListener('wheel', wheel); cancelAnimationFrame(r.id); cancelAnimationFrame(r.glide); };
  }, []);

  useEffect(() => { const id = setTimeout(() => setAround(true), landing ? 1300 : 250); return () => clearTimeout(id); }, [landing]);

  // Until somebody has turned a page, the corner lifts by itself now and then.
  useEffect(() => {
    if (!around || knows.turn || busy || index || last < 1 || at === last || calm()) return undefined;
    let id = 0;
    const peek = () => {
      const began = performance.now();
      const frame = (time) => {
        const r = run.current;
        if (r.turning || r.view.z > 1 || r.ghost === null ? time - began > 40 && r.turning : false) return;
        const t = (time - began) / 1500;
        if (t >= 1) { clear(); return; }
        const k = Math.sin(Math.PI * Math.min(1, t)) ** 1.4;
        paint(at, [W - W * 0.42 * k, H - H * 0.1 * k], H);
        id = requestAnimationFrame(frame);
      };
      id = requestAnimationFrame(frame);
    };
    const el = hold.current;
    const stop = () => { clearTimeout(first); clearInterval(again); cancelAnimationFrame(id); };
    const first = setTimeout(peek, 900);
    const again = setInterval(peek, 7000);
    el.addEventListener('pointerdown', stop, { once: true });
    return () => { stop(); el.removeEventListener('pointerdown', stop); };
  }, [around, knows.turn, busy, index, last, at, W, H, paint, clear]);

  useEffect(() => {
    if (busy || index) return undefined;
    const key = (e) => { if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [busy, index, turn]);

  const open = useCallback((story, el) => { learn('open'); onOpen(story, el); }, [onOpen]);
  const shut = () => { setIndex(false); setTimeout(() => indexButton.current?.focus(), 0); };
  const pick = (i) => { shut(); zoom({ z: 1, x: 0, y: 0 }); if (Math.abs(i - at) === 1) setTimeout(() => turn(i - at), 60); else if (i !== at) finish(i); };
  const hint = !knows.turn ? 'Pull the corner to turn the page' : !knows.open ? 'Tap a story to read it' : '';

  return (
    <Desk>
      <Still />
      <Hold ref={hold} role="group" aria-label={`${pages[at].name}, page ${at + 1} of ${pages.length}`}>
        {box && (
          <Whole ref={sheet} data-landing={landing} onAnimationEnd={(e) => { if (e.target === sheet.current) landed(); }} style={{ left: box.x, top: box.y, width: W, height: H }}>
            <Near ref={near}>
              <Stack aria-hidden="true">{Array.from({ length: Math.min(5, last - at) }, (_, i, n = Math.min(5, last - at)) => <i key={i} style={{ transform: `translate(${(n - i) * 1.5}px, ${(n - i) * 1.3}px)` }} />)}</Stack>
              {pages.map((p, i) => (Math.abs(i - at) <= (around ? 1 : 0) ? (
                <Slot key={p.name} ref={(el) => { slots.current[i] = el; }} inert={i !== at ? '' : undefined} aria-hidden={i !== at}>
                  <Sheet page={p} n={i} count={pages.length} V={V} H={(V * H) / W} scale={W / V} now={now} date={date} papers={papers} onOpen={open} near={Math.abs(i - at) < 1} />
                </Slot>
              ) : null))}
              <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 1, pointerEvents: 'none' }}><OnNext ref={onNext} style={{ height: H * 3, visibility: 'hidden' }} /></div>
              <Cast ref={cast} />
              <Flap ref={flap}><div className="through" ref={through} /><OnBack ref={onBack} style={{ height: H * 3 }} /></Flap>
            </Near>
          </Whole>
        )}
      </Hold>
      <Bar aria-label="Turn the page">
        <button type="button" disabled={at === 0} onClick={() => turn(-1)} aria-label={at ? `Back to ${pages[at - 1].name}` : 'Previous page'}><Chevron back /></button>
        <button type="button" ref={indexButton} aria-expanded={index} aria-label={`${pages[at].name}, page ${at + 1} of ${pages.length}. See what’s inside`} onClick={() => setIndex(true)}>{pages[at].name}<small>{hint || `Page ${at + 1} of ${pages.length}, see what’s inside`}</small></button>
        <button type="button" disabled={at === last} onClick={() => turn(1)} aria-label={at < last ? `Turn to ${pages[at + 1].name}` : 'Next page'}><Chevron /></button>
      </Bar>
      {index && (
        <Index role="dialog" aria-modal="true" aria-labelledby="inside-t" onKeyDown={(e) => { if (e.key === 'Escape') shut(); }}>
          <header><h2 id="inside-t">In today’s paper</h2><button type="button" autoFocus onClick={shut}>Close</button></header>
          <ol>
            {pages.map((p, i) => <li key={p.name}><button type="button" aria-current={i === at ? 'page' : undefined} onClick={() => pick(i)}><b>{i + 1}</b><span><strong>{p.name}</strong><span>{headline(p.stories[0].lead)}</span></span></button></li>)}
          </ol>
          <footer>
            <button type="button" onClick={onList}>Show as a list</button>
            <Link to="/news/queue">Queue</Link><Link to="/news/saved">Saved</Link><Link to="/news/notes">Notes</Link><Link to="/news/history">History</Link><Link to="/news/settings">Settings</Link>
          </footer>
        </Index>
      )}
      <Unseen role="status">{said}</Unseen>
    </Desk>
  );
};

export default Handheld;
