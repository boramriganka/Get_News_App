import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Btn, Range, Row } from '../interactives/kit';
import { PACE, STRIDE, clockText, pose, rounded, stepAt, stretched, wayOf, workedMs } from '../../../explainers/stories/walk';
import { drawWalker, sharp } from './figure';
import { still, useFrames } from './useFrames';
import Ink from './Ink';
import SpinningTop from './SpinningTop';

export const Stage = styled.canvas`
  display: block;
  width: 100%;
  height: ${({ $h }) => $h || 'clamp(220px, 34vw, 380px)'};
`;

const Say = styled.p`
  min-height: 1.5em;
  font: 400 clamp(17px, 1.4vw, 20px)/1.5 var(--font-read);
`;

const Tools = styled.div`
  display: grid;
  gap: 14px;
  padding-top: 18px;
`;

const base = '/stories/timers/';

/* ---------- The foot ---------- */

const Foot = () => {
  const ref = useRef(null);
  const [slip, setSlip] = useState(0.35);
  const at = useRef(0);
  const marks = useRef([]);
  useFrames(ref, (dt) => {
    const { g, w, h } = sharp(ref.current);
    const scale = h / 2.25;
    const ground = h * 0.86;
    if (!still()) at.current += dt * PACE;
    const v = at.current;
    const x = w * 0.46;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#2a2620';
    g.fillRect(0, ground, w, h - ground);
    g.fillStyle = '#4b4438';
    for (let k = Math.floor(v - 5); k < v + 6; k += 0.5) g.fillRect(x + (k - v) * scale, ground + 6, 2, 9);
    // where each foot was while it was down: a dot if it stood still, a smear if it did not
    const p = pose(v, { slip });
    p.legs.forEach((leg, i) => {
      const last = marks.current.filter((m) => m.i === i).pop();
      if (leg.down) { if (last && last.on) last.to = leg.p[0]; else marks.current.push({ i, from: leg.p[0], to: leg.p[0], on: true }); } else if (last) last.on = false;
    });
    marks.current = marks.current.filter((m) => m.to > v - 6);
    marks.current.forEach((m) => {
      g.strokeStyle = slip > 0.02 ? '#e8765a' : '#7fc2a5';
      g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
      g.moveTo(x + (m.from - v) * scale, ground + 25); g.lineTo(x + (m.to - v) * scale + 0.1, ground + 25); g.stroke();
    });
    drawWalker(g, v, x, ground, scale, { slip, t: v });
  });
  const cm = Math.round(slip * 0.62 * 0.62 * 2 * STRIDE * 100);
  return (
    <>
      <Stage ref={ref} role="img" aria-label="Somebody walking, with marks on the ground under each foot" />
      <Tools>
        <Row>
          <span>How much the feet slide</span>
          <Range min="0" max="0.6" step="0.05" value={slip} onChange={(e) => { marks.current = []; setSlip(Number(e.target.value)); }} aria-label="How far a foot slides while it is on the ground" />
        </Row>
        <Say aria-live="polite">{cm > 0 ? `Each foot slides about ${cm} cm while it should be standing still. The smears show how far.` : 'No sliding. Each foot stays where it was put down until he lifts it.'}</Say>
      </Tools>
    </>
  );
};

/* ---------- The length ---------- */

