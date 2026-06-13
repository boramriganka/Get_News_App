import React, { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion';

const Wrapper = styled.div`
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  overflow: hidden;
`;

const Stage = styled.div`
  min-height: 220px;
  padding: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.body};
`;

const Btn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$primary'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme, $primary }) => $primary ? theme.accent : theme.surface};
  color: ${({ theme, $primary }) => $primary ? '#fff' : theme.text};
  cursor: pointer;
  transition: opacity 0.2s;

  &:disabled {
    opacity: 0.3;
    cursor: default;
  }

  &:hover:not(:disabled) {
    opacity: 0.85;
  }
`;

const StepDots = styled.div`
  display: flex;
  gap: 0.4rem;
  margin-left: auto;
`;

const Dot = styled.span.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${({ theme, $active }) => $active ? theme.accent : theme.border};
  transition: background 0.2s;
`;

const StepLabel = styled.span`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: ${({ theme }) => theme.textSecondary};
  letter-spacing: 0.06em;
`;

const StepPlayer = ({ steps, autoPlay = false, interval = 1800, renderStep }) => {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduced = usePrefersReducedMotion();

  const next = useCallback(() => {
    setCurrent((c) => Math.min(c + 1, steps.length - 1));
  }, [steps.length]);

  const prev = useCallback(() => {
    setCurrent((c) => Math.max(c - 1, 0));
  }, []);

  const restart = useCallback(() => {
    setCurrent(0);
    if (!reduced) setPlaying(true);
  }, [reduced]);

  useEffect(() => {
    if (!playing || reduced) return;
    if (current >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setCurrent((c) => c + 1), interval);
    return () => clearTimeout(id);
  }, [playing, current, steps.length, interval, reduced]);

  useEffect(() => {
    if (autoPlay && !reduced) setPlaying(true);
  }, [autoPlay, reduced]);

  return (
    <Wrapper>
      <Stage>{renderStep(steps[current], current)}</Stage>
      <Controls>
        <Btn onClick={prev} disabled={current === 0}>Prev</Btn>
        {playing
          ? <Btn onClick={() => setPlaying(false)}>Pause</Btn>
          : <Btn $primary onClick={() => { if (current >= steps.length - 1) restart(); else setPlaying(true); }} disabled={reduced}>
              {current >= steps.length - 1 ? 'Restart' : 'Play'}
            </Btn>
        }
        <Btn onClick={next} disabled={current >= steps.length - 1}>Next</Btn>
        <StepLabel>{current + 1} / {steps.length}</StepLabel>
        <StepDots>
          {steps.map((_, i) => <Dot key={i} $active={i === current} />)}
        </StepDots>
      </Controls>
    </Wrapper>
  );
};

export default StepPlayer;
