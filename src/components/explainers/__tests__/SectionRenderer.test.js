import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../Themes';
import SectionRenderer from '../SectionRenderer';

// Stub INTERACTIVES so we don't need real lazy components in tests
jest.mock('../interactives/index', () => ({
  INTERACTIVES: {
    TestInteractive: () => <div data-testid="test-interactive">Interactive</div>,
  },
}));

const Wrapper = ({ children }) => (
  <ThemeProvider theme={lightTheme}>{children}</ThemeProvider>
);

const renderSections = (sections, props = {}) =>
  render(
    <SectionRenderer sections={sections} mode="simple" {...props} />,
    { wrapper: Wrapper }
  );

const makeSection = (type, content) => ({ type, content });

const multiModeSection = (type, simple, dev) => ({
  type,
  content: { simple, dev, interview: `Interview: ${simple}` },
});

describe('SectionRenderer', () => {
  describe('simple mode', () => {
    it('renders a text section', () => {
      const sections = [makeSection('what', 'This is the what section.')];
      renderSections(sections);
      expect(screen.getByText('This is the what section.')).toBeInTheDocument();
    });

    it('renders multi-mode content using the simple variant', () => {
      const sections = [multiModeSection('analogy', 'Simple analogy', 'Dev analogy')];
      renderSections(sections, { mode: 'simple' });
      expect(screen.getByText('Simple analogy')).toBeInTheDocument();
      expect(screen.queryByText('Dev analogy')).not.toBeInTheDocument();
    });

    it('renders the "dev" variant in dev mode', () => {
      const sections = [multiModeSection('analogy', 'Simple analogy', 'Dev analogy')];
      renderSections(sections, { mode: 'dev' });
      expect(screen.getByText('Dev analogy')).toBeInTheDocument();
      expect(screen.queryByText('Simple analogy')).not.toBeInTheDocument();
    });

    it('shows the WHAT IS THIS label for the what section', () => {
      const sections = [makeSection('what', 'The what.')];
      renderSections(sections);
      expect(screen.getByText(/what is this/i)).toBeInTheDocument();
    });

    it('shows the THINK OF IT LIKE label for the analogy section', () => {
      const sections = [multiModeSection('analogy', 'Think like this.', 'Dev analogy.')];
      renderSections(sections);
      expect(screen.getByText(/think of it like/i)).toBeInTheDocument();
    });

    it('renders deeperDive with its links in simple mode', () => {
      const sections = [{
        type: 'deeperDive',
        content: 'Deeper explanation.',
        links: [{ url: 'https://example.com', label: 'Read more' }],
      }];
      renderSections(sections, { mode: 'simple' });
      expect(screen.getByText('Deeper explanation.')).toBeInTheDocument();
      expect(screen.getByText('Read more')).toBeInTheDocument();
    });

    it('parses step-based content into an ordered list', () => {
      const content = 'Here is the process. (1) First step. (2) Second step. (3) Third step.';
      const sections = [makeSection('howItWorks', content)];
      renderSections(sections);
      const items = screen.getAllByRole('listitem');
      expect(items.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('diagram mode', () => {
    const diagramProps = { mode: 'diagram' };

    it('renders the interactive component first', () => {
      const sections = [
        makeSection('what', 'Some description.'),
        { type: 'visual' },
      ];
      const { container } = render(
        <SectionRenderer
          sections={sections}
          interactiveId="TestInteractive"
          mode="diagram"
        />,
        { wrapper: Wrapper }
      );
      const testInteractive = screen.getByTestId('test-interactive');
      expect(testInteractive).toBeInTheDocument();
    });

    it('skips the visual section (already shown above)', () => {
      const sections = [{ type: 'visual' }];
      const { container } = render(
        <SectionRenderer
          sections={sections}
          interactiveId="TestInteractive"
          mode="diagram"
        />,
        { wrapper: Wrapper }
      );
      // Only one interactive — the one rendered at the top
      expect(screen.getAllByTestId('test-interactive')).toHaveLength(1);
    });

    it('skips the confusion section', () => {
      const sections = [multiModeSection('confusion', 'Common confusion text.', 'Dev confusion.')];
      renderSections(sections, diagramProps);
      expect(screen.queryByText('Common confusion text.')).not.toBeInTheDocument();
    });

    it('skips the why section', () => {
      const sections = [multiModeSection('why', 'Why it matters text.', 'Dev why text.')];
      renderSections(sections, diagramProps);
      expect(screen.queryByText('Why it matters text.')).not.toBeInTheDocument();
    });

    it('skips the example section', () => {
      const sections = [multiModeSection('example', 'Real example here.', 'Dev example.')];
      renderSections(sections, diagramProps);
      expect(screen.queryByText('Real example here.')).not.toBeInTheDocument();
    });

    it('skips the deeperDive section', () => {
      const sections = [{
        type: 'deeperDive',
        content: 'Deep dive content.',
        links: [],
      }];
      renderSections(sections, diagramProps);
      expect(screen.queryByText('Deep dive content.')).not.toBeInTheDocument();
    });

    it('truncates text sections to the first 2 sentences', () => {
      const longText = 'First sentence. Second sentence. Third sentence. Fourth sentence.';
      const sections = [makeSection('what', longText)];
      renderSections(sections, diagramProps);
      // First two sentences should appear
      expect(screen.getByText(/First sentence\. Second sentence\./)).toBeInTheDocument();
      // Third sentence should NOT appear
      expect(screen.queryByText(/Third sentence/)).not.toBeInTheDocument();
    });

    it('uses the simple variant of multi-mode sections for non-skipped types', () => {
      const sections = [multiModeSection('what', 'Simple short. Done.', 'Dev long version is much more complex.')];
      renderSections(sections, diagramProps);
      expect(screen.getByText(/Simple short\./)).toBeInTheDocument();
      expect(screen.queryByText(/Dev long/)).not.toBeInTheDocument();
    });

    it('skips the analogy section', () => {
      const sections = [multiModeSection('analogy', 'An analogy.', 'Dev analogy.')];
      renderSections(sections, diagramProps);
      expect(screen.queryByText('An analogy.')).not.toBeInTheDocument();
    });

    it('skips the takeaway section', () => {
      const sections = [makeSection('takeaway', 'Key takeaway text.')];
      renderSections(sections, diagramProps);
      expect(screen.queryByText('Key takeaway text.')).not.toBeInTheDocument();
    });

    it('does not parse step content into ordered lists in diagram mode', () => {
      const content = '(1) First step. (2) Second step. (3) Third step.';
      const sections = [makeSection('what', content)];
      renderSections(sections, diagramProps);
      // Should not render an ordered list
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });
  });
});
