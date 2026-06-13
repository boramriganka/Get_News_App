// Smoke-renders every radar surface against the committed data files, so a
// pipeline schema drift that would break the UI fails in CI, not on deploy.

import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../Themes';
import RadarHome from './RadarHome';
import RadarPostPage from './RadarPostPage';
import DigestPage from './DigestPage';
import QueuePage from './QueuePage';
import { posts, signals, clusters } from '../../radar/radarData';

global.IS_REACT_ACT_ENVIRONMENT = true;

const renderAt = (path) => {
  const div = document.createElement('div');
  const root = createRoot(div);
  act(() => {
    root.render(
      <ThemeProvider theme={lightTheme}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/radar" element={<RadarHome />} />
            <Route path="/radar/post/:id" element={<RadarPostPage />} />
            <Route path="/radar/digest/:period" element={<DigestPage />} />
            <Route path="/radar/queue" element={<QueuePage />} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    );
  });
  const html = div.innerHTML;
  act(() => root.unmount());
  return html;
};

it('radar data files parse into the expected shapes', () => {
  expect(Array.isArray(signals)).toBe(true);
  expect(Array.isArray(clusters)).toBe(true);
  expect(Array.isArray(posts)).toBe(true);
  for (const signal of signals) {
    expect(typeof signal.id).toBe('string');
    expect(typeof signal.url).toBe('string');
    expect(typeof signal.importanceScore).toBe('number');
    expect(Array.isArray(signal.tags)).toBe(true);
  }
});

it('renders the radar home with the signal stream', () => {
  const html = renderAt('/radar');
  expect(html).toContain('Signal stream');
});

it('renders every stored post through the approved block registry', () => {
  for (const post of posts) {
    const html = renderAt(`/radar/post/${post.id}`);
    expect(html).toContain(post.title.slice(0, 20));
  }
});

it('renders daily and weekly digests and the editorial queue', () => {
  renderAt('/radar/digest/daily');
  renderAt('/radar/digest/weekly');
  renderAt('/radar/queue');
});
