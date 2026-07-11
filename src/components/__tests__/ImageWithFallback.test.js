import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../Themes';
import ImageWithFallback from '../ImageWithFallback';

const Wrapper = ({ children }) => (
  <ThemeProvider theme={lightTheme}>{children}</ThemeProvider>
);

const renderImg = (props = {}) =>
  render(<ImageWithFallback src="https://example.com/img.jpg" alt="Test" {...props} />, {
    wrapper: Wrapper,
  });

describe('ImageWithFallback', () => {
  it('renders an img element', () => {
    renderImg();
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('uses loading="lazy" by default', () => {
    renderImg();
    expect(screen.getByRole('img')).toHaveAttribute('loading', 'lazy');
  });

  it('does not set fetchpriority by default', () => {
    renderImg();
    // fetchpriority should be absent or undefined when priority=false
    const img = screen.getByRole('img');
    expect(img.getAttribute('fetchpriority')).toBeNull();
  });

  it('sets loading="eager" when priority=true', () => {
    renderImg({ priority: true });
    expect(screen.getByRole('img')).toHaveAttribute('loading', 'eager');
  });

  it('sets fetchpriority="high" when priority=true', () => {
    renderImg({ priority: true });
    expect(screen.getByRole('img')).toHaveAttribute('fetchpriority', 'high');
  });

  it('forwards width and height attributes', () => {
    renderImg({ width: 800, height: 450 });
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('width', '800');
    expect(img).toHaveAttribute('height', '450');
  });

  it('passes alt text through to the img', () => {
    renderImg({ alt: 'Descriptive text' });
    expect(screen.getByAltText('Descriptive text')).toBeInTheDocument();
  });

  it('shows the fallback UI when the image errors', () => {
    renderImg({ src: 'https://example.com/broken.jpg' });
    const img = screen.queryByRole('img');
    act(() => {
      if (img) img.dispatchEvent(new Event('error'));
    });
    expect(screen.queryByText(/journal/i)).toBeInTheDocument();
  });

  it('shows fallback immediately when src is empty string', () => {
    renderImg({ src: '' });
    // No img should be shown; fallback renders
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText(/journal/i)).toBeInTheDocument();
  });

  it('shows fallback immediately when src is null', () => {
    renderImg({ src: null });
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('resets to loading state when src prop changes', () => {
    const { rerender } = renderImg({ src: 'https://example.com/first.jpg' });
    rerender(
      <Wrapper>
        <ImageWithFallback src="https://example.com/second.jpg" alt="Test" />
      </Wrapper>
    );
    // After src change, image should be present (not in error state)
    expect(screen.getByRole('img')).toBeInTheDocument();
  });
});