const Length = () => {
  const ref = useRef(null);
  const [minutes, setMinutes] = useState(120);
  const [stretch, setStretch] = useState(true);
  const at = useRef(0);
  const pace = stretch ? stretched(minutes) : PACE;
  useFrames(ref, (dt, t) => {
    const { g, w, h } = sharp(ref.current);
    const scale = h / 2.7;
    const ground = h * 0.80;
    if (!still()) at.current += dt * pace;
    const v = at.current;
    const x = w * 0.3;
    g.clearRect(0, 0, w, h);
    const far = g.createLinearGradient(0, 0, 0, ground);
    far.addColorStop(0, '#26364a'); far.addColorStop(1, '#c98a62');
    g.fillStyle = far; g.fillRect(0, 0, w, ground);
    [[0.16, 0.30, '#3d4a5a', 0.10], [0.42, 0.18, '#2f3b40', 0.24]].forEach(([much, high, colour, close]) => {
      g.fillStyle = colour; g.beginPath(); g.moveTo(0, ground);
      for (let i = 0; i <= w; i += 6) { const u = i / scale + v * close + much * 40; g.lineTo(i, ground - h * high * (0.55 + 0.3 * Math.sin(u * 0.9) + 0.18 * Math.sin(u * 2.3 + 1))); }
      g.lineTo(w, ground); g.fill();
    });
    g.fillStyle = '#4d5436'; g.fillRect(0, ground, w, h - ground);
    g.fillStyle = '#6b6a43';
    for (let k = Math.floor((v - 3) * 2) / 2; k < v + w / scale; k += 0.5) { const n = Math.sin(k * 91.7) * 0.5 + 0.5; g.fillRect(x + (k - v + n * 0.3) * scale, ground - 5 - n * 9, 2, 6 + n * 9); }
    drawWalker(g, v, x, ground + 3, scale, { t });
  });
  const km = (stretch ? wayOf(5) : wayOf(minutes)) / 1000;
  return (
    <>
      <Stage ref={ref} role="img" aria-label={`Somebody walking at ${pace.toFixed(2)} metres a second`} />
      <Tools>
        <Row role="group" aria-label="How long the session is">
          <span>A session of</span>
          {[[5, '5 min'], [25, '25 min'], [120, '2 hours']].map(([m, label]) => <Btn key={m} type="button" $on={minutes === m} aria-pressed={minutes === m} onClick={() => setMinutes(m)}>{label}</Btn>)}
        </Row>
        <Row role="group" aria-label="How the walk fits the session">
          <span>Make it fit by</span>
          <Btn type="button" $on={stretch} aria-pressed={stretch} onClick={() => setStretch(true)}>slowing him down</Btn>
          <Btn type="button" $on={!stretch} aria-pressed={!stretch} onClick={() => setStretch(false)}>giving him more road</Btn>
        </Row>
        <Say aria-live="polite">{(pace * 100).toFixed(0)} cm a second, over {km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}. {stretch ? (minutes === 5 ? 'Fine for five minutes.' : minutes === 25 ? 'That’s far too slow to look like walking.' : 'You can barely see him move.') : 'That’s a normal walking speed, whatever the session.'}</Say>
      </Tools>
    </>
  );
};

/* ---------- The clock ---------- */

