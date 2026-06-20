import { createGlobalStyle } from "styled-components";

export const GlobalStyles = createGlobalStyle`
  /* ── Self-hosted fonts (PRD §1.8) ─────────────────────────────────────
     Font files are downloaded to /public/fonts/ by scripts/download-fonts.mjs
     during the prebuild step. If they are absent, the browser falls back to
     the Google Fonts <link> in root.jsx. The @font-face rule below takes
     priority over the network stylesheet when the local file is present.     */

  @font-face {
    font-family: 'Fraunces';
    src: url('/fonts/fraunces-variable.woff2') format('woff2');
    font-weight: 100 900;
    font-style: normal oblique 0deg 20deg;
    font-display: swap;
  }

  @font-face {
    font-family: 'Newsreader';
    src: url('/fonts/newsreader-400.woff2') format('woff2');
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }

  @font-face {
    font-family: 'Newsreader';
    src: url('/fonts/newsreader-400-italic.woff2') format('woff2');
    font-weight: 400;
    font-style: italic;
    font-display: swap;
  }

  @font-face {
    font-family: 'JetBrains Mono';
    src: url('/fonts/jetbrains-mono-400.woff2') format('woff2');
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }

  /* ── Design tokens ──────────────────────────────────────────────────── */
  :root {
    /* Font stacks — Inter omitted pending visual testing (PRD §1.8) */
    --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
    --font-serif: 'Fraunces', Georgia, "Times New Roman", serif;
    --font-read: 'Newsreader', Georgia, serif;
    --font-mono: 'JetBrains Mono', ui-monospace, "Cascadia Code", Menlo, monospace;

    /* Motion (PRD §1.2) */
    --dur-instant: 80ms;
    --dur-fast:    150ms;
    --dur-base:    220ms;
    --dur-slow:    300ms;
    --ease-out:    cubic-bezier(0, 0, 0.2, 1);
    --ease-spring: cubic-bezier(0.165, 0.84, 0.44, 1);
    --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);

    /* Spacing (PRD §1.3) */
    --sp-1: 4px;  --sp-2: 8px;   --sp-3: 12px;
    --sp-4: 16px; --sp-5: 24px;  --sp-6: 32px;
    --sp-7: 48px; --sp-8: 64px;  --sp-9: 96px;

    /* Fluid type scale (PRD §1.5) */
    --text-xs:   clamp(0.65rem, 0.60rem + 0.25vw, 0.75rem);
    --text-sm:   clamp(0.80rem, 0.74rem + 0.30vw, 0.90rem);
    --text-base: clamp(0.95rem, 0.90rem + 0.25vw, 1.05rem);
    --text-lg:   clamp(1.10rem, 1.00rem + 0.50vw, 1.25rem);
    --text-xl:   clamp(1.25rem, 1.10rem + 0.75vw, 1.50rem);
    --text-2xl:  clamp(1.50rem, 1.25rem + 1.25vw, 2.00rem);
    --text-3xl:  clamp(2.00rem, 1.60rem + 2.00vw, 3.00rem);
    --text-4xl:  clamp(2.80rem, 2.20rem + 3.00vw, 4.25rem);
  }

  /* ── Reset ──────────────────────────────────────────────────────────── */
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  /* ── Base ───────────────────────────────────────────────────────────── */
  body {
    background: ${({ theme }) => theme.body};
    color: ${({ theme }) => theme.text};
    font-family: var(--font-sans);
    transition: background-color var(--dur-base) var(--ease-out),
                color var(--dur-base) var(--ease-out);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    overflow-x: hidden;
    font-feature-settings: "kern", "liga";
  }

  h1, h2, h3, h4, h5, h6 {
    font-family: var(--font-serif);
    font-optical-sizing: auto;
    font-weight: 500;
    line-height: 1.04;
    letter-spacing: -0.025em;
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  button {
    font-family: inherit;
  }

  /* ── Accessibility (PRD §1.7) ───────────────────────────────────────── */
  .skip-link {
    position: fixed;
    top: -200%;
    left: var(--sp-4);
    z-index: 9999;
    background: ${({ theme }) => theme.paper};
    color: ${({ theme }) => theme.ink};
    padding: var(--sp-2) var(--sp-4);
    border: 1px solid ${({ theme }) => theme.border};
    font-family: var(--font-sans);
    font-size: var(--text-sm);
    text-decoration: none;
  }
  .skip-link:focus-visible {
    top: var(--sp-4);
  }

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.focus};
    outline-offset: 2px;
    border-radius: 2px;
  }
  :focus:not(:focus-visible) {
    outline: none;
  }

  /* ── Prose reading layout (PRD §1.5) ───────────────────────────────── */
  .prose {
    font-family: var(--font-read);
    font-size: clamp(1.05rem, 1.0rem + 0.5vw, 1.20rem);
    line-height: 1.75;
    max-width: 68ch;
  }

  /* ── Mono metadata label ────────────────────────────────────────────── */
  .label {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  /* ── Prose link ─────────────────────────────────────────────────────── */
  .prose-link, article p a {
    background-image: linear-gradient(${({ theme }) => theme.accent}, ${({ theme }) => theme.accent});
    background-size: 0% 1px;
    background-repeat: no-repeat;
    background-position: left bottom;
    transition: background-size var(--dur-base) var(--ease-spring);
    color: ${({ theme }) => theme.accent};
    padding-bottom: 1px;

    &:hover {
      background-size: 100% 1px;
    }
  }

  ::selection {
    background: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.body};
  }

  /* ── Scroll-reveal ──────────────────────────────────────────────────── */
  .reveal {
    opacity: 0;
    transform: translateY(18px);
    transition: opacity 0.8s var(--ease-spring),
                transform 0.8s var(--ease-spring);
  }
  .reveal.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  /* ── Route transition ───────────────────────────────────────────────── */
  @keyframes route-enter {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .route-transition {
    animation: route-enter var(--dur-slow) var(--ease-spring) both;
  }

  /* ── Hero word-rise (PRD §3.2) — fires once on load ────────────────── */
  @keyframes letter-rise {
    from { opacity: 0; transform: translateY(0.5em); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .kinetic-letter {
    display: inline-block;
    animation: letter-rise 0.8s var(--ease-spring) both;
  }

  /* ── Reduced motion ─────────────────────────────────────────────────── */
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
    .reveal { opacity: 1; transform: none; }
    .kinetic-letter { animation: none; opacity: 1; transform: none; }
  }

  /* ── Scrollbar ──────────────────────────────────────────────────────── */
  ::-webkit-scrollbar { width: 9px; }
  ::-webkit-scrollbar-track { background: ${({ theme }) => theme.body}; }
  ::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.border};
    border-radius: 10px;
  }
  ::-webkit-scrollbar-thumb:hover { background: ${({ theme }) => theme.textSecondary}; }
`;
