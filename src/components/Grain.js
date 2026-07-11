import React from 'react';
import styled from 'styled-components';

// Inline SVG turbulence keeps the texture resolution-independent with no
// image request.
const NOISE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 3000;
  pointer-events: none;
  background-image: ${NOISE_SVG};
  background-repeat: repeat;
  opacity: 0.05;
  mix-blend-mode: multiply;

  @media (prefers-color-scheme: dark) {
    mix-blend-mode: screen;
  }

  /* mix-blend-mode on a full-screen fixed layer forces the browser to
     re-composite the whole viewport on every scroll frame — the main cause of
     scroll jank on mobile GPUs. Drop the texture entirely on touch devices. */
  @media (pointer: coarse) {
    display: none;
  }
`;

// Subtle film-grain texture over the whole site, a recurring detail on
// award-winning editorial sites that keeps flat colour fields from feeling
// sterile.
const Grain = () => <Overlay aria-hidden="true" />;

export default Grain;
