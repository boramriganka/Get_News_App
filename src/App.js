import React from 'react';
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

// Re-runs the page fade on every navigation. Keying on pathname
// remounts the wrapper, which restarts the CSS animation, a lightweight
// stand-in for the View Transitions API that works in every browser.
const RouteTransition = ({ children }) => {
  const location = useLocation();
  return (
    <div className="route-transition" key={location.pathname}>
      {children}
    </div>
  );
};

const App = () => {
  const [theme, themeToggler] = useDarkMode();

  const themeMode = theme === 'light' ? lightTheme : darkTheme;
  return (
    <Provider store={Store}>
      <ThemeProvider theme={themeMode}>
        <BrowserRouter>
          <GlobalStyles />
          <StorageWarningBanner />
          <ToastStack />
          <AppContainer>
            <Header theme={theme} toggleTheme={themeToggler} />

            <MainContent>
              <RouteTransition>
                <AppRoutes />
              </RouteTransition>
            </MainContent>

            <Footer>
              <FooterInner>
                <p>
                  Written and built by{' '}
                  <a href="https://mrigankabora.com" target="_blank" rel="noopener noreferrer">Mriganka Bora</a>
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