const Clocks = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  > div { padding: 18px 20px; background: ${({ theme }) => theme.surface}; }
  small { font: 480 15px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  strong { display: block; font: 300 clamp(44px, 9vw, 104px)/1.05 var(--font-serif); letter-spacing: -0.04em; font-variant-numeric: tabular-nums lining-nums; }
  [data-wrong='true'] { color: ${({ theme }) => theme.accent}; }
`;

const LONG = 25 * 60;
const Clock = () => {
  const [counted, setCounted] = useState(LONG);
  const [now, setNow] = useState(0);
  const [said, setSaid] = useState(null);
  const asleep = useRef(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const id = setInterval(() => { setCounted((c) => Math.max(0, c - 1)); setNow((n) => n + 1); }, 1000);
    return () => clearInterval(id);
  }, []);

  const close = () => { asleep.current = 40 * 60; setNow((n) => n + 40 * 60); setGone(true); };
  const left = Math.max(0, LONG - now);
  const worked = workedMs([[0, Math.min(LONG, now)]]) / 60;
  return (
    <>
      <Clocks>
        <div><small>Subtracts one every second</small><strong data-wrong={gone}>{clockText(counted)}</strong></div>
        <div><small>Stores the end time</small><strong>{clockText(left)}</strong></div>
      </Clocks>
      <Tools>
        <Row>
          {!gone && <Btn type="button" $on onClick={close}>Shut the laptop for 40 minutes</Btn>}
          {gone && <Btn type="button" onClick={() => { setGone(false); setSaid(null); setNow(0); setCounted(LONG); }}>Start over</Btn>}
        </Row>
        <Say aria-live="polite">
          {!gone && 'Both show the same time while the page is awake.'}
          {gone && said === null && 'The left one stopped while the laptop was asleep and still shows almost 25 minutes. The right one can tell the session is over, but not whether you were working, so it asks.'}
          {gone && said === true && `Logged as ${Math.round(worked)} minutes, although the laptop was shut for 40.`}
          {gone && said === false && 'Then the session isn’t logged.'}
        </Say>
        {gone && said === null && (
          <Row role="group" aria-label="Did you work through it?">
            <span>It ended while you were away. Did you work through it?</span>
            <Btn type="button" onClick={() => setSaid(true)}>Yes</Btn>
            <Btn type="button" onClick={() => setSaid(false)}>No</Btn>
          </Row>
        )}
      </Tools>
    </>
  );
};

/* ---------- The steps in the snow ---------- */

const Steps = () => {
  const ref = useRef(null);
  const [height, setHeight] = useState(6000);
  const [fix, setFix] = useState(false);
  useEffect(() => {
    const draw = () => {
      const { g, w, h } = sharp(ref.current);
      g.fillStyle = '#17212e'; g.fillRect(0, 0, w, h);
      const span = 60; // metres from the lower to the upper edge
      const real = (i) => { const u = (i / w) * 6.2; return height + span * (0.16 + 0.30 * Math.sin(u * 0.75 + 0.35) ** 2 + 0.07 * Math.sin(u * 2.1) + 0.045 * u); };
      const y = (m) => h - ((m - height) / span) * h * 0.92 - h * 0.04;
      const light = g.createLinearGradient(0, 0, w, h);
      light.addColorStop(0, '#f4f7fb'); light.addColorStop(1, '#8fa6c2');
      g.fillStyle = light; g.beginPath(); g.moveTo(0, h);
      let before = null;
      const risers = [];
      for (let i = 0; i <= w; i += 1) { const m = fix ? real(i) : rounded(real(i)); if (before !== null && Math.abs(m - before) > 0.4) risers.push([i, before, m]); g.lineTo(i, y(m)); before = m; }
      g.lineTo(w, h); g.fill();
      g.strokeStyle = 'rgba(38,58,86,.75)'; g.lineWidth = 2;
      risers.forEach(([i, a, b]) => { g.beginPath(); g.moveTo(i, y(a)); g.lineTo(i, y(b)); g.stroke(); });
      const s = (h * 0.92) / span;
      const x = w * 0.62;
      drawWalker(g, 0.3, x, y(fix ? real(x) : rounded(real(x))) + 1, Math.max(s * 1.0, 16), { go: 1 });
    };
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [height, fix]);
  const step = stepAt(height + 20);
  return (
    <>
      <Stage ref={ref} role="img" aria-label={fix ? 'A smooth slope of snow' : `A slope of snow with steps of ${step} metres`} />
      <Tools>
        <Row>
          <span>Height above the sea</span>
          <Range min="300" max="8400" step="100" value={height} onChange={(e) => setHeight(Number(e.target.value))} aria-label="Height above the sea in metres" />
          <output>{height.toLocaleString('en-US')} m</output>
        </Row>
        <Row role="group" aria-label="How the heights are blended">
          <span>Heights blended by</span>
          <Btn type="button" $on={!fix} aria-pressed={!fix} onClick={() => setFix(false)}>the chip, in 16 bits</Btn>
          <Btn type="button" $on={fix} aria-pressed={fix} onClick={() => setFix(true)}>the shader, in 32 bits</Btn>
        </Row>
        <Say aria-live="polite">{fix ? 'Blended in 32 bits, the slope is smooth.' : `At this height a 16-bit number can’t hold anything between two steps. Each is ${step >= 1 ? `${step} m` : `${Math.round(step * 100)} cm`} high.`}</Say>
      </Tools>
    </>
  );
};

/* ---------- The mist ---------- */

const Glass = styled.div`
  position: relative;
  overflow: hidden;
  background: #0d1416;
  img { display: block; width: 100%; height: auto; }
  img + img { position: absolute; inset: 0; height: 100%; }
`;

const Mist = () => {
  const [much, setMuch] = useState(100);
  const [asked, setAsked] = useState(false);
  return (
    <>
      <Glass>
        <img src={`${base}touch.webp`} width="894" height="514" loading="lazy" alt="Something very large, seen through lit fog. The end of one limb is open on the glass like a star, and a woman holds up her hand beside it." />
        <img src={`${base}touch.webp`} alt="" loading="lazy" style={{ filter: `blur(${much * 0.16}px) brightness(${1 + much * 0.0022}) contrast(${1 - much * 0.0035})`, opacity: much ? 1 : 0, maskImage: 'linear-gradient(#000 40%, #0008 75%, #0000)', WebkitMaskImage: 'linear-gradient(#000 40%, #0008 75%, #0000)', transform: 'scale(1.04)' }} />
      </Glass>
      <Tools>
        <Row>
          <span>Mist</span>
          <Range min="0" max="100" value={much} onChange={(e) => setMuch(Number(e.target.value))} aria-label="How much mist there is, in percent" />
          <output>{much}%</output>
          <Btn type="button" onClick={() => setAsked(true)}>That much</Btn>
        </Row>
        <Say aria-live="polite">{!asked ? 'Set it to where you think it looks best, then compare.' : `You chose ${much} percent. I asked for it to be cut down to 30.`}</Say>
      </Tools>
    </>
  );
};

/* ---------- The first second ---------- */

const Phones = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  small { display: block; margin-bottom: 8px; font: 480 15px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  div > span { display: block; aspect-ratio: 16 / 10; overflow: hidden; background: #000; }
  img { display: block; width: 100%; height: 100%; object-fit: cover; transition: filter 0.7s, opacity 0.4s; }
`;

const Wait = () => {
  const [t, setT] = useState(null);
  useEffect(() => {
    if (t === null || t >= 10.6) return undefined;
    const id = setTimeout(() => setT((x) => x + 0.1), 100);
    return () => clearTimeout(id);
  }, [t]);
  const shows = (soft, sharpAt) => ({ opacity: t !== null && t >= soft ? 1 : 0, filter: t >= sharpAt ? 'none' : 'blur(5px)' });
  return (
    <>
      <Phones>
        <div><small>Before</small><span><img src={`${base}stairs.webp`} alt="" style={shows(10, 10)} /></span></div>
        <div><small>After</small><span><img src={`${base}stairs.webp`} alt="" style={shows(1, 5.8)} /></span></div>
      </Phones>
      <Tools>
        <Row>
          <Btn type="button" $on={t === null || t >= 10.6} disabled={t !== null && t < 10.6} onClick={() => setT(0)}>Open Focus on a slow phone</Btn>
          <output>{t === null ? '' : `${Math.min(10, t).toFixed(1)} s`}</output>
        </Row>
        <Say aria-live="polite">{t === null ? 'The old version on the left and the new one on the right, at the speed they were measured.' : t < 1 ? 'Nothing on either one yet.' : t < 5.8 ? 'The new version is showing its blurred picture.' : t < 10 ? 'The live scene is running on the right. The old version is still black.' : 'The old version is ready after about ten seconds.'}</Say>
      </Tools>
    </>
  );
};

/* ---------- One whole session, by hand ---------- */

const Film = styled.div`
  position: relative;
  aspect-ratio: 895 / 501;
  background: #111;
  overflow: hidden;
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
`;

const REELS = {
  valley: { shots: ['Fog, and a hut with grass on the roof.', 'He has the pack on. It is nearly as tall as he is.', 'Rain. Black sand further down.', 'The valley opens. Somewhere there is a river to wade.', 'Past the waterfall. The sky gives way.', 'Evening, on the ridge. From here he can see the houses.'], label: 'How far the session is' },
  everest: { shots: ['Base Camp, before it is light.', 'The icefall. Everything here leans.', 'The Western Cwm, noon. So bright it hurts.', 'The Lhotse Face, on the rope, while the sun goes.', 'The South Col at night. One lamp.', 'The last ridge, and the sun comes up over the clouds.'], label: 'How far the climb is' },
};

const Reel = ({ of }) => {
  const [at, setAt] = useState(0);
  const { shots, label } = REELS[of];
  const f = (at / 100) * (shots.length - 1);
  const i = Math.min(shots.length - 1, Math.round(f));
  return (
    <>
      <Film>
        {shots.map((s, k) => <img key={s} src={`${base}${of}-${k + 1}.webp`} alt={k === i ? s : ''} loading="lazy" style={{ opacity: Math.max(0, Math.min(1, 1.5 - Math.abs(f - k) * 2)), zIndex: k === i ? 1 : 0 }} />)}
      </Film>
      <Tools>
        <Row><span>{label}</span><Range min="0" max="100" value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label={label} /><output>{at}%</output></Row>
        <Say aria-live="polite">{shots[i]}</Say>
      </Tools>
    </>
  );
};

/* ---------- The break ---------- */

const Rest = () => {
  const ref = useRef(null);
  const [resting, setResting] = useState(false);
  const me = useRef({ v: 0, go: 0, sit: 0, wet: 1, to: 0 });
  const drops = useRef(null);
  useFrames(ref, (dt, t) => {
    const { g, w, h } = sharp(ref.current);
    const m = me.current;
    const scale = h / 2.9;
    const ground = h * 0.84;
    const ease = (k, goal, pace) => { m[k] += (goal - m[k]) * Math.min(1, dt * pace); };
    // on a break he goes on for a few steps first, to where the ground is level
    const walking = resting && m.v < m.to;
    if (walking) m.v = Math.min(m.to, m.v + dt * PACE * 0.8 * Math.max(0.25, m.go));
    ease('go', walking ? 1 : 0, 4);
    ease('sit', resting && !walking ? 1 : 0, 1.4);
    ease('wet', resting && !walking ? 0 : 1, 0.5);
    if (still()) { m.v = m.to; m.go = 0; m.sit = resting ? 1 : 0; m.wet = resting ? 0 : 1; }
    const dry = 1 - m.wet;
    const sky = g.createLinearGradient(0, 0, 0, ground);
    sky.addColorStop(0, `rgb(${52 + 52 * dry},${62 + 58 * dry},${70 + 58 * dry})`);
    sky.addColorStop(1, `rgb(${104 + 118 * dry},${116 + 76 * dry},${118 + 26 * dry})`);
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    [[0.34, 58, 1.1], [0.20, 44, 2.3]].forEach(([high, c, n], k) => {
      g.fillStyle = `rgb(${c + 18 * dry},${c + 14 + 16 * dry},${c + 14})`; g.beginPath(); g.moveTo(0, ground);
      for (let i = 0; i <= w; i += 8) g.lineTo(i, ground - h * high * (0.6 + 0.3 * Math.sin((i / w) * 5 * n + k * 2) + 0.14 * Math.sin((i / w) * 13 * n)));
      g.lineTo(w, ground); g.fill();
    });
    g.fillStyle = `rgb(${46 + 22 * dry},${58 + 26 * dry},${38 + 8 * dry})`; g.fillRect(0, ground, w, h - ground);
    const x = w * 0.40 + (m.v - m.to) * scale;
    if (m.sit > 0.6) {
      // a small stove, with a pot on it
      const [a, b] = [x + 0.98 * scale, ground];
      const glow = g.createRadialGradient(a, b - 0.1 * scale, 0, a, b - 0.1 * scale, scale);
      glow.addColorStop(0, `rgba(255,176,84,${0.42 * (m.sit - 0.6) * (2.3 + 0.2 * Math.sin(t * 9))})`); glow.addColorStop(1, 'rgba(255,176,84,0)');
      g.fillStyle = glow; g.fillRect(a - scale, b - 1.1 * scale, 2 * scale, 2 * scale);
      g.fillStyle = '#33302c'; g.fillRect(a - 0.10 * scale, b - 0.12 * scale, 0.20 * scale, 0.12 * scale);
      g.fillStyle = '#8c8a86'; g.fillRect(a - 0.09 * scale, b - 0.27 * scale, 0.18 * scale, 0.14 * scale);
    }
    drawWalker(g, m.v, x, ground + 2, scale, { go: m.go, sit: m.sit, t });
    if (!drops.current) drops.current = Array.from({ length: 170 }, (_, i) => [(i * 0.618) % 1, (i * 0.381) % 1, 0.7 + ((i * 0.27) % 1) * 0.6]);
    g.strokeStyle = `rgba(214,226,232,${0.42 * m.wet})`; g.lineWidth = 1.2; g.beginPath();
    drops.current.forEach(([a, b, fast]) => { const y = ((b + (still() ? 0 : t * 1.5 * fast)) % 1) * h; const dx = a * w - (y / h) * 14; g.moveTo(dx, y); g.lineTo(dx - 3, y + 13 * fast); });
    g.stroke();
  });
  const press = () => { const m = me.current; if (!resting) m.to = m.v + 1.9; setResting(!resting); };
  return (
    <>
      <Stage ref={ref} role="img" aria-label={resting ? 'He sits with a cup in his hands beside a small stove. The rain has stopped.' : 'He stands in the rain with his pack on.'} />
      <Tools>
        <Row><Btn type="button" $on={!resting} aria-pressed={resting} onClick={press}>{resting ? 'Go on' : 'Take a break'}</Btn></Row>
        <Say aria-live="polite">{resting ? 'What he does on a break now.' : 'What a break looked like before.'}</Say>
      </Tools>
    </>
  );
};

/* ---------- The same sentence ---------- */

const KINDS = [['deep-work', 'deep work'], ['learning', 'learning'], ['meetings', 'meetings'], ['rest', 'rest']];
const Sentence = () => {
  const [minutes, setMinutes] = useState(25);
  const [kind, setKind] = useState('deep-work');
  const [start] = useState(() => new Date(2026, 11, 24, 6, 40).getTime());
  const [p, setP] = useState(0.4);
  const [writing, setWriting] = useState(false);
  useEffect(() => {
    if (!writing) return undefined;
    const id = setInterval(() => setP((x) => { if (x >= 1) { setWriting(false); return 1; } return Math.min(1, x + 0.004); }), 40);
    return () => clearInterval(id);
  }, [writing]);
  return (
    <>
      <Ink session={{ start, minutes, kind }} p={p} label={`A ring of ink, ${Math.round(p * 100)} percent written`} />
      <Tools>
        <Row role="group" aria-label="How long the session was">
          <span>It lasted</span>
          {[10, 25, 60, 120].map((m) => <Btn key={m} type="button" $on={minutes === m} aria-pressed={minutes === m} onClick={() => setMinutes(m)}>{m} min</Btn>)}
        </Row>
        <Row role="group" aria-label="What it was for">
          <span>It was for</span>
          {KINDS.map(([id, label]) => <Btn key={id} type="button" $on={kind === id} aria-pressed={kind === id} onClick={() => setKind(id)}>{label}</Btn>)}
        </Row>
        <Row>
          <span>How far</span>
          <Range min="0" max="1" step="0.01" value={p} onChange={(e) => { setWriting(false); setP(Number(e.target.value)); }} aria-label="How much of the session is over" />
          <Btn type="button" onClick={() => { setP(0); setWriting(true); }}>Write it</Btn>
        </Row>
      </Tools>
    </>
  );
};

const Valley = () => <Reel of="valley" />;
const Everest = () => <Reel of="everest" />;

export const PIECES = { Foot, Length, Clock, Steps, Mist, Wait, Valley, Everest, Rest, Sentence, SpinningTop };
