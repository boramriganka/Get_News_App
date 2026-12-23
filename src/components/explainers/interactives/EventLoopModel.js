import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import styled from 'styled-components';
import { SCENARIOS, STATIONS, caption, lineText, run } from '../../../explainers/eventLoopModel';
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion';

const noTransient = { shouldForwardProp: (p) => !p.startsWith('$') };

const Model = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  gap: 20px clamp(16px, 2.4vw, 36px);
  container-type: inline-size;

  @media (max-width: 720px) { grid-template-columns: minmax(0, 1fr); }
`;

const List = styled.ol`
  list-style: none;
  min-height: 176px;
`;

const Line = styled.li.withConfig(noTransient)`
  padding: 9px 0 9px 14px;
  border-left: 3px solid ${({ theme, $on }) => ($on ? theme.accent : theme.border)};
  color: ${({ theme, $on }) => ($on ? theme.text : theme.textSecondary)};
  font: ${({ $code }) => ($code ? '400 13.5px/1.5 var(--font-mono)' : '400 18px/1.35 var(--font-read)')};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const Stations = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 16px;
  align-content: start;
`;

const Station = styled.div.withConfig(noTransient)`
  grid-column: ${({ $wide }) => ($wide ? '1 / -1' : 'auto')};
  border-top: 1px solid ${({ theme, $live }) => ($live ? theme.accent : theme.borderStrong)};
  padding-top: 7px;
  min-height: 76px;

  > span {
    display: block;
    font: 450 14px/1.35 var(--font-sans);
    color: ${({ theme }) => theme.textSecondary};
  }

  > div { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
`;

const Token = styled.b.withConfig(noTransient)`
  display: inline-block;
  padding: 6px 10px;
  font: 560 14px/1.2 var(--font-sans);
  background: ${({ theme, $kind }) => ($kind === 'job' ? 'transparent' : theme.accent)};
  color: ${({ theme, $kind }) => ($kind === 'job' ? theme.text : theme.onAccent)};
  border: 1px solid ${({ theme, $kind }) => ($kind === 'job' ? theme.borderStrong : theme.accent)};
`;

const Caption = styled.p`
  grid-column: 1 / -1;
  min-height: 2.8em;
  max-width: 56ch;
  font: 400 clamp(18px, 1.5vw, 21px)/1.4 var(--font-read);
`;

const Controls = styled.div`
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  font: 450 14px/1.3 var(--font-sans);

  input {
    flex: 1 1 140px;
    max-width: 320px;
    height: 32px;
    accent-color: ${({ theme }) => theme.accent};
    cursor: pointer;
  }

  output { font-variant-numeric: tabular-nums; color: ${({ theme }) => theme.textSecondary}; }
`;

const Btn = styled.button.withConfig(noTransient)`
  min-height: 40px;
  padding: 8px 13px;
  font: 520 14px/1.2 var(--font-sans);
  border: 1px solid ${({ theme, $on }) => ($on ? theme.text : theme.borderStrong)};
  background: ${({ theme, $on }) => ($on ? theme.text : 'transparent')};
  color: ${({ theme, $on }) => ($on ? theme.body : theme.text)};
  cursor: pointer;

  &:hover { border-color: ${({ theme }) => theme.text}; }
  &:disabled { opacity: 0.4; cursor: default; }
`;

const Break = styled(Controls)`
  gap: 8px;
  > span { color: ${({ theme }) => theme.textSecondary}; margin-right: 4px; }
`;

const JOB_NAME = {
  main: { simple: 'The list', dev: 'script', interview: 'script' },
  potatoes: { simple: 'Potatoes', dev: 'peelPotatoes', interview: 'peelPotatoes' },
};

// Tokens keep their identity between stations, so a move can be animated from
// where the token was to where it is now.
const useTravel = (ref, state, still) => {
  const last = useRef(new Map());
  useLayoutEffect(() => {
    const next = new Map();
    if (!ref.current) return;
    const origin = ref.current.getBoundingClientRect();
    ref.current.querySelectorAll('[data-token]').forEach((el) => {
      const r = el.getBoundingClientRect();
      const at = { x: r.left - origin.left, y: r.top - origin.top };
      next.set(el.dataset.token, at);
      const from = last.current.get(el.dataset.token);
      if (from && !still && el.animate && (Math.abs(from.x - at.x) > 1 || Math.abs(from.y - at.y) > 1)) {
        el.animate(
          [{ transform: `translate(${from.x - at.x}px, ${from.y - at.y}px)` }, { transform: 'none' }],
          { duration: 500, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
        );
      }
    });
    last.current = next;
  }, [ref, state, still]);
};

const EventLoopModel = ({ mode = 'simple' }) => {
  const [scenario, setScenario] = useState('plain');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const still = usePrefersReducedMotion();
  const stationsRef = useRef(null);

  const { program } = SCENARIOS[scenario];
  const states = useMemo(() => run(program), [program]);
  const state = states[step];
  const last = states.length - 1;
  useTravel(stationsRef, state, still);

  useEffect(() => {
    if (!playing) return undefined;
    if (step >= last) { setPlaying(false); return undefined; }
    const id = setTimeout(() => setStep((s) => s + 1), 1700);
    return () => clearTimeout(id);
  }, [playing, step, last]);

  const go = (n) => { setPlaying(false); setStep(Math.max(0, Math.min(last, n))); };
  const toggle = () => {
    if (!playing && step === last) setStep(0);
    setPlaying(!playing);
  };

  const station = (key, wide) => (
    <Station $live={state[key].length > 0} $wide={wide}>
      <span>{STATIONS[key][mode]}</span>
      <div>
        {state[key].map((id) => (
          <Token key={id} data-token={id} $kind={JOB_NAME[id] ? 'job' : 'item'}>
            {JOB_NAME[id] ? JOB_NAME[id][mode] : id}
          </Token>
        ))}
      </div>
    </Station>
  );

  return (
    <Model role="group" aria-label="A working model of the JavaScript event loop">
      <List aria-label={mode === 'simple' ? 'The list' : 'The code'}>
        {program.map((s, i) => (
          <Line key={s.op + s.id} $on={state.line === i} $code={mode !== 'simple'} aria-current={state.line === i ? 'step' : undefined}>
            {lineText(s, mode)}
          </Line>
        ))}
      </List>

      <Stations ref={stationsRef}>
        {station('stack')}
        {station('timers')}
        {station('micro')}
        {station('tasks')}
        {station('out', true)}
      </Stations>

      <Caption aria-live={playing ? 'off' : 'polite'}>{caption(state, mode)}</Caption>

      <Controls>
        <Btn type="button" $on onClick={toggle}>{playing ? 'Pause' : step === last ? 'Again' : 'Play'}</Btn>
        <Btn type="button" onClick={() => go(step - 1)} disabled={step === 0}>Back</Btn>
        <Btn type="button" onClick={() => go(step + 1)} disabled={step === last}>Step</Btn>
        <input
          type="range"
          min="0"
          max={last}
          value={step}
          onChange={(e) => go(Number(e.target.value))}
          aria-label="Step"
          aria-valuetext={`Step ${step + 1} of ${states.length}: ${caption(state, mode)}`}
        />
        <output aria-hidden="true">{step + 1}/{states.length}</output>
      </Controls>

      <Break role="group" aria-label="Break it">
        <span>Break it:</span>
        {Object.entries(SCENARIOS).map(([key, s]) => (
          <Btn
            key={key}
            type="button"
            $on={scenario === key}
            aria-pressed={scenario === key}
            onClick={() => { setScenario(key); setStep(0); setPlaying(key !== 'plain'); }}
          >
            {s.label[mode]}
          </Btn>
        ))}
      </Break>
    </Model>
  );
};

export default EventLoopModel;
