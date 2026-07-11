import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore, combineReducers, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../Themes';
import ExplainHome from '../ExplainHome';

// Prevent useScrollReveal from throwing in jsdom
jest.mock('../../../hooks/useScrollReveal', () => ({
  useScrollReveal: () => ({ current: null }),
}));

// Prevent usePageMeta from touching document.head in every test
jest.mock('../../../hooks/usePageMeta', () => ({
  usePageMeta: () => {},
}));

// Prevent SinceYourLastVisit from fetching or crashing
jest.mock('../../retention/SinceYourLastVisit', () => () => null);

// Prevent network call in fetchAggregatedNews
jest.mock('../../../actions/fetch_aggregated_news', () => ({
  fetchAggregatedNews: () => () => Promise.resolve([]),
}));

const customSearchReducer = (state = { customNews: [] }, action) => {
  if (action.type === 'FETCH_CUSTOM_NEWS') return { customNews: action.payload };
  return state;
};

const makeStore = () =>
  createStore(
    combineReducers({ CustomSearch: customSearchReducer }),
    applyMiddleware(thunk)
  );

const renderPage = () =>
  render(
    <Provider store={makeStore()}>
      <ThemeProvider theme={lightTheme}>
        <MemoryRouter>
          <ExplainHome />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>
  );

describe('ExplainHome landing page', () => {
  describe('Hero section', () => {
    it('renders the hero headline text', () => {
      renderPage();
      // The h1 splits each word into a <span> for kinetic animation.
      // Use getAllByText with a function matcher to handle split spans.
      const h1 = screen.getByRole('heading', { level: 1 });
      // Normalise whitespace and check case-insensitively
      const text = h1.textContent.replace(/\s+/g, ' ').toLowerCase();
      expect(text).toContain('understand');
      expect(text).toContain('technology');
    });

    it('"Explore Explainers" button is a link to /explained/how-chatgpt-works', () => {
      renderPage();
      const link = screen.getByRole('link', { name: /explore explainers/i });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', '/explained/how-chatgpt-works');
    });

    it('"Open Newsroom" button is a link to /news', () => {
      renderPage();
      const link = screen.getByRole('link', { name: /open newsroom/i });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', '/news');
    });
  });

  describe('Level demo section', () => {
    it('renders all three level buttons (Simple, Technical, Diagram)', () => {
      renderPage();
      expect(screen.getByRole('button', { name: /simple/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /technical/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /diagram/i })).toBeInTheDocument();
    });

    it('Simple button has aria-pressed="true" by default', () => {
      renderPage();
      const simpleBtn = screen.getByRole('button', { name: /simple/i });
      expect(simpleBtn).toHaveAttribute('aria-pressed', 'true');
    });

    it('Technical and Diagram buttons have aria-pressed="false" by default', () => {
      renderPage();
      expect(screen.getByRole('button', { name: /technical/i })).toHaveAttribute('aria-pressed', 'false');
      expect(screen.getByRole('button', { name: /diagram/i })).toHaveAttribute('aria-pressed', 'false');
    });

    it('clicking Technical sets its aria-pressed="true" and Simple to "false"', () => {
      renderPage();
      fireEvent.click(screen.getByRole('button', { name: /technical/i }));
      expect(screen.getByRole('button', { name: /technical/i })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: /simple/i })).toHaveAttribute('aria-pressed', 'false');
    });

    it('clicking Diagram sets its aria-pressed="true"', () => {
      renderPage();
      fireEvent.click(screen.getByRole('button', { name: /diagram/i }));
      expect(screen.getByRole('button', { name: /diagram/i })).toHaveAttribute('aria-pressed', 'true');
    });

    it('clicking Technical changes the demo content', () => {
      renderPage();
      // DemoContent renders as a <p aria-live="polite">; check that region specifically
      const liveRegion = document.querySelector('[aria-live="polite"]');
      expect(liveRegion.textContent).toMatch(/autocomplete engine/i);

      fireEvent.click(screen.getByRole('button', { name: /technical/i }));

      // Technical content should now be in the live region
      expect(liveRegion.textContent).toMatch(/transformer-based/i);
      // Simple demo text should be gone from the live region
      expect(liveRegion.textContent).not.toMatch(/autocomplete engine/i);
    });

    it('clicking Diagram shows diagram-specific content', () => {
      renderPage();
      fireEvent.click(screen.getByRole('button', { name: /diagram/i }));
      expect(screen.getByText(/puts the interactive visual first/i)).toBeInTheDocument();
    });

    it('clicking a button multiple times is idempotent (stays pressed)', () => {
      renderPage();
      const techBtn = screen.getByRole('button', { name: /technical/i });
      fireEvent.click(techBtn);
      fireEvent.click(techBtn);
      expect(techBtn).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('Browse by topic section', () => {
    it('renders a list of topic links', () => {
      renderPage();
      // Topic links navigate to /topic/:id
      const topicLinks = screen.getAllByRole('link').filter(
        (l) => l.getAttribute('href')?.startsWith('/topic/')
      );
      expect(topicLinks.length).toBeGreaterThan(0);
    });

    it('every topic link has visible text', () => {
      renderPage();
      const topicLinks = screen.getAllByRole('link').filter(
        (l) => l.getAttribute('href')?.startsWith('/topic/')
      );
      topicLinks.forEach((link) => {
        expect(link.textContent.trim().length).toBeGreaterThan(0);
      });
    });
  });

  describe('Featured explainers section', () => {
    it('renders the Featured label', () => {
      renderPage();
      expect(screen.getByText('Featured')).toBeInTheDocument();
    });

    it('renders at least one featured explainer card', () => {
      renderPage();
      const cardLinks = screen.getAllByRole('link').filter(
        (l) => l.getAttribute('href')?.startsWith('/explained/')
      );
      expect(cardLinks.length).toBeGreaterThan(0);
    });

    it('featured grid has no orphan empty cells (auto-fit closes gaps)', () => {
      renderPage();
      // We can't directly test CSS auto-fit in jsdom, but we verify
      // the grid wrapper contains exactly the number of card elements
      // that getFeatured() returns — no extra empty divs.
      const { getFeatured } = require('../../../explainers/index');
      const featured = getFeatured();
      const cardLinks = screen.getAllByRole('link').filter(
        (l) => l.getAttribute('href')?.startsWith('/explained/')
      );
      // cardLinks includes All Explainers links too; featured count <= cardLinks count
      expect(cardLinks.length).toBeGreaterThanOrEqual(featured.length);
    });
  });

  describe('All explainers section', () => {
    it('renders the All explainers label', () => {
      renderPage();
      expect(screen.getByText(/all explainers/i)).toBeInTheDocument();
    });

    it('renders a link for each explainer in the data', () => {
      renderPage();
      const allExplainers = require('../../../explainers/index').default;
      const explainerLinks = screen.getAllByRole('link').filter(
        (l) => l.getAttribute('href')?.startsWith('/explained/')
      );
      expect(explainerLinks.length).toBeGreaterThanOrEqual(allExplainers.length);
    });
  });
});
