import React from 'react';
import styled from 'styled-components';

/**
 * A content-derived diagram for Diagram mode.
 *
 * Most explainers ship a bespoke interactive (see interactives/index.js), but
 * ~60% do not. For those, Diagram mode would otherwise render no visual at all —
 * just truncated prose. This builds a diagram from the explainer's own content:
 *
 *   1. A numbered step-flow when "How it works" genuinely enumerates stages
 *      ("...four chained stages: A. B. C." or "(1)... (2)...").
 *   2. Otherwise a compact section map (What → Why → How → Takeaway, one line
 *      each) so every explainer still gets a meaningful visual overview.
 */

const resolveSimple = (content) => {
  if (!content) return '';
  if (typeof content === 'string') return content;
  return content.simple || content.dev || content.interview || '';
};

const NUMBER_WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };

const splitSentences = (text) =>
  (text.match(/[^.!?]+[.!?]+/g) || (text ? [text] : []))
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

const firstSentence = (text) => splitSentences(text)[0] || (text || '').trim();

// Numbered-marker steps: "(1) ... (2) ..." or "Step/Stage/Phase N ...".
const NUMBERED = /\(\d+\)\s*|(?:^|\s)(?:Step|Stage|Phase)\s+\d+[:.)]\s*/gi;

// Build an ordered step-flow from a "How it works" paragraph — but only when the
// text is genuinely enumerated (announced count, or numbered markers). Returns
// null otherwise, so flowing prose is never forced into a fake flow.
const buildStepFlow = (text) => {
  if (!text) return null;

  // (a) Announced count: "...four chained stages: A. B. C. <caption>"
  const countMatch = text.match(/\b(two|three|four|five|six|seven|eight|\d+)\b[^.:]*\b(stages?|steps?|phases?|parts?)\s*:/i);
  const colonIdx = text.indexOf(':');
  if (countMatch && colonIdx !== -1) {
    const intro = text.slice(0, colonIdx).trim();
    let steps = splitSentences(text.slice(colonIdx + 1).trim());
    const word = countMatch[1].toLowerCase();
    const declared = NUMBER_WORDS[word] ?? parseInt(word, 10);
    let caption = null;
    if (declared && steps.length > declared) {
      caption = steps.slice(declared).join(' ');
      steps = steps.slice(0, declared);
    }
    if (steps.length >= 2) return { intro, steps, caption };
  }

  // (b) Numbered markers.
  const parts = text.split(NUMBERED).map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 3 && (text.match(NUMBERED) || []).length >= 2) {
    // If there is an unnumbered lead-in, treat it as the intro.
    const leadIn = text.search(NUMBERED) > 0;
    const intro = leadIn ? parts[0] : null;
    const steps = leadIn ? parts.slice(1) : parts;
    if (steps.length >= 2) return { intro, steps, caption: null };
  }

  return null;
};

const SECTION_LABELS = {
  what: 'What',
  why: 'Why',
  howItWorks: 'How',
  takeaway: 'Takeaway',
};

// Fallback: a one-line-per-section map of the explainer's argument.
const buildSectionMap = (sections) => {
  const order = ['what', 'why', 'howItWorks', 'takeaway'];
  const nodes = order
    .map((type) => {
      const section = sections.find((s) => s.type === type);
      if (!section) return null;
      const text = firstSentence(resolveSimple(section.content));
      if (!text) return null;
      return { label: SECTION_LABELS[type], text };
    })
    .filter(Boolean);
  return nodes.length >= 2 ? nodes : null;
};

const VisualWrapper = styled.div`
  margin: 2.5rem 0;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  padding: 1.5rem;
`;

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
`;

const DiagramLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin: 0 0 0.75rem;
`;

const Intro = styled.p`
  font-family: var(--font-read);
  font-size: 0.95rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.text};
  margin: 0 0 1.25rem;
`;

const Node = styled.div`
  display: flex;
  gap: 0.7rem;
  align-items: flex-start;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.body};
  padding: 0.7rem 0.9rem;
`;

const NodeNum = styled.span`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  color: ${({ theme }) => theme.accent};
  border: 1px solid ${({ theme }) => theme.accent};
  border-radius: 50%;
  width: 1.5rem;
  height: 1.5rem;
  min-width: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const NodeTag = styled.span`
  font-family: var(--font-mono);
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  min-width: 4.5rem;
  padding-top: 0.15rem;
`;

const NodeText = styled.span`
  font-family: var(--font-read);
  font-size: 0.92rem;
  line-height: 1.45;
  color: ${({ theme }) => theme.text};
`;

const Connector = styled.div`
  align-self: center;
  color: ${({ theme }) => theme.textSecondary};
  font-family: var(--font-mono);
  font-size: 0.9rem;
  line-height: 1;
  padding: 0.3rem 0;
`;

const Caption = styled.p`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  line-height: 1.5;
  color: ${({ theme }) => theme.textSecondary};
  margin: 1.25rem 0 0;
`;

const GeneratedDiagram = ({ sections }) => {
  const how = sections.find((s) => s.type === 'howItWorks');
  const flow = buildStepFlow(resolveSimple(how?.content));

  if (flow) {
    return (
      <VisualWrapper>
        <Wrap role="img" aria-label="Flow diagram of the steps described in this explainer">
          <DiagramLabel>Flow</DiagramLabel>
          {flow.intro && <Intro>{flow.intro}.</Intro>}
          {flow.steps.map((step, i) => (
            <React.Fragment key={i}>
              <Node>
                <NodeNum aria-hidden="true">{i + 1}</NodeNum>
                <NodeText>{step}</NodeText>
              </Node>
              {i < flow.steps.length - 1 && <Connector aria-hidden="true">↓</Connector>}
            </React.Fragment>
          ))}
          {flow.caption && <Caption>{flow.caption}</Caption>}
        </Wrap>
      </VisualWrapper>
    );
  }

  const map = buildSectionMap(sections);
  if (!map) return null;

  return (
    <VisualWrapper>
      <Wrap role="img" aria-label="Diagram mapping the structure of this explainer">
        <DiagramLabel>Overview</DiagramLabel>
        {map.map((node, i) => (
          <React.Fragment key={i}>
            <Node>
              <NodeTag aria-hidden="true">{node.label}</NodeTag>
              <NodeText>{node.text}</NodeText>
            </Node>
            {i < map.length - 1 && <Connector aria-hidden="true">↓</Connector>}
          </React.Fragment>
        ))}
      </Wrap>
    </VisualWrapper>
  );
};

export default GeneratedDiagram;
