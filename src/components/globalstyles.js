import { createGlobalStyle } from "styled-components";

export const GlobalStyles = createGlobalStyle`
  :root {
    --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    --font-serif: 'Fraunces', 'Playfair Display', Georgia, "Times New Roman", serif;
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
    transition: background 0.3s ease, color 0.3s ease;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    overflow-x: hidden;
  }

  h1, h2, h3, h4, h5, h6 {
    font-family: var(--font-serif);
    /* Fraunces is variable: lean on optical sizing for display settings */
    font-optical-sizing: auto;
    font-weight: 900;
    line-height: 1.1;
    letter-spacing: -0.02em;
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  button {
    font-family: inherit;
  }

  /* Animated underline for inline prose links */
  .prose-link, article p a {
    background-image: linear-gradient(${({ theme }) => theme.accent}, ${({ theme }) => theme.accent});
    background-size: 0% 2px;
    background-repeat: no-repeat;
    background-position: left bottom;
    transition: background-size 0.3s cubic-bezier(0.165, 0.84, 0.44, 1);
    padding-bottom: 2px;

    &:hover {
      background-size: 100% 2px;
    }
  }

  /* Scroll-reveal: elements start hidden, .is-visible animates them in.
     If JS never runs the observer, nothing gets the .reveal class, so
     content stays visible by default. */
  .reveal {
    opacity: 0;
    transform: translateY(24px);
    transition: opacity 0.7s cubic-bezier(0.165, 0.84, 0.44, 1),
                transform 0.7s cubic-bezier(0.165, 0.84, 0.44, 1);
  }

  .reveal.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  /* Route transition: content fades/rises on navigation */
  @keyframes route-enter {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .route-transition {
    animation: route-enter 0.45s cubic-bezier(0.165, 0.84, 0.44, 1) both;
  }

  /* Kinetic hero: letters stagger in */
  @keyframes letter-rise {
    from {
      opacity: 0;
      transform: translateY(0.4em) rotate(2deg);
    }
    to {
      opacity: 1;
      transform: translateY(0) rotate(0);
    }
  }

  .kinetic-letter {
    display: inline-block;
    animation: letter-rise 0.7s cubic-bezier(0.165, 0.84, 0.44, 1) both;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }

    .reveal {
      opacity: 1;
      transform: none;
    }
  }

  /* Custom Scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
  }

  ::-webkit-scrollbar-track {
    background: ${({ theme }) => theme.body};
  }

  ::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.border};
    border-radius: 10px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: ${({ theme }) => theme.textSecondary};
  }
`;
