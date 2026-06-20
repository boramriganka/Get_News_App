import React, { useEffect } from 'react';
import styled from 'styled-components';
import { Link, useLocation } from 'react-router-dom';
import { Provider } from 'react-redux';
import { markVisitNow } from './utils/lastVisit';

import Store from './store/store';
import AppRoutes from './routes';
import { useDarkMode } from './components/useDarkMode';
import Header from './components/Header';
import Grain from './components/Grain';
import { ThemeProvider } from 'styled-components';
import { GlobalStyles } from './components/globalstyles.js';
import { lightTheme, darkTheme } from './components/Themes';
import ToastStack from './components/ui/ToastStack';
import StorageWarningBanner from './components/ui/StorageWarningBanner';

// AppShell is the entire application tree *except* the router. The CRA entry
// (App.js) wraps it in <BrowserRouter>; the React Router v7 framework entry
// renders it inside the framework router. Keeping one shell means both build
// targets render an identical tree.

const AppContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const MainContent = styled.main`
  flex: 1;
  width: 100%;
  padding: 0;
`;

const Footer = styled.footer`
  padding: 5rem 1.5rem 3rem;
  border-top: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.body};
  margin-top: 4rem;
`;

const FooterInner = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const FooterLogo = styled.div`
  font-family: var(--font-serif);
  font-size: clamp(2.4rem, 6vw, 4.5rem);
  font-weight: 460;
  letter-spacing: -0.03em;
  line-height: 1.05;
  margin-bottom: 2.5rem;
  max-width: 18ch;

  em {
    font-style: italic;
    color: ${({ theme }) => theme.accent};
  }
`;

const FooterNav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 2rem;
  margin-bottom: 2.5rem;

  a {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textSecondary};
    padding: 0.5rem 0;
    transition: color 0.2s;

    &:hover {
      color: ${({ theme }) => theme.accent};
    }
  }
`;

const Copyright = styled.p`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid ${({ theme }) => theme.border};
`;

const AuthorLink = styled.a`
  color: ${({ theme }) => theme.text};
  font-weight: 700;
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.accent};
  }
`;

// Re-runs the route-enter animation on every navigation. Keying on pathname
// remounts the wrapper, which restarts the CSS animation.
const RouteTransition = ({ children }) => {
  const location = useLocation();
  return (
    <div className="route-transition" key={location.pathname}>
      {children}
    </div>
  );
};

const AppShell = () => {
  const [theme, themeToggler] = useDarkMode();
  const themeMode = theme === 'light' ? lightTheme : darkTheme;

  // Record this visit once on mount; the previous timestamp powers
  // "Since your last visit" (PRD §9.6). Runs after child effects, which read
  // the previous value first — order-independent thanks to the cached anchor.
  useEffect(() => {
    markVisitNow();
  }, []);

  return (
    <Provider store={Store}>
      <ThemeProvider theme={themeMode}>
        <GlobalStyles />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Grain />
        <StorageWarningBanner />
        <ToastStack />
        <AppContainer>
          <Header theme={theme} toggleTheme={themeToggler} />

          <MainContent id="main-content">
            <RouteTransition>
              <AppRoutes />
            </RouteTransition>
          </MainContent>

          <Footer>
            <FooterInner>
              <FooterLogo>
                Technology <em>worth understanding.</em>
              </FooterLogo>
              <FooterNav aria-label="Footer">
                <Link to="/">Explainers</Link>
                <Link to="/news">News</Link>
                <Link to="/blog">Personal blog</Link>
                <Link to="/about">About</Link>
                <a href="https://mrigankabora.com" target="_blank" rel="noopener noreferrer">
                  mrigankabora.com
                </a>
              </FooterNav>
              <Copyright>
                <span>
                  Journal · © {new Date().getFullYear()}{' '}
                  <AuthorLink href="https://mrigankabora.com" target="_blank" rel="noopener noreferrer">
                    Mriganka Bora
                  </AuthorLink>
                </span>
                <span>Explainers, news, and essays on the web and AI</span>
              </Copyright>
            </FooterInner>
          </Footer>
        </AppContainer>
      </ThemeProvider>
    </Provider>
  );
};

export default AppShell;
