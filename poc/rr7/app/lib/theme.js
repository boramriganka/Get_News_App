import { createGlobalStyle } from "styled-components";

// Real token values lifted from the production src/components/Themes.js so the
// PoC renders in the actual Journal palette.
export const lightTheme = {
  body: "#f3efe7",
  surface: "#ece7dc",
  text: "#16140f",
  textSecondary: "#6c665a",
  accent: "#a8331f",
  border: "#d8d2c4",
};

export const darkTheme = {
  body: "#100f0d",
  surface: "#191713",
  text: "#f1ece2",
  textSecondary: "#928b7d",
  accent: "#e2674a",
  border: "#2a2722",
};

export const themes = { light: lightTheme, dark: darkTheme };

export const GlobalStyle = createGlobalStyle`
  :root { --maxw: 720px; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: ${({ theme }) => theme.body};
    color: ${({ theme }) => theme.text};
    font-family: Georgia, "Times New Roman", serif;
    line-height: 1.7;
    transition: background .3s ease, color .3s ease;
  }
  a { color: ${({ theme }) => theme.accent}; }
  .wrap { max-width: var(--maxw); margin: 0 auto; padding: 2rem 1.25rem 5rem; }
`;
