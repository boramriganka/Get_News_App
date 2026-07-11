import React from 'react';
import { render } from '@testing-library/react';
import { useRobotsMeta } from '../useRobotsMeta';

// Probe component that applies the hook so we can mount/unmount it.
const Probe = ({ content }) => {
  useRobotsMeta(content);
  return null;
};

const robotsMeta = () => document.querySelector('meta[name="robots"]');

describe('useRobotsMeta', () => {
  afterEach(() => {
    // Clean any leftover robots tags between tests.
    document.querySelectorAll('meta[name="robots"]').forEach((m) => m.remove());
  });

  it('injects a <meta name="robots"> tag with the given content (PRD §10.3)', () => {
    expect(robotsMeta()).toBeNull();
    render(<Probe content="noindex, follow" />);
    expect(robotsMeta()).not.toBeNull();
    expect(robotsMeta().getAttribute('content')).toBe('noindex, follow');
  });

  it('supports noindex, nofollow for studio/personal routes', () => {
    render(<Probe content="noindex, nofollow" />);
    expect(robotsMeta().getAttribute('content')).toBe('noindex, nofollow');
  });

  it('removes the tag on unmount when it created the tag', () => {
    const { unmount } = render(<Probe content="noindex, follow" />);
    expect(robotsMeta()).not.toBeNull();
    unmount();
    expect(robotsMeta()).toBeNull();
  });

  it('does not create a duplicate tag — a single robots meta is reused', () => {
    render(<Probe content="noindex, follow" />);
    expect(document.querySelectorAll('meta[name="robots"]')).toHaveLength(1);
  });

  it('restores a pre-existing robots value on unmount instead of deleting it', () => {
    // Simulate a page that already declared a default robots policy.
    const existing = document.createElement('meta');
    existing.name = 'robots';
    existing.content = 'index, follow';
    document.head.appendChild(existing);

    const { unmount } = render(<Probe content="noindex, follow" />);
    // Hook overrode it while mounted…
    expect(robotsMeta().getAttribute('content')).toBe('noindex, follow');

    unmount();
    // …and restored the original on cleanup (tag not removed).
    expect(robotsMeta()).not.toBeNull();
    expect(robotsMeta().getAttribute('content')).toBe('index, follow');
  });

  it('updates the content when the argument changes', () => {
    const { rerender } = render(<Probe content="noindex, follow" />);
    expect(robotsMeta().getAttribute('content')).toBe('noindex, follow');
    rerender(<Probe content="noindex, nofollow" />);
    expect(robotsMeta().getAttribute('content')).toBe('noindex, nofollow');
  });
});
