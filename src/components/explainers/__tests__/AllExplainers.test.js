import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../Themes';
import AllExplainers from '../AllExplainers';
import allExplainers from '../../../explainers/index';

jest.mock('../../../hooks/useDocumentTitle', () => ({ useDocumentTitle: () => {} }));
jest.mock('../../../hooks/usePageMeta', () => ({ usePageMeta: () => {} }));

const renderAt = (initial = '/explained') =>
  render(
    <ThemeProvider theme={lightTheme}>
      <MemoryRouter initialEntries={[initial]}>
        <Routes>
          <Route path="/explained" element={<AllExplainers />} />
          <Route path="/" element={<div>Home</div>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );

const cardLinks = () =>
  screen.getAllByRole('link').filter((a) => (a.getAttribute('href') || '').startsWith('/explained/'));

describe('AllExplainers', () => {
  it('lists every registered explainer by default', () => {
    renderAt();
    expect(cardLinks()).toHaveLength(allExplainers.length);
    expect(screen.getByText(new RegExp(`Showing ${allExplainers.length} of ${allExplainers.length}`))).toBeInTheDocument();
  });

  it('renders a topic filter group and a sort control', () => {
    renderAt();
    expect(screen.getByRole('group', { name: /filter by topic/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/sort explainers/i)).toBeInTheDocument();
  });

  it('the "All" chip is pressed by default', () => {
    renderAt();
    expect(screen.getByRole('button', { name: /^All/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('filtering by a category narrows the list and sets aria-pressed', () => {
    renderAt();
    const aiCount = allExplainers.filter((e) => e.category === 'ai').length;
    const aiChip = screen.getByRole('button', { name: /^AI/ });
    fireEvent.click(aiChip);
    expect(aiChip).toHaveAttribute('aria-pressed', 'true');
    expect(cardLinks()).toHaveLength(aiCount);
  });

  it('reads the initial category from the URL (?category=ai)', () => {
    const aiCount = allExplainers.filter((e) => e.category === 'ai').length;
    renderAt('/explained?category=ai');
    expect(screen.getByRole('button', { name: /^AI/ })).toHaveAttribute('aria-pressed', 'true');
    expect(cardLinks()).toHaveLength(aiCount);
  });

  it('search filters by title/promise text', () => {
    renderAt();
    fireEvent.change(screen.getByLabelText(/search explainers/i), { target: { value: 'zzzznope' } });
    expect(cardLinks()).toHaveLength(0);
    expect(screen.getByText(/no explainers match/i)).toBeInTheDocument();
  });

  it('sorting A–Z orders cards alphabetically by title', () => {
    renderAt();
    fireEvent.change(screen.getByLabelText(/sort explainers/i), { target: { value: 'az' } });
    const titles = cardLinks().map((a) => within(a).getByRole('heading').textContent);
    const sorted = [...titles].sort((x, y) => x.localeCompare(y));
    expect(titles).toEqual(sorted);
  });

  it('shows a Clear filters action in the empty state', () => {
    renderAt('/explained?q=zzzznope');
    expect(screen.getByRole('button', { name: /clear filters/i })).toBeInTheDocument();
  });
});
