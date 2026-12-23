import React, { useState } from 'react';
import styled from 'styled-components';
import { OUTAGE, TRAFFIC, pages } from '../../../explainers/models/llm';
import { Caption, Label, Range, Row, Stack } from './kit';

const Chart = styled.svg`
  width: 100%;
  height: auto;
  display: block;
  background: ${({ theme }) => theme.surface};
`;

const W = 864;
const H = 220;
const y = (v) => H - 10 - ((v - 350) / 1250) * (H - 20);
const line = (key) => TRAFFIC.map((p, i) => `${i ? 'L' : 'M'}${i * 3} ${y(p[key]).toFixed(1)}`).join('');
const EXPECTED = line('expected');
const ACTUAL = line('actual');

const NOTE = {
  simple: 'The dips are hiccups that fix themselves. The shaded part is a real outage. Tune the alarm so it wakes someone once, for the right reason.',
  dev: 'Two knobs. How far below the forecast counts as strange, and how long it must last. The second removes blips, and costs you detection time.',
  interview: 'There is no free setting. Say which mistake is worse for this service, then choose. A payment system and a recommendations widget should not share a threshold.',
};

const PagerLab = ({ mode = 'simple' }) => {
  const [sigmas, setSigmas] = useState(2);
  const [hold, setHold] = useState(1);
  const r = pages(sigmas, hold);

  return (
    <Stack>
      <Row>
        <span>How strange is strange</span>
        <Range min="1.5" max="10" step="0.5" value={sigmas} onChange={(e) => setSigmas(Number(e.target.value))} aria-label="Distance from the forecast" aria-valuetext={`${sigmas} times normal noise`} />
        <output>{sigmas}× normal noise</output>
      </Row>
      <Row>
        <span>For how long</span>
        <Range min="1" max="12" value={hold} onChange={(e) => setHold(Number(e.target.value))} aria-label="Minutes it must last" aria-valuetext={`${hold * 5} minutes`} />
        <output>{hold * 5} min</output>
      </Row>
      <Chart viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Requests over one day. ${r.all.length} pages sent.`}>
        <rect x={OUTAGE[0] * 3} width={(OUTAGE[1] - OUTAGE[0]) * 3} y="0" height={H} fill="#e8765a" opacity="0.18" />
        <path d={EXPECTED} fill="none" stroke="#79725f" strokeWidth="2" strokeDasharray="6 5" />
        <path d={ACTUAL} fill="none" stroke="#f1ece2" strokeWidth="1.5" />
        {r.all.map((i) => <path key={i} d={`M${i * 3} 0V${H}`} stroke="#e9b949" strokeWidth="3" />)}
      </Chart>
      <Label aria-live="polite">
        {r.falseAlarms} false {r.falseAlarms === 1 ? 'alarm' : 'alarms'}. {r.delay === null ? 'The outage was missed.' : `The outage was noticed after ${r.delay} minutes.`}
      </Label>
      <Caption>{NOTE[mode]}</Caption>
      <Label>One invented day. White is real traffic, the dashed line is the forecast, yellow is a phone ringing.</Label>
    </Stack>
  );
};

export default PagerLab;
