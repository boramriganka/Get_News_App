import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';

import Store from './store/store';
import { Provider } from 'react-redux';

import { BrowserRouter, Link, useLocation } from 'react-router-dom';
//routes
import AppRoutes from './routes';
import { useDarkMode } from './components/useDarkMode';
import Header from './components/Header';
import { ThemeProvider } from 'styled-components';
import { GlobalStyles } from './components/globalstyles.js';
import site from './config/site.json';
import { Wrap } from './components/ui/editorial';
import { lightTheme, darkTheme } from './components/Themes';
import ToastStack from './components/ui/ToastStack';
import StorageWarningBanner from './components/ui/StorageWarningBanner';

const AppContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const MainContent = styled.main`
  flex: 1;
  width: 100%;
  padding: 0;
  outline: none;
`;

const Footer = styled.footer`
  margin-top: 80px;
  border-top: 1px solid ${({ theme }) => theme.border};
`;

const FooterInner = styled(Wrap)`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px 32px;
  padding-block: 28px 40px;
  font: 420 15px/1.5 var(--font-sans);

  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 24px;
  }

  a {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.22em;
    text-decoration-color: ${({ theme }) => theme.borderStrong};

    &:hover { text-decoration-color: currentColor; }
  }
`;

const SkipLink = styled.a`
  position: absolute;
  left: -999px;

  &:focus {
    left: 8px;
    top: 8px;
    z-index: 3000;
    padding: 12px 16px;
    background: ${({ theme }) => theme.text};
    color: ${({ theme }) => theme.body};
    font: 500 15px/1.2 var(--font-sans);
  }
`;

// A new page starts at its top, with keyboard and screen-reader focus on its
// content. Keying on the path also restarts the short page fade.
const RouteTransition = ({ children }) => {
  const { pathname, hash } = useLocation();
  const previous = useRef(pathname);

  // React has just replaced the static HTML, so find a deep link's target again.
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (hash) return;
    window.scrollTo(0, 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, hash]);

  return <div className="route-transition" key={pathname}>{children}</div>;
};

const App = () => {
  const [theme, themeToggler] = useDarkMode();

  const themeMode = theme === 'light' ? lightTheme : darkTheme;
  return (
    <Provider store={Store}>
      <ThemeProvider theme={themeMode}>
        <BrowserRouter>
          <GlobalStyles />
          <SkipLink href="#main">Skip to content</SkipLink>
          <StorageWarningBanner />
          <ToastStack />
          <AppContainer>
            <Header theme={theme} toggleTheme={themeToggler} />

            <MainContent id="main" tabIndex={-1}>
              <RouteTransition>
                <AppRoutes />
              </RouteTransition>
            </MainContent>

            <Footer>
              <FooterInner>
                <p>
                  Written and built by{' '}
                  <a href={site.authorUrl} target="_blank" rel="noopener noreferrer">{site.author}</a>
                  , {new Date().getFullYear()}.
                </p>
                <nav aria-label="Footer">
                  <Link to="/">Explainers</Link>
                  <Link to="/news">News</Link>
                  <Link to="/blog">Blog</Link>
                  <Link to="/about">About</Link>
                  <a href="/rss.xml">RSS</a>
                </nav>
              </FooterInner>
            </Footer>
          </AppContainer>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
};

export default App;
