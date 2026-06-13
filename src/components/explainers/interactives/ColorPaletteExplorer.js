import React, { useState } from 'react';
import styled from 'styled-components';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const Label = styled.p`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: ${({ theme }) => theme.textSecondary};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
`;

const PaletteRow = styled.div`
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
`;

const SwatchBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$bg', '$selected'].includes(p),
})`
  width: 44px;
  height: 44px;
  border-radius: 8px;
  background: ${({ $bg }) => $bg};
  border: 2px solid ${({ $selected }) => $selected ? '#fff' : 'transparent'};
  outline: ${({ $selected }) => $selected ? '2px solid #000' : 'none'};
  cursor: pointer;
  transition: transform 0.15s;

  &:hover { transform: scale(1.1); }
`;

const PreviewCard = styled.div.withConfig({
  shouldForwardProp: (p) => !['$bg', '$accent', '$text'].includes(p),
})`
  background: ${({ $bg }) => $bg};
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: all 0.3s;
`;

const PreviewTitle = styled.h3.withConfig({
  shouldForwardProp: (p) => !['$color'].includes(p),
})`
  font-family: var(--font-serif);
  font-size: 1.2rem;
  color: ${({ $color }) => $color};
`;

const PreviewBody = styled.p.withConfig({
  shouldForwardProp: (p) => !['$color'].includes(p),
})`
  font-size: 0.88rem;
  line-height: 1.6;
  color: ${({ $color }) => $color};
`;

const PreviewBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$bg', '$color'].includes(p),
})`
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  background: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  border: none;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  cursor: default;
  width: fit-content;
`;

const Note = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.6;
`;

const PALETTES = [
  {
    id: 'warm',
    name: 'Warm Editorial',
    swatches: ['#f3efe7', '#e8e1d3', '#c8b99a', '#8c6a42', '#3d1f0a'],
    bg: '#f3efe7', text: '#16140f', accent: '#8c6a42', btnBg: '#3d1f0a', btnText: '#f3efe7',
  },
  {
    id: 'cool',
    name: 'Cool Slate',
    swatches: ['#f0f4f8', '#dae3ed', '#90aec4', '#2c5f7a', '#0d2b3c'],
    bg: '#f0f4f8', text: '#0d2b3c', accent: '#2c5f7a', btnBg: '#2c5f7a', btnText: '#f0f4f8',
  },
  {
    id: 'dark',
    name: 'Dark Studio',
    swatches: ['#100f0d', '#1e1c18', '#3a3630', '#928b7d', '#e2674a'],
    bg: '#100f0d', text: '#f1ece2', accent: '#e2674a', btnBg: '#e2674a', btnText: '#100f0d',
  },
  {
    id: 'sage',
    name: 'Sage Green',
    swatches: ['#f2f5f0', '#d9e3d5', '#9ab89a', '#4a7050', '#1d3021'],
    bg: '#f2f5f0', text: '#1d3021', accent: '#4a7050', btnBg: '#4a7050', btnText: '#f2f5f0',
  },
];

const ColorPaletteExplorer = () => {
  const [active, setActive] = useState(PALETTES[0]);

  return (
    <Wrapper>
      <div>
        <Label>Choose a palette</Label>
        <PaletteRow>
          {PALETTES.map((p) => (
            <SwatchBtn
              key={p.id}
              $bg={p.accent}
              $selected={active.id === p.id}
              onClick={() => setActive(p)}
              title={p.name}
            />
          ))}
        </PaletteRow>
      </div>

      <div>
        <Label>Preview</Label>
        <PreviewCard $bg={active.bg}>
          <PreviewTitle $color={active.text}>{active.name}</PreviewTitle>
          <PaletteRow>
            {active.swatches.map((s) => (
              <div key={s} style={{ width: 36, height: 36, borderRadius: 6, background: s, border: '1px solid rgba(0,0,0,0.1)' }} />
            ))}
          </PaletteRow>
          <PreviewBody $color={active.text}>
            This is how body text reads against the background. Good palettes give you enough contrast for reading while maintaining the mood of the brand.
          </PreviewBody>
          <PreviewBtn $bg={active.btnBg} $color={active.btnText}>
            Call to action
          </PreviewBtn>
        </PreviewCard>
      </div>

      <Note>
        A palette is not just colors, it is a system of relationships. Background, surface, text, accent, and button colors must all work together at the ratios they will actually appear in your UI.
      </Note>
    </Wrapper>
  );
};

export default ColorPaletteExplorer;
