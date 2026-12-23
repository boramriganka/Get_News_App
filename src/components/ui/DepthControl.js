import React from 'react';
import styled from 'styled-components';
import { DEPTHS } from '../../explainers/depths';

const Field = styled.div`
  width: 100%;
  max-width: 520px;
  font: 500 15px/1.3 var(--font-sans);
`;

const Range = styled.input`
  appearance: none;
  display: block;
  width: 100%;
  height: 32px;
  margin: 0;
  background: transparent;
  cursor: grab;
  color: ${({ theme }) => theme.accent};

  &:active { cursor: grabbing; }

  &::-webkit-slider-runnable-track { height: 2px; background: currentColor; }
  &::-moz-range-track { height: 2px; background: currentColor; }

  &::-webkit-slider-thumb {
    appearance: none;
    width: 14px;
    height: 26px;
    margin-top: -12px;
    border: 0;
    border-radius: 0;
    background: currentColor;
  }
  &::-moz-range-thumb { width: 14px; height: 26px; border: 0; border-radius: 0; background: currentColor; }
`;

const Stops = styled.div`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 8px;
`;

const Stop = styled.button.withConfig({ shouldForwardProp: (p) => !p.startsWith('$') })`
  background: none;
  border: 0;
  padding: 4px 0;
  min-height: 32px;
  font: inherit;
  font-weight: ${({ $on }) => ($on ? 650 : 450)};
  color: ${({ theme, $on }) => ($on ? theme.text : theme.textSecondary)};
  cursor: pointer;
  text-align: left;

  &:nth-child(2) { text-align: center; }
  &:last-child { text-align: right; }
  @media (max-width: 480px) { font-size: 14px; white-space: nowrap; }
  &:hover { color: ${({ theme }) => theme.text}; }
`;

// Drag it or press a label: the same idea, told three ways.
const DepthControl = ({ depth, onChange }) => {
  const index = DEPTHS.findIndex((d) => d.id === depth);
  return (
    <Field>
      <Range
        type="range"
        min="0"
        max={DEPTHS.length - 1}
        step="1"
        value={index}
        onChange={(e) => onChange(DEPTHS[Number(e.target.value)].id)}
        aria-label="How deep to go"
        aria-valuetext={DEPTHS[index].label}
      />
      <Stops>
        {DEPTHS.map((d) => (
          <Stop key={d.id} type="button" $on={d.id === depth} aria-pressed={d.id === depth} onClick={() => onChange(d.id)}>
            {d.label}
          </Stop>
        ))}
      </Stops>
    </Field>
  );
};

export default DepthControl;
