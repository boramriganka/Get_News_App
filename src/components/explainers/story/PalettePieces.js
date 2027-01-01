import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { closest, contrast, fromOklch, grow, isHex, nearestLightness, oklch, seenBy, sixFrom, sixHues } from '../../../explainers/models/colour';
import { Btn, Range, Row } from '../interactives/kit';

const BRANDS = ['#ffe400', '#e4572e', '#1d4ed8', '#9ae6b4'];

const Pick = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  font: 460 15px/1.3 var(--font-sans);

  button { width: 44px; height: 44px; padding: 0; border: 2px solid transparent; outline-offset: 3px; cursor: pointer; }
  button[aria-pressed='true'] { border-color: #16140f; box-shadow: 0 0 0 2px #f1ece2; }
  input { width: 7.4em; height: 44px; padding: 0 12px; border: 1px solid ${({ theme }) => theme.borderStrong}; background: transparent; color: inherit; font: 500 16px/1 var(--font-mono); }
  input[aria-invalid='true'] { border-color: ${({ theme }) => theme.accent}; }
`;

const Brand = ({ value, onChange }) => {
  const [typed, setTyped] = useState(value);
  const type = (t) => { setTyped(t); if (isHex(t)) onChange(`#${t.replace('#', '').toLowerCase()}`); };
  return (
    <Pick role="group" aria-label="Brand colour">
      <span>Brand colour</span>
      {BRANDS.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={c === value} style={{ background: c }} onClick={() => { setTyped(c); onChange(c); }} />)}
      <input value={typed} aria-label="Your own, as a hex value" aria-invalid={!isHex(typed)} spellCheck={false} maxLength={7} onChange={(e) => type(e.target.value)} />
    </Pick>
  );
};

const Say = styled.p`
  min-height: 3em;
  max-width: 62ch;
  margin-top: 16px;
  font: 400 clamp(18px, 1.4vw, 20px)/1.5 var(--font-read);
  code { font: 0.86em/1.4 var(--font-mono); }
`;

/* ---------- Finding a lightness ---------- */

const Sheet = styled.div`
  padding: clamp(22px, 4vw, 52px);
  background: #ffffff;
  font: 460 clamp(24px, 3.6vw, 48px)/1.2 var(--font-sans);
  letter-spacing: -0.02em;
  span { text-decoration: underline; text-decoration-thickness: 0.06em; text-underline-offset: 0.16em; }
`;

const Strip = styled.div`
  position: relative;
  display: flex;
  height: 52px;
  margin-top: 18px;
  i { flex: 1; }
  b { position: absolute; top: -5px; bottom: -5px; width: 4px; margin-left: -2px; background: #ffffff; box-shadow: 0 0 0 2px #16140f; }
`;
const Reads = styled.div`
  display: flex;
  height: 7px;
  margin-top: 9px;
  i { flex: 1; }
  i[data-ok='true'] { background: #7fc2a5; }
`;

const CELLS = Array.from({ length: 100 }, (_, i) => (i + 0.5) / 100);

const Fit = () => {
  const [brand, setBrand] = useState(BRANDS[0]);
  const own = oklch(brand);
  const [l, setL] = useState(own.l);
  const now = Math.abs(l - own.l) < 0.0026 ? brand : fromOklch(l, own.c, own.h);
  const ratio = contrast(now, '#ffffff');
  const cells = useMemo(() => { const { c, h } = oklch(brand); return CELLS.map((x) => { const hex = fromOklch(x, c, h); return { hex, ok: contrast(hex, '#ffffff') >= 4.5 }; }); }, [brand]);
  const nearest = nearestLightness(brand, (c) => contrast(c, '#ffffff') >= 4.5);
  return (
    <>
      <Brand value={brand} onChange={(c) => { setBrand(c); setL(oklch(c).l); }} />
      <Sheet><span style={{ color: now }}>Read the terms</span></Sheet>
      <Strip aria-hidden="true">{cells.map((c, i) => <i key={i} style={{ background: c.hex }} />)}<b style={{ left: `${l * 100}%` }} /></Strip>
      <Reads aria-hidden="true">{cells.map((c, i) => <i key={i} data-ok={c.ok} />)}</Reads>
      <Row style={{ marginTop: 16 }}>
        <span>Lightness</span>
        <Range min="0" max="1" step="0.005" value={l} onChange={(e) => setL(Number(e.target.value))} aria-label="Lightness" />
        <output>{Math.round(l * 100)}%</output>
        <Btn type="button" $on onClick={() => setL(oklch(nearest).l)}>Find the nearest that reads</Btn>
      </Row>
      <Say aria-live="polite"><code>{now}</code> on white is {ratio.toFixed(2)} to 1, {ratio >= 4.5 ? 'which can be read.' : 'and it needs 4.5.'} The green line marks every lightness that would do.</Say>
    </>
  );
};

/* ---------- What grows out of it ---------- */

