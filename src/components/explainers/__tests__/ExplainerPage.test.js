import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../Themes';
import ExplainerPage from '../ExplainerPage';
import allExplainers from '../../../explainers/index';

// Prevent useDocumentTitle from mutating document.title in every test
jest.mock('../../../hooks/useDocumentTitle', () => ({
  useDocumentTitle: () => {},
}));

jest.mock('../../../hooks/usePageMeta', () => ({
  usePageMeta: () => {},
}));

// Stub ContextBridge so we don't need bridge data
jest.mock('../../contextBridge/ContextBridge', () => () => null);

jest.mock('../../../data/contextBridges', () => ({
  getBridgesForExplainer: () => [],
}));

// Stub SectionRenderer to keep tests focused on ExplainerPage logic
jest.mock('../SectionRenderer', () => ({ sections, mode }) => (
  <div data-testid="section-renderer" data-mode={mode}>
    {sections.map((s, i) => <div key={i} data-section-type={s.type} />)}
  </div>
));

const FIRST_EXPLAINER = allExplainers[0];

// Clear localStorage before each test so persisted mode doesn't bleed
beforeEach(() => {
  localStorage.clear();
});

const renderAt = (slug, searchParams = '') =>
  render(
    <ThemeProvider theme={lightTheme}>
      <MemoryRouter initialEntries={[`/explained/${slug}${searchParams}`]}>
        <Routes>
          <Route path="/explained/:slug" element={<ExplainerPage />} />
          <Route path="/" element={<div>Home</div>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );

describe('ExplainerPage', () => {
  describe('initial render', () => {
    it('renders the explainer title', () => {
      renderAt(FIRST_EXPLAINER.slug);
      expect(screen.getByText(FIRST_EXPLAINER.title)).toBeInTheDocument();
    });

    it('renders the explainer promise (subheadline)', () => {
      renderAt(FIRST_EXPLAINER.slug);
      expect(screen.getByText(FIRST_EXPLAINER.promise)).toBeInTheDocument();
    });

    it('shows the reading time in meta', () => {
      renderAt(FIRST_EXPLAINER.slug);
      expect(screen.getByText(new RegExp(`${FIRST_EXPLAINER.readingTime}\\s*min read`))).toBeInTheDocument();
    });
  });

  describe('level selector', () => {
    it('renders Simple, Technical, and Diagram buttons', () => {
      renderAt(FIRST_EXPLAINER.slug);
      expect(screen.getByRole('button', { name: /simple/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /technical/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /diagram/i })).toBeInTheDocument();
    });

    it('Simple button is active by default (aria-pressed="true")', () => {
      renderAt(FIRST_EXPLAINER.slug);
      expect(screen.getByRole('button', { name: /simple/i })).toHaveAttribute('aria-pressed', 'true');
    });

    it('clicking Technical activates it and deactivates Simple', () => {
      renderAt(FIRST_EXPLAINER.slug);
      fireEvent.click(screen.getByRole('button', { name: /technical/i }));
      expect(screen.getByRole('button', { name: /technical/i })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: /simple/i })).toHaveAttribute('aria-pressed', 'false');
    });

    it('clicking Diagram activates it', () => {
      renderAt(FIRST_EXPLAINER.slug);
      fireEvent.click(screen.getByRole('button', { name: /diagram/i }));
      expect(screen.getByRole('button', { name: /diagram/i })).toHaveAttribute('aria-pressed', 'true');
    });

    it('clicking Technical passes mode="dev" to SectionRenderer', () => {
      renderAt(FIRST_EXPLAINER.slug);
      fireEvent.click(screen.getByRole('button', { name: /technical/i }));
      expect(screen.getByTestId('section-renderer')).toHaveAttribute('data-mode', 'dev');
    });

    it('clicking Diagram passes mode="diagram" to SectionRenderer', () => {
      renderAt(FIRST_EXPLAINER.slug);
      fireEvent.click(screen.getByRole('button', { name: /diagram/i }));
      expect(screen.getByTestId('section-renderer')).toHaveAttribute('data-mode', 'diagram');
    });

    it('clicking Simple after Technical restores simple mode', () => {
      renderAt(FIRST_EXPLAINER.slug);
      fireEvent.click(screen.getByRole('button', { name: /technical/i }));
      fireEvent.click(screen.getByRole('button', { name: /simple/i }));
      expect(screen.getByTestId('section-renderer')).toHaveAttribute('data-mode', 'simple');
    });

    it('reads initial mode from ?level=dev URL param', () => {
      renderAt(FIRST_EXPLAINER.slug, '?level=dev');
      expect(screen.getByRole('button', { name: /technical/i })).toHaveAttribute('aria-pressed', 'true');
    });

    it('reads initial mode from ?level=diagram URL param', () => {
      renderAt(FIRST_EXPLAINER.slug, '?level=diagram');
      expect(screen.getByRole('button', { name: /diagram/i })).toHaveAttribute('aria-pressed', 'true');
    });

    it('ignores unknown ?level values and defaults to simple', () => {
      renderAt(FIRST_EXPLAINER.slug, '?level=gobbledygook');
      expect(screen.getByRole('button', { name: /simple/i })).toHaveAttribute('aria-pressed', 'true');
    });

    it('shows the hint text for the active level', () => {
      renderAt(FIRST_EXPLAINER.slug);
      // Simple hint: "Plain language, no jargon."
      expect(screen.getByText(/no jargon/i)).toBeInTheDocument();
    });

    it('shows the mode banner for the active level', () => {
      renderAt(FIRST_EXPLAINER.slug);
      // Simple mode banner text
      expect(screen.getByText(/viewing simple explanation/i)).toBeInTheDocument();
    });

    it('mode banner changes when Technical is selected', () => {
      renderAt(FIRST_EXPLAINER.slug);
      fireEvent.click(screen.getByRole('button', { name: /technical/i }));
      expect(screen.getByText(/viewing technical explanation/i)).toBeInTheDocument();
    });

    it('mode banner changes when Diagram is selected', () => {
      renderAt(FIRST_EXPLAINER.slug);
      fireEvent.click(screen.getByRole('button', { name: /diagram/i }));
      expect(screen.getByText(/viewing diagram overview/i)).toBeInTheDocument();
    });

    it('hint text changes when Diagram is selected', () => {
      renderAt(FIRST_EXPLAINER.slug);
      fireEvent.click(screen.getByRole('button', { name: /diagram/i }));
      // Diagram hint: "Visual overview — minimal text, maximum clarity."
      expect(screen.getByText(/minimal text/i)).toBeInTheDocument();
    });
  });

  describe('navigation and article structure', () => {
    it('renders a back link to Explainers home', () => {
      renderAt(FIRST_EXPLAINER.slug);
      expect(screen.getByRole('link', { name: /back to all explainers/i })).toHaveAttribute('href', '/');
    });

    it('renders an article element wrapping the content', () => {
      renderAt(FIRST_EXPLAINER.slug);
      expect(document.querySelector('article')).toBeInTheDocument();
    });

    it('renders author block with author name', () => {
      renderAt(FIRST_EXPLAINER.slug);
      expect(screen.getByText(/mriganka bora/i)).toBeInTheDocument();
    });
  });

  describe('feedback section', () => {
    it('renders Yes, Partly, and Not really feedback buttons', () => {
      renderAt(FIRST_EXPLAINER.slug);
      expect(screen.getByRole('button', { name: /yes/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /partly/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /not really/i })).toBeInTheDocument();
    });

    it('clicking Yes marks it as selected (aria-pressed="true")', () => {
      renderAt(FIRST_EXPLAINER.slug);
      const yesBtn = screen.getByRole('button', { name: /^yes$/i });
      fireEvent.click(yesBtn);
      expect(yesBtn).toHaveAttribute('aria-pressed', 'true');
    });

    it('clicking Partly shows a thank-you message', () => {
      renderAt(FIRST_EXPLAINER.slug);
      fireEvent.click(screen.getByRole('button', { name: /partly/i }));
      expect(screen.getByText(/keep refining/i)).toBeInTheDocument();
    });

    it('clicking Not really shows a clarification message', () => {
      renderAt(FIRST_EXPLAINER.slug);
      fireEvent.click(screen.getByRole('button', { name: /not really/i }));
      expect(screen.getByText(/work on making this clearer/i)).toBeInTheDocument();
    });
  });

  describe('unknown slug', () => {
    it('redirects to / for a slug that does not exist', () => {
      renderAt('this-slug-does-not-exist-xyz');
      expect(screen.getByText('Home')).toBeInTheDocument();
    });
  });

  describe('RSS and newsletter', () => {
    it('renders an RSS feed link', () => {
      renderAt(FIRST_EXPLAINER.slug);
      const rssLink = screen.getByRole('link', { name: /rss feed/i });
      expect(rssLink).toHaveAttribute('href', '/rss.xml');
    });

    it('renders an Atom feed link', () => {
      renderAt(FIRST_EXPLAINER.slug);
      const atomLink = screen.getByRole('link', { name: /atom feed/i });
      expect(atomLink).toHaveAttribute('href', '/atom.xml');
    });
  });
});
