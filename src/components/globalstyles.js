import { createGlobalStyle } from "styled-components";

export const GlobalStyles = createGlobalStyle`
  :root {
    --font-serif: 'Fraunces', Georgia, "Times New Roman", serif;
    --font-read: 'Newsreader', Georgia, "Times New Roman", serif;
    --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
    --out: cubic-bezier(0.16, 1, 0.3, 1);
    /* on at once, off gently: moving down a list leaves a soft trail */
    --hover-off: 0.15s;
    --quick: 0.12s;
    --regular: 0.25s;
    --gut: clamp(16px, 4vw, 64px);
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  * {
    margin: 0;
    padding: 0;
  }

  html {
    scroll-padding-top: 84px;
    -webkit-text-size-adjust: 100%;
    color-scheme: ${({ theme }) => theme.name};
  }

  body {
    background: ${({ theme }) => theme.body};
    color: ${({ theme }) => theme.text};
    font-family: var(--font-sans);
    font-optical-sizing: auto;
    transition: background 0.3s ease, color 0.3s ease;
    overflow-x: clip;
  }

  h1, h2, h3, h4, h5, h6 {
    font-family: var(--font-serif);
    font-optical-sizing: auto;
    font-weight: 420;
    line-height: 1.08;
    letter-spacing: -0.025em;
    text-wrap: balance;
  }

  p, h1, h2, h3, blockquote {
    overflow-wrap: anywhere;
  }

  p {
    text-wrap: pretty;
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  button, input, select, textarea {
    font-family: inherit;
    border-radius: 0;
  }

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: 3px;
  }

  .prose-link, article p a {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.18em;
    text-decoration-color: ${({ theme }) => theme.borderStrong};

    &:hover {
      text-decoration-color: currentColor;
    }
  }

  /* MUI popovers and menus sit on the same paper as everything else */
  .MuiPaper-root.MuiPaper-root {
    border-radius: 0;
    background: ${({ theme }) => theme.surface};
    color: ${({ theme }) => theme.text};
    border: 1px solid ${({ theme }) => theme.border};
    box-shadow: none;
  }

  .MuiPaper-root .MuiTypography-root,
  .MuiPaper-root .MuiMenuItem-root {
    font-family: var(--font-sans);
  }

  ::selection {
    background: ${({ theme }) => theme.text};
    color: ${({ theme }) => theme.body};
  }

  .reveal {
    opacity: 0;
    transform: translateY(14px);
    transition: opacity 0.6s var(--out), transform 0.6s var(--out);
  }

  .reveal.is-visible {
    opacity: 1;
    transform: none;
  }

  @keyframes page-enter {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .route-transition {
    animation: page-enter var(--regular) ease-out;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
    .reveal { opacity: 1; transform: none; }
  }
`;