const Sides = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  @media (max-width: 700px) { grid-template-columns: minmax(0, 1fr); }
`;

const Mini = styled.div.withConfig({ shouldForwardProp: (p) => !p.startsWith('$') })`
  padding: clamp(18px, 2.4vw, 30px);
  background: ${({ $t }) => $t.page};
  color: ${({ $t }) => $t.ink};
  font: 440 16px/1.5 var(--font-sans);

  > div { padding: 20px; background: ${({ $t }) => $t.raised}; border: 1px solid ${({ $t }) => $t.line}; }
  strong { display: block; font: 560 21px/1.25 var(--font-sans); }
  p { margin: 6px 0 16px; color: ${({ $t }) => $t.inkSoft}; }
  u { color: ${({ $t }) => $t.link}; text-underline-offset: 3px; }
  small { display: inline-block; margin-bottom: 12px; padding: 4px 10px; background: ${({ $t }) => $t.soft}; color: ${({ $t }) => $t.link}; font: 560 14px/1.4 var(--font-sans); }
  button { min-height: 46px; margin-right: 18px; padding: 0 20px; border: 1.5px solid ${({ $t }) => $t.edge}; background: ${({ $t }) => $t.button}; color: ${({ $t }) => $t.label}; font: 600 16px/1 var(--font-sans); cursor: pointer; }
  button:hover { background: ${({ $t }) => $t.hover}; }
  button:active { background: ${({ $t }) => $t.pressed}; }
`;

const Table = styled.table`
  width: 100%;
  margin-top: 18px;
  border-collapse: collapse;
  font: 440 15px/1.4 var(--font-sans);
  th, td { padding: 9px 12px 9px 0; border-top: 1px solid ${({ theme }) => theme.border}; text-align: left; font-weight: 440; }
  thead th { color: ${({ theme }) => theme.textSecondary}; border-top: 0; }
  td { font-family: var(--font-mono); white-space: nowrap; }
  i { display: inline-block; width: 15px; height: 15px; margin-right: 9px; vertical-align: -2px; box-shadow: 0 0 0 1px rgba(241, 236, 226, 0.35); }
  @media (max-width: 480px) { font-size: 14px; td { font-size: 13px; } }
`;

const PARTS = [['button', 'Button'], ['hover', 'Pointer on it'], ['pressed', 'Pressed'], ['edge', 'Its outline, icons'], ['link', 'Links and tags']];

const Grown = () => {
  const [brand, setBrand] = useState(BRANDS[0]);
  const [light, dark] = useMemo(() => [grow(brand, false), grow(brand, true)], [brand]);
  const cell = (t, k) => <td><i style={{ background: t[k] }} />{t[k] === brand ? 'yours' : t[k]}</td>;
  return (
    <>
      <Brand value={brand} onChange={setBrand} />
      <Sides>
        {[['Light', light], ['Dark', dark]].map(([name, t]) => (
          <Mini key={name} $t={t} role="group" aria-label={`${name} version`}>
            <div>
              <small>New</small>
              <strong>Your invoice is ready</strong>
              <p>It’s due in 14 days.</p>
              <button type="button">Pay now</button>
              <u>See details</u>
            </div>
          </Mini>
        ))}
      </Sides>
      <Table>
        <thead><tr><th scope="col">Used for</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead>
        <tbody>{PARTS.map(([k, label]) => <tr key={k}><th scope="row">{label}</th>{cell(light, k)}{cell(dark, k)}</tr>)}</tbody>
      </Table>
    </>
  );
};

/* ---------- A chart through other eyes ---------- */

const VIEWS = [[null, 'Everybody'], ['deuteranopia', 'Can’t see green'], ['protanopia', 'Can’t see red'], ['tritanopia', 'Can’t see blue']];
const line = (n) => Array.from({ length: 13 }, (_, i) => {
  const y = 128 - n * 17 + Math.sin(i * 0.62 + n * 1.9) * 24 + (i * (n - 2.5)) * 2.1;
  return `${i ? 'L' : 'M'}${(i * 50).toFixed(0)} ${y.toFixed(1)}`;
}).join('');

const SeenAs = () => {
  const [eye, setEye] = useState(null);
  const [picked, setPicked] = useState(false);
  const six = useMemo(() => (picked ? sixFrom('#1d4ed8', '#ffffff') : sixHues('#1d4ed8')), [picked]);
  const gap = useMemo(() => closest(six), [six]);
  return (
    <>
      <svg viewBox="-12 -12 624 210" role="img" aria-label={`A chart with six lines, ${picked ? 'picked to stay apart' : 'with evenly spaced hues'}, as seen by ${VIEWS.find(([v]) => v === eye)[1].toLowerCase()}`} style={{ display: 'block', width: '100%', background: '#ffffff' }}>
        {six.map((c, n) => <path key={n} d={line(n)} fill="none" stroke={seenBy(c, eye)} strokeWidth="5" strokeLinejoin="round" />)}
      </svg>
      <Row role="group" aria-label="How the colours are chosen" style={{ marginTop: 18 }}>
        <span>Colours</span>
        <Btn type="button" $on={!picked} aria-pressed={!picked} onClick={() => setPicked(false)}>From the wheel</Btn>
        <Btn type="button" $on={picked} aria-pressed={picked} onClick={() => setPicked(true)}>Picked to stay apart</Btn>
      </Row>
      <Row role="group" aria-label="Who is looking" style={{ marginTop: 10 }}>
        <span>Seen by</span>
        {VIEWS.map(([v, label]) => <Btn key={label} type="button" $on={eye === v} aria-pressed={eye === v} onClick={() => setEye(v)}>{label}</Btn>)}
      </Row>
      <Say aria-live="polite">For whoever sees them worst, the two most alike are {gap.toFixed(1)} apart. CustomColors counts anything under 8 as too close.</Say>
    </>
  );
};

export const PALETTE_PIECES = { Fit, Grown, SeenAs };
