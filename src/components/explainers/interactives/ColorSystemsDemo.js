import React from 'react';
import styled from 'styled-components';
import ContrastMeter from './ContrastMeter';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const ScaleRow = styled.div`
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
`;

const Swatch = styled.div.withConfig({
  shouldForwardProp: (p) => !['$bg', '$text'].includes(p),
})`
  width: 52px;
  height: 52px;
  border-radius: 8px;
  background: ${({ $bg }) => $bg};
  display: flex;
  align-items: flex-end;
  padding: 4px;
  font-family: var(--font-mono);
  font-size: 0.6rem;
  color: ${({ $text }) => $text};
  cursor: default;
`;

const ScaleLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: ${({ theme }) => theme.textSecondary};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
`;

const Note = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.6;
`;

const SCALE = [
  { step: '50', hex: '#fef9f0', text: '#333' },
  { step: '100', hex: '#fdefd5', text: '#333' },
  { step: '200', hex: '#f9d8a0', text: '#333' },
  { step: '300', hex: '#f4ba60', text: '#333' },
  { step: '400', hex: '#e89830', text: '#fff' },
  { step: '500', hex: '#d47814', text: '#fff' },
  { step: '600', hex: '#b35c0a', text: '#fff' },
  { step: '700', hex: '#8c4208', text: '#fff' },
  { step: '800', hex: '#662e08', text: '#fff' },
  { step: '900', hex: '#3d1a05', text: '#fff' },
];

const ColorSystemsDemo = () => (
  <Wrapper>
    <div>
      <ScaleLabel>Example brand color scale (50 to 900)</ScaleLabel>
      <ScaleRow>
        {SCALE.map((s) => (
          <Swatch key={s.step} $bg={s.hex} $text={s.text} title={`${s.step}: ${s.hex}`}>
            {s.step}
          </Swatch>
        ))}
      </ScaleRow>
    </div>
    <Note>
      A color scale gives you systematic options. The 50 and 100 steps are safe backgrounds. The 500 step is your base brand color. 700 and above work for accessible text on light backgrounds. Check the contrast below.
    </Note>
    <div>
      <ScaleLabel>Contrast checker</ScaleLabel>
      <ContrastMeter />
    </div>
  </Wrapper>
);

export default ColorSystemsDemo;
