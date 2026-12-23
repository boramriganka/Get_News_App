import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Btn, Caption, Row, Stack } from './kit';

const Page = styled.div`
  height: 410px;
  overflow: hidden;
  background: #f3efe7;
  color: #16140f;
  color-scheme: light;
  padding: 16px;
  font: 400 16px/1.45 var(--font-read);

  strong { display: block; font: 450 24px/1.1 var(--font-serif); margin-bottom: 10px; }
  p { margin-bottom: 10px; }

  button {
    min-height: 40px;
    padding: 8px 14px;
    border: 0;
    background: #16140f;
    color: #f3efe7;
    font: 520 14px/1.2 var(--font-sans);
    cursor: pointer;
  }
`;

const Hero = styled.div.withConfig({ shouldForwardProp: (p) => !p.startsWith('$') })`
  height: 120px;
  margin-bottom: 12px;
  background: ${({ $ready }) => ($ready ? 'linear-gradient(#e9b949 0 55%, #a8331f 55% 72%, #26465a 72%)' : '#e9e3d7')};
`;

const Banner = styled.div.withConfig({ shouldForwardProp: (p) => !p.startsWith('$') })`
  height: 96px;
  margin-bottom: 12px;
  display: grid;
  place-content: center;
  font: 500 14px/1.2 var(--font-sans);
  background: ${({ $ready }) => ($ready ? '#c9d5c4' : '#e9e3d7')};
`;

const Scores = styled.dl`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;

  div { border-top: 2px solid ${({ theme }) => theme.borderStrong}; padding-top: 8px; }
  div[data-good='true'] { border-color: #7fc2a5; }
  div[data-good='false'] { border-color: ${({ theme }) => theme.accent}; }
  dt { font: 450 14px/1.35 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  dd { font: 400 clamp(19px, 2.2vw, 28px)/1.3 var(--font-mono); }
  small { display: block; font: 450 13px/1.35 var(--font-sans); }
`;

const PROBLEMS = [
  ['hero', 'Late picture'],
  ['handler', 'Busy button'],
  ['banner', 'Banner with no space saved'],
];

const NOTE = {
  simple: 'Load the page, then press the button inside it. Fix the three problems one at a time and feel the difference.',
  dev: 'The button problem is real: it blocks this page\'s main thread for 400 ms. The tap is timed up to the next frame, and the shift is measured from the elements.',
  interview: 'One load on one machine is a lab number. Google scores the 75th percentile of real visits, so passing here proves nothing about your users.',
};

const VitalsLab = ({ mode = 'simple' }) => {
  const [bad, setBad] = useState({ hero: true, handler: true, banner: true });
  const [phase, setPhase] = useState({ hero: true, banner: true, text: true });
  const [scores, setScores] = useState({});
  const [cart, setCart] = useState(0);
  const pageRef = useRef(null);
  const bodyRef = useRef(null);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const load = (problems) => {
    timers.current.forEach(clearTimeout);
    setScores({});
    setCart(0);
    setPhase({ hero: false, banner: false, text: true });
    const began = performance.now();
    timers.current = [
      setTimeout(() => {
        setPhase((p) => ({ ...p, hero: true }));
        requestAnimationFrame(() => setScores((s) => ({ ...s, lcp: performance.now() - began })));
      }, problems.hero ? 3200 : 500),
      setTimeout(() => {
        const page = pageRef.current?.getBoundingClientRect();
        const before = bodyRef.current?.getBoundingClientRect();
        setPhase((p) => ({ ...p, banner: true }));
        requestAnimationFrame(() => {
          const after = bodyRef.current?.getBoundingClientRect();
          if (!page || !before || !after) return;
          // layout shift = share of the screen affected x how far it moved
          const moved = Math.abs((after.top - page.top) - (before.top - page.top));
          const touched = Math.min(page.bottom, Math.max(before.bottom, after.bottom)) - Math.min(before.top, after.top);
          const cls = moved < 1 ? 0 : (touched / page.height) * (moved / page.height);
          setScores((s) => ({ ...s, cls }));
        });
      }, 1500),
    ];
  };

  const toggle = (key) => {
    const next = { ...bad, [key]: !bad[key] };
    setBad(next);
    load(next);
  };

  const buy = () => {
    const pressed = performance.now();
    if (bad.handler) while (performance.now() - pressed < 400) { /* hold the main thread */ }
    setCart((c) => c + 1);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const inp = performance.now() - pressed;
      setScores((s) => ({ ...s, inp: Math.max(s.inp || 0, inp) }));
    }));
  };

  const score = (key, name, limit, format, waiting) => {
    const v = scores[key];
    const good = v === undefined ? undefined : v <= limit;
    return (
      <div data-good={good}>
        <dt>{name}</dt>
        <dd>
          {v === undefined ? '...' : format(v)}
          <small>{v === undefined ? waiting : good ? 'Good' : 'Not good enough'}</small>
        </dd>
      </div>
    );
  };

  return (
    <Stack>
      <Row role="group" aria-label="Problems on this page">
        <span>Problems</span>
        {PROBLEMS.map(([key, label]) => (
          <Btn key={key} type="button" $on={bad[key]} aria-pressed={bad[key]} onClick={() => toggle(key)}>{label}</Btn>
        ))}
        <Btn type="button" onClick={() => load(bad)}>Load the page</Btn>
      </Row>

      <Page ref={pageRef} role="group" aria-label="A small shop page">
        <Hero $ready={phase.hero} />
        {(phase.banner || !bad.banner) && <Banner $ready={phase.banner}>{phase.banner ? 'Free delivery this week' : ''}</Banner>}
        <div ref={bodyRef}>
          <strong>Assam tea, 250 g</strong>
          <p>Malty, strong, picked in the second flush. Good with milk.</p>
          <button type="button" onClick={buy}>{cart ? `In your basket: ${cart}` : 'Add to basket'}</button>
        </div>
      </Page>

      <Scores aria-live="polite">
        {score('lcp', 'Biggest thing shown (LCP)', 2500, (v) => `${(v / 1000).toFixed(1)} s`, 'Load the page')}
        {score('inp', 'Slowest reaction (INP)', 200, (v) => `${Math.round(v)} ms`, 'Press the button')}
        {score('cls', 'Things that jumped (CLS)', 0.1, (v) => v.toFixed(2), 'Load the page')}
      </Scores>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default VitalsLab;
