import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  Link,
  useLocation,
  useRouteLoaderData,
} from "react-router";
import { ThemeProvider } from "styled-components";
import styled from "styled-components";
import { GlobalStyle, themes } from "./lib/theme.js";
import { readTheme } from "./lib/cookies.js";

export function loader({ request }) {
  // SSR-safe: theme comes from the request cookie, not localStorage.
  return { theme: readTheme(request) };
}

export const meta = () => [
  { title: "Journal — RR7 Framework Mode PoC" },
  { name: "description", content: "Architecture proof of concept." },
];

const Bar = styled.header`
  border-bottom: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.body};
`;
const BarInner = styled.div`
  max-width: var(--maxw);
  margin: 0 auto;
  padding: 0.75rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  font-family: ui-monospace, Menlo, monospace;
  font-size: 0.78rem;
`;
const Brand = styled(Link)`
  font-weight: 700;
  letter-spacing: -0.02em;
  text-decoration: none;
  color: ${({ theme }) => theme.text};
`;
const Spacer = styled.span`
  flex: 1;
`;
const ToggleBtn = styled.button`
  font: inherit;
  cursor: pointer;
  background: transparent;
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text};
  padding: 0.3rem 0.6rem;
  border-radius: 4px;
`;

function SiteHeader() {
  const data = useRouteLoaderData("root");
  const theme = data?.theme ?? "light";
  const loc = useLocation();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <Bar>
      <BarInner>
        <Brand to="/">JOURNAL.</Brand>
        <Link to="/explained/how-chatgpt-works">Explainer</Link>
        <Link to="/topic/ai">Topic</Link>
        <Link to="/news">Newsroom</Link>
        <Spacer />
        {/* No-JS-safe theme toggle: posts a cookie, server re-renders. */}
        <form method="post" action="/prefs/theme">
          <input type="hidden" name="theme" value={next} />
          <input type="hidden" name="returnTo" value={loc.pathname + loc.search} />
          <ToggleBtn type="submit">{theme === "dark" ? "Light" : "Dark"} mode</ToggleBtn>
        </form>
      </BarInner>
    </Bar>
  );
}

export function Layout({ children }) {
  const data = useRouteLoaderData("root");
  const theme = data?.theme ?? "light";
  return (
    <html lang="en" data-theme={theme}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <ThemeProvider theme={themes[theme]}>
          <GlobalStyle />
          <SiteHeader />
          {children}
        </ThemeProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}
