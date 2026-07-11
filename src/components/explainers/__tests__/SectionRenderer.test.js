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

  // When an explainer has no bespoke interactive, diagram mode builds a flow
  // diagram from the content so every article still shows a visual.
  describe('diagram mode — generated flow diagram (no interactive)', () => {
    const howItWorks = makeSection(
      'howItWorks',
      'The system runs four chained stages: Fetch the data. Clean the records. Rank the results. Render the page. Each stage depends on the previous one.'
    );

    it('renders a "Flow" diagram when no interactiveId is provided', () => {
      renderSections([howItWorks], { mode: 'diagram' });
      expect(screen.getByText(/^Flow$/)).toBeInTheDocument();
    });

    it('renders each announced stage as a numbered node', () => {
      renderSections([howItWorks], { mode: 'diagram' });
      expect(screen.getByText('Fetch the data.')).toBeInTheDocument();
      expect(screen.getByText('Clean the records.')).toBeInTheDocument();
      expect(screen.getByText('Rank the results.')).toBeInTheDocument();
      expect(screen.getByText('Render the page.')).toBeInTheDocument();
    });

    it('caps nodes to the announced count and shows the remainder as a caption', () => {
      renderSections([howItWorks], { mode: 'diagram' });
      // "four ... stages" → exactly four nodes; the trailing sentence is a caption.
      expect(screen.getByText(/Each stage depends on the previous one\./)).toBeInTheDocument();
      const diagram = screen.getByRole('img', { name: /flow diagram/i });
      expect(diagram).toBeInTheDocument();
    });

    it('does NOT render the generated diagram when a real interactive exists', () => {
      const sections = [howItWorks, { type: 'visual' }];
      render(
        <SectionRenderer sections={sections} interactiveId="TestInteractive" mode="diagram" />,
        { wrapper: Wrapper }
      );
      expect(screen.getByTestId('test-interactive')).toBeInTheDocument();
      expect(screen.queryByText(/^Flow$/)).not.toBeInTheDocument();
    });

    it('does not force flowing prose into a fake flow (no announced steps)', () => {
      // A single "how it works" paragraph with no enumeration must not become a flow.
      const prose = makeSection(
        'howItWorks',
        'The scheduler picks the next task and runs it. When it finishes, the loop repeats.'
      );
      renderSections([prose], { mode: 'diagram' });
      expect(screen.queryByText(/^Flow$/)).not.toBeInTheDocument();
    });

    it('renders no diagram (and does not crash) when there is only one section', () => {
      const sections = [makeSection('what', 'A single sentence with nothing to enumerate.')];
      renderSections(sections, { mode: 'diagram' });
      expect(screen.queryByText(/^Flow$/)).not.toBeInTheDocument();
      expect(screen.queryByText(/^Overview$/)).not.toBeInTheDocument();
      // The truncated prose still renders.
      expect(screen.getByText(/A single sentence/)).toBeInTheDocument();
    });
  });

  // When there are no enumerated steps, diagram mode still shows a compact
  // section map so every explainer gets a visual overview.
  describe('diagram mode — generated section map (no interactive, no steps)', () => {
    const sections = [
      makeSection('what', 'It is a caching layer. It sits in front of the database.'),
      makeSection('why', 'Reads get much faster. Load on the database drops.'),
      makeSection('takeaway', 'Use it for read-heavy workloads. Avoid it for write-heavy ones.'),
    ];

    it('renders an "Overview" map when howItWorks has no enumerated steps', () => {
      renderSections(sections, { mode: 'diagram' });
      expect(screen.getByText(/^Overview$/)).toBeInTheDocument();
      expect(screen.getByRole('img', { name: /structure of this explainer/i })).toBeInTheDocument();
    });

    it('uses the first sentence of each section as a node', () => {
      renderSections(sections, { mode: 'diagram' });
      expect(screen.getByText('It is a caching layer.')).toBeInTheDocument();
      expect(screen.getByText('Reads get much faster.')).toBeInTheDocument();
      // Takeaway prose is skipped in diagram mode, but the map still surfaces it.
      expect(screen.getByText('Use it for read-heavy workloads.')).toBeInTheDocument();
    });
  });
});
