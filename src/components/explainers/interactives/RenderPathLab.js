import React, { useState } from 'react';
import styled from 'styled-components';
import { loadPage } from '../../../explainers/models/renderPath';
import { Btn, Caption, Code, Label, Range, Row, Stack } from './kit';

const Chart = styled.div`
  display: grid;
  gap: 8px;
  position: relative;
`;

const Lane = styled.div`
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr);
  gap: 12px;
  align-items: center;

  > div { position: relative; height: 24px; background: ${({ theme }) => theme.surface}; }

  @media (max-width: 600px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
    > div { height: 18px; }
  }
`;

const Bar = styled.i.withConfig({ shouldForwardProp: (p) => !p.startsWith('$') })`
  position: absolute;
  top: 0;
  bottom: 0;
  min-width: 3px;
  background: ${({ theme, $kind }) => ({ net: theme.borderStrong, work: theme.textSecondary, run: '#e9b949', paint: theme.accent }[$kind])};
  transition: left 0.3s var(--out), width 0.3s var(--out);
`;

const Big = styled.output`
  font: 400 clamp(26px, 3vw, 40px)/1.1 var(--font-serif);
  b { color: ${({ theme }) => theme.accent}; font-weight: inherit; font-variant-numeric: tabular-nums; }
`;

const LANES = [
  ['css', 'Fetch styles', 'net'],
  ['download', 'Fetch script', 'net'],
  ['parse', 'Read the HTML', 'work'],
  ['run', 'Run the script', 'run'],
  ['paint', 'First paint', 'paint'],
];

const SCALE = 1100;

const NOTE = {
  simple: {
    plain: 'The browser stops reading the page until the script has arrived and run. Everyone waits.',
    defer: 'The script is fetched on the side and runs after the page has been read.',
    async: 'The script is fetched on the side and runs the moment it lands, wherever the browser had got to.',
  },
  dev: {
    plain: 'Parser-blocking, and it also waits for the stylesheet above it, because it might read a computed style.',
    defer: 'Runs in document order after parsing, just before DOMContentLoaded.',
    async: 'No order guaranteed. Make the script arrive early and it interrupts the parser.',
  },
  interview: {
    plain: 'Two different kinds of blocking: the script blocks the parser, the stylesheet blocks the script and the paint.',
    defer: 'Deferring removed the parser block. What limits first paint now? Change the stylesheet and see.',
    async: 'Async and defer paint at the same time here. They differ in when they run and in what order.',
  },
};

const RenderPathLab = ({ mode = 'simple' }) => {
  const [script, setScript] = useState('plain');
  const [css, setCss] = useState('external');
  const [scriptTime, setScriptTime] = useState(260);
  const { lanes, firstPaint } = loadPage({ script, css, scriptTime });

  return (
    <Stack>
      <Code tabIndex={0}>
        {`${css === 'inline' ? '<style>/* just what the first screen needs */</style>' : '<link rel="stylesheet" href="site.css">'}\n<script${script === 'plain' ? '' : ` ${script}`} src="app.js"></script>`}
      </Code>
      <Row role="group" aria-label="Script loading">
        <span>Script</span>
        {['plain', 'defer', 'async'].map((s) => <Btn key={s} type="button" $on={script === s} aria-pressed={script === s} onClick={() => setScript(s)}>{s}</Btn>)}
      </Row>
      <Row role="group" aria-label="Stylesheet">
        <span>Styles</span>
        <Btn type="button" $on={css === 'external'} aria-pressed={css === 'external'} onClick={() => setCss('external')}>separate file</Btn>
        <Btn type="button" $on={css === 'inline'} aria-pressed={css === 'inline'} onClick={() => setCss('inline')}>first screen inlined</Btn>
      </Row>
      <Row>
        <span>Script takes</span>
        <Range min="20" max="600" step="20" value={scriptTime} onChange={(e) => setScriptTime(Number(e.target.value))} aria-label="Script download time in milliseconds" />
        <output>{scriptTime} ms to arrive</output>
      </Row>

      <Big aria-live="polite">Something on screen after <b>{firstPaint} ms</b></Big>
      <Chart aria-hidden="true">
        {LANES.map(([key, name, kind]) => (
          <Lane key={key}>
            <Label>{name}</Label>
            <div>
              {lanes[key].map(([s, e], i) => (
                <Bar key={i} $kind={kind} style={{ left: `${(s / SCALE) * 100}%`, width: `${((e - s) / SCALE) * 100}%` }} />
              ))}
            </div>
          </Lane>
        ))}
      </Chart>
      <Caption>{NOTE[mode][script]}</Caption>
      <Label>A simplified model: the order of events follows the HTML spec, the times are invented.</Label>
    </Stack>
  );
};

export default RenderPathLab;
