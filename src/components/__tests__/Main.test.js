import React from 'react';
import { render, screen, fireEvent, act, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore, combineReducers, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../Themes';
import Main from '../main';

// Stub out complex child components
jest.mock('../ArticleCard', () => ({ article }) => (
  <div data-testid="article-card">{article.title}</div>
));

jest.mock('../SkeletonCard', () => ({ variant }) => (
  <div data-testid={`skeleton-${variant}`} />
));

jest.mock('../news/SourceFilter', () => () => null);

jest.mock('../ui/primitives', () => ({
  Popover: ({ open, children }) => (open ? <div>{children}</div> : null),
  Typography: ({ children }) => <span>{children}</span>,
}));

jest.mock('../ui/icons', () => ({
  InfoIcon: () => <svg />,
  AccessTimeIcon: () => <svg />,
  SortIcon: () => <svg />,
}));

const makeArticle = (n, category = 'technology') => ({
  _id: `article_${n}`,
  title: `Article ${n}`,
  url: `https://example.com/${n}`,
  publishedAt: '2026-06-20T00:00:00Z',
  source: { name: 'Example' },
  category,
});

const customSearchReducer = (state = { customNews: [] }, action) => {
  if (action.type === 'FETCH_CUSTOM_NEWS') return { customNews: action.payload };
  return state;
};

const muteFiltersReducer = (state = { items: [] }) => state;

const userPrefsReducer = (
  state = { feedSort: 'api', feedLength: 'all', dedupe: false }
) => state;

const toastReducer = (state = { toasts: [] }) => state;

const makeStore = (preloadedArticles = []) => {
  const initialCustomSearch = { customNews: preloadedArticles };
  return createStore(
    combineReducers({
      CustomSearch: (s = initialCustomSearch, a) =>
        a.type === 'FETCH_CUSTOM_NEWS' ? { customNews: a.payload } : s,
      MuteFilters: muteFiltersReducer,
      UserPrefs: userPrefsReducer,
      Toast: toastReducer,
    }),
    applyMiddleware(thunk)
  );
};

// Control what fetchAggregatedNews returns in each test
let mockFetchResolve;
let mockFetchReject;

jest.mock('../../actions/fetch_aggregated_news', () => ({
  fetchAggregatedNews: () => (dispatch) =>
    new Promise((resolve, reject) => {
      mockFetchResolve = (articles) => {
        dispatch({ type: 'FETCH_CUSTOM_NEWS', payload: articles });
        resolve(articles);
      };
      mockFetchReject = reject;
    }),
}));

const renderMain = (preloaded = []) =>
  render(
    <Provider store={makeStore(preloaded)}>
      <ThemeProvider theme={lightTheme}>
        <MemoryRouter>
          <Main />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>
  );

describe('Main (Newsroom)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('loading state', () => {
    it('shows skeleton cards while loading', () => {
      renderMain();
      expect(screen.getAllByTestId(/^skeleton-/).length).toBeGreaterThan(0);
    });

    it('shows "Gathering stories" subtitle while loading', () => {
      renderMain();
      expect(screen.getByText(/gathering stories/i)).toBeInTheDocument();
    });

    it('hides skeleton after fetch completes with articles', async () => {
      renderMain();
      await act(async () => {
        mockFetchResolve([makeArticle(1), makeArticle(2)]);
      });
      expect(screen.queryAllByTestId(/^skeleton-/).length).toBe(0);
      expect(screen.getAllByTestId('article-card').length).toBe(2);
    });

    it('safety timeout clears loading after 12 seconds', async () => {
      renderMain();
      expect(screen.getAllByTestId(/^skeleton-/).length).toBeGreaterThan(0);
      await act(async () => {
        jest.advanceTimersByTime(12001);
      });
      // After 12s, loading should be false — show empty/error state, not skeleton
      expect(screen.queryAllByTestId(/^skeleton-/).length).toBe(0);
    });
  });

  describe('error state', () => {
    it('shows error message when fetch fails and no articles load', async () => {
      renderMain();
      await act(async () => {
        mockFetchResolve([]);
      });
      expect(screen.getByText(/couldn't load stories/i)).toBeInTheDocument();
    });
  });

  describe('articles loaded', () => {
    it('renders article cards for each article', async () => {
      renderMain();
      const articles = [makeArticle(1), makeArticle(2), makeArticle(3)];
      await act(async () => {
        mockFetchResolve(articles);
      });
      expect(screen.getAllByTestId('article-card')).toHaveLength(3);
    });

    it('shows article count in subtitle after load', async () => {
      renderMain();
      await act(async () => {
        mockFetchResolve([makeArticle(1)]);
      });
      expect(screen.getByText(/1 stories/i)).toBeInTheDocument();
    });
  });

  describe('sort controls', () => {
    it('renders the Mixed sort button', () => {
      renderMain();
      expect(screen.getByRole('button', { name: /mixed/i })).toBeInTheDocument();
    });

    it('renders the Newest sort button', () => {
      renderMain();
      expect(screen.getByRole('button', { name: /newest/i })).toBeInTheDocument();
    });
  });

  describe('topic filter controls', () => {
    const mixedFeed = () => [
      makeArticle(1, 'technology'),
      makeArticle(2, 'technology'),
      makeArticle(3, 'business'),
      makeArticle(4, 'science'),
    ];

    it('renders an "All topics" chip and a chip per present category with counts', async () => {
      renderMain();
      await act(async () => { mockFetchResolve(mixedFeed()); });
      const group = screen.getByRole('group', { name: /filter by topic/i });
      expect(within(group).getByRole('button', { name: /all topics/i })).toBeInTheDocument();
      expect(within(group).getByRole('button', { name: /technology 2/i })).toBeInTheDocument();
      expect(within(group).getByRole('button', { name: /business 1/i })).toBeInTheDocument();
      expect(within(group).getByRole('button', { name: /science 1/i })).toBeInTheDocument();
      // A category absent from the feed gets no chip.
      expect(within(group).queryByRole('button', { name: /sports/i })).not.toBeInTheDocument();
    });

    it('does not render a chip for categories with no articles', async () => {
      renderMain();
      await act(async () => { mockFetchResolve([makeArticle(1, 'technology')]); });
      const group = screen.getByRole('group', { name: /filter by topic/i });
      expect(within(group).queryByRole('button', { name: /business/i })).not.toBeInTheDocument();
    });

    it('selecting a topic filters the feed to that category and sets aria-pressed', async () => {
      renderMain();
      await act(async () => { mockFetchResolve(mixedFeed()); });
      expect(screen.getAllByTestId('article-card')).toHaveLength(4);

      const group = screen.getByRole('group', { name: /filter by topic/i });
      const bizChip = within(group).getByRole('button', { name: /business/i });
      fireEvent.click(bizChip);

      expect(bizChip).toHaveAttribute('aria-pressed', 'true');
      expect(within(group).getByRole('button', { name: /all topics/i })).toHaveAttribute('aria-pressed', 'false');
      expect(screen.getAllByTestId('article-card')).toHaveLength(1);
      expect(screen.getByText('Article 3')).toBeInTheDocument();
    });

    it('"All topics" restores the full feed', async () => {
      renderMain();
      await act(async () => { mockFetchResolve(mixedFeed()); });
      const group = screen.getByRole('group', { name: /filter by topic/i });
      fireEvent.click(within(group).getByRole('button', { name: /science/i }));
      expect(screen.getAllByTestId('article-card')).toHaveLength(1);
      fireEvent.click(within(group).getByRole('button', { name: /all topics/i }));
      expect(screen.getAllByTestId('article-card')).toHaveLength(4);
    });
  });

  describe('length filter controls', () => {
    it('renders All, <5 min, 5–9 min, 10+ min buttons', () => {
      renderMain();
      expect(screen.getByRole('button', { name: /^all$/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /<5 min/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /5.9 min/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /10\+ min/i })).toBeInTheDocument();
    });
  });

  describe('load more', () => {
    it('shows "Load more stories" button when articles exceed initial batch', async () => {
      renderMain();
      // Generate 25 articles to exceed the BATCH size of 24
      const manyArticles = Array.from({ length: 25 }, (_, i) => makeArticle(i + 1));
      await act(async () => {
        mockFetchResolve(manyArticles);
      });
      expect(screen.getByRole('button', { name: /load more stories/i })).toBeInTheDocument();
    });

    it('clicking "Load more stories" reveals additional articles', async () => {
      renderMain();
      const manyArticles = Array.from({ length: 25 }, (_, i) => makeArticle(i + 1));
      await act(async () => {
        mockFetchResolve(manyArticles);
      });
      const cards = screen.getAllByTestId('article-card');
      const initialCount = cards.length;

      fireEvent.click(screen.getByRole('button', { name: /load more stories/i }));

      const newCards = screen.getAllByTestId('article-card');
      expect(newCards.length).toBeGreaterThan(initialCount);
    });

    it('shows "You\'re caught up" when all articles are visible', async () => {
      renderMain();
      // Only 3 articles — well within BATCH of 24
      await act(async () => {
        mockFetchResolve([makeArticle(1), makeArticle(2), makeArticle(3)]);
      });
      expect(screen.getByText(/you're caught up/i)).toBeInTheDocument();
    });
  });
});
