import React, { useState } from 'react';
import styled from 'styled-components';
import { HUMAN, JUDGES, agreement, difference } from '../../../explainers/models/llm';
import { Btn, Caption, Label, Range, Row, Stack } from './kit';

const Marks = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(38px, 1fr));
  gap: 6px;

  i { display: grid; gap: 3px; padding: 6px 0; text-align: center; font: 500 13px/1.2 var(--font-sans); border: 1px solid ${({ theme }) => theme.border}; }
  i[data-off='true'] { border-color: ${({ theme }) => theme.accent}; color: ${({ theme }) => theme.accent}; }
`;

const Interval = styled.div`
  position: relative;
  height: 34px;
  background: ${({ theme }) => theme.surface};

  i { position: absolute; top: 8px; height: 18px; background: ${({ theme }) => theme.borderStrong}; }
  i[data-sure='true'] { background: #7fc2a5; }
  b { position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; background: ${({ theme }) => theme.text}; }
`;

const SIZES = [50, 100, 200, 500, 1000, 2000, 5000];

const NOTE = {
  simple: 'Each box is one answer, marked by a person on top and by the AI judge below. The vague judge agrees most of the time, mainly because it says yes to nearly everything.',
  dev: 'Look at failures caught, not agreement. 80% agreement sounds fine until you see that four of seven bad answers got through.',
  interview: 'Report the two rates separately, because most answers pass and accuracy hides that. And put an interval on every comparison before anyone calls it an improvement.',
};

const pct = (n) => `${Math.round(n * 100)}%`;

const JudgeLab = ({ mode = 'simple' }) => {
  const [judge, setJudge] = useState('vague prompt');
  const [size, setSize] = useState(1);
  const a = agreement(HUMAN, JUDGES[judge]);
  const n = SIZES[size];
  const d = difference(0.7, 0.73, n);
  const at = (v) => `${50 + Math.max(-0.25, Math.min(0.25, v)) * 200}%`;

  return (
    <Stack>
      <Row role="group" aria-label="Judge">
        <span>Judge with a</span>
        {Object.keys(JUDGES).map((j) => <Btn key={j} type="button" $on={judge === j} aria-pressed={judge === j} onClick={() => setJudge(j)}>{j}</Btn>)}
      </Row>
      <Marks role="img" aria-label={`The judge disagrees with the person on ${a.fp + a.fn} of 20 answers`}>
        {HUMAN.map((h, i) => <i key={i} data-off={h !== JUDGES[judge][i]}><span>{h ? 'yes' : 'no'}</span><span>{JUDGES[judge][i] ? 'yes' : 'no'}</span></i>)}
      </Marks>
      <Label aria-live="polite">Agrees {pct(a.accuracy)} of the time. Catches {a.tn} of the {a.tn + a.fp} bad answers.</Label>
      <Caption>{NOTE[mode]}</Caption>

      <Row>
        <span>Your new prompt scores 73%, the old one 70%. Tested on</span>
        <Range min="0" max={SIZES.length - 1} value={size} onChange={(e) => setSize(Number(e.target.value))} aria-label="Number of test cases" aria-valuetext={`${n} cases`} />
        <output>{n} cases</output>
      </Row>
      <Interval aria-hidden="true">
        <i data-sure={d.low > 0} style={{ left: at(d.low), width: `calc(${at(d.high)} - ${at(d.low)})` }} />
        <b />
      </Interval>
      <Label aria-live="polite">
        The real change is probably between {(d.low * 100).toFixed(1)} and {(d.high * 100).toFixed(1)} points. {d.low > 0 ? 'It got better.' : 'It may not have changed at all.'}
      </Label>
      <Label>Invented labels. The intervals are real arithmetic, for two separate sets of cases. Reusing the same cases for both gives a tighter answer.</Label>
    </Stack>
  );
};

export default JudgeLab;
