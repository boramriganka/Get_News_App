import { createGlobalStyle } from "styled-components";

export const GlobalStyles = createGlobalStyle`
  :root {
    --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    --font-serif: 'Fraunces', Georgia, "Times New Roman", serif;
    --font-read: 'Newsreader', Georgia, "Times New Roman", serif;
    --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    background: ${({ theme }) => theme.body};
    color: ${({ theme }) => theme.text};
    font-family: var(--font-sans);
    transition: background 0.4s ease, color 0.4s ease;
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

  /* Mono metadata label, used across the editorial UI */
  .label {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  /* Inline prose link: animated rule reveal */
  .prose-link, article p a {
    background-image: linear-gradient(${({ theme }) => theme.accent}, ${({ theme }) => theme.accent});
    background-size: 0% 1px;
    background-repeat: no-repeat;
    background-position: left bottom;
    transition: background-size 0.35s cubic-bezier(0.165, 0.84, 0.44, 1);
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

  /* Scroll-reveal */
  .reveal {
    opacity: 0;
    transform: translateY(18px);
    transition: opacity 0.8s cubic-bezier(0.165, 0.84, 0.44, 1),
                transform 0.8s cubic-bezier(0.165, 0.84, 0.44, 1);
  }

  .reveal.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  @keyframes route-enter {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .route-transition {
    animation: route-enter 0.5s cubic-bezier(0.165, 0.84, 0.44, 1) both;
  }

  @keyframes letter-rise {
    from { opacity: 0; transform: translateY(0.5em); }
    to { opacity: 1; transform: translateY(0); }
  }

  .kinetic-letter {
    display: inline-block;
    animation: letter-rise 0.8s cubic-bezier(0.165, 0.84, 0.44, 1) both;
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

  ::-webkit-scrollbar { width: 9px; }
  ::-webkit-scrollbar-track { background: ${({ theme }) => theme.body}; }
  ::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.border};
    border-radius: 10px;
  }
  ::-webkit-scrollbar-thumb:hover { background: ${({ theme }) => theme.textSecondary}; }
`;
