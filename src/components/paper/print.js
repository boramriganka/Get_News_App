import React from 'react';
import styled from 'styled-components';
import Story from './Story';

// What every page of the paper is made of, on a desk or in a hand.
export const dark = (theme) => theme.name !== 'light';
export const sheetColour = ({ theme }) => (dark(theme) ? '#1a1814' : '#f6f1e4');
export const edition = (d) => (d.getHours() < 11 ? 'Morning' : d.getHours() < 17 ? 'Midday' : 'Evening');

export const NOISE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .28 0 0 0 0 .16 0 0 0 .55 -.18'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='.34'/%3E%3C/svg%3E\")";

export const Mast = styled.header`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: end;
  gap: 8px 26px;

  h1 {
    margin: 0;
    font: 400 clamp(76px, 15.5vw, 236px)/0.8 var(--font-serif);
    letter-spacing: -0.065em;
    padding: 0.02em 0.05em 0.1em 0;
  }
  p { max-width: 21em; padding-bottom: 14px; font: 440 14px/1.4 var(--font-sans); }
  p:last-child { justify-self: end; text-align: right; }

  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    h1 { grid-column: 1 / -1; grid-row: 1; font-size: 27vw; }
    p { padding-bottom: 8px; font-size: 13px; }
  }
`;

export const Inside = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 20px;
  @media (max-width: 640px) { display: block; p { padding-bottom: 8px; } br { display: none; } }
  h1 { margin: 0; overflow-wrap: normal; font: 400 clamp(48px, 7vw, 108px)/1 var(--font-serif); letter-spacing: -0.045em; padding-bottom: 0.17em; }
  p { font: 440 14px/1.4 var(--font-sans); white-space: nowrap; }
`;

export const Double = styled.div`
  height: 6px;
  border-block: 3px solid ${({ theme }) => theme.text};
  border-bottom-width: 1px;
`;

export const Band = styled.div`
  display: grid;
  border-bottom: 1px solid ${({ theme }) => theme.text};
  &:last-of-type { border-bottom: 0; }
`;

export const Column = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 0 clamp(9px, 1.15vw, 18px);
  border-left: 1px solid ${({ theme }) => theme.borderStrong}99;
  &[data-first='true'] { padding-left: 0; border-left: 0; }
  &[data-last='true'] { padding-right: 0; }

  article { padding-block: 13px; }
  > div + div article { border-top: 1px solid ${({ theme }) => theme.borderStrong}99; }
`;

export const StoryAt = ({ part, ...props }) => (
  <div style={{ flex: `${part} 1 0`, minHeight: 0, minWidth: 0, display: 'grid' }}><Story {...props} /></div>
);
