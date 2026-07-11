import React, { Suspense } from 'react';
import styled from 'styled-components';
import { INTERACTIVES } from './interactives/index';
import GeneratedDiagram from './GeneratedDiagram';

const resolveContent = (content, mode) => {
  if (!content) return null;
  if (typeof content === 'string') return content;
  return content[mode] || content.dev || content.simple || '';
};

// For diagram mode: take first N complete sentences from text
const firstSentences = (text, n) => {
  if (!text) return '';
  const matches = text.match(/[^.!?]*[.!?]+/g);
  if (!matches) return text;
  return matches.slice(0, n).join(' ').trim();
};

// Diagram mode shows only the key "what" + "howItWorks" + visual — skip the rest
const DIAGRAM_SKIP = new Set(['confusion', 'why', 'example', 'deeperDive', 'analogy', 'takeaway']);

const STEP_REGEXES = [
  /\(\d+\)\s*/g,
  /Step\s+\d+[:.]\s*/gi,
  /Stage\s+\d+[:.]\s*/gi,
  /Rule\s+\d+\s*[-:.]\s*/gi,
  /Phase\s+\d+[:.]\s*/gi,
];

const parseSteps = (text) => {
  for (const regex of STEP_REGEXES) {
    regex.lastIndex = 0;
    const matches = [...text.matchAll(regex)];
    if (matches.length < 2) continue;
    regex.lastIndex = 0;
    const parts = text.split(regex).map((s) => s.trim()).filter((s) => s.length > 0);
    if (parts.length < 2) continue;
    const firstMatchIndex = matches[0].index;
    const hasIntro = firstMatchIndex > 0;
    const intro = hasIntro ? parts[0] : null;
    const items = hasIntro ? parts.slice(1) : parts;
    if (items.length >= 2) return { intro, items };
  }
  return null;
};

const Prose = styled.p`
  font-family: var(--font-read);
  font-size: 1.05rem;
  line-height: 1.75;
  color: ${({ theme }) => theme.text};
  margin: 0;
`;

const ProseIntro = styled.p`
  font-family: var(--font-read);
  font-size: 1.05rem;
  line-height: 1.75;
  color: ${({ theme }) => theme.text};
  margin: 0 0 0.75rem;
`;

const StepList = styled.ol`
  font-family: var(--font-read);
  font-size: 1.05rem;
  line-height: 1.75;
  color: ${({ theme }) => theme.text};
  margin: 0;
  padding-left: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const StepItem = styled.li`
  padding-left: 0.25rem;
`;

const SectionBlock = styled.div`
  margin: 2.5rem 0;
`;

const SectionLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 0.75rem;
`;

const VisualWrapper = styled.div`
  margin: 2.5rem 0;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  padding: 1.5rem;
`;

const SuspenseFallback = styled.div`
  min-height: 280px;
  background: ${({ theme }) => theme.surface};
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: ${({ theme }) => theme.textSecondary};
  letter-spacing: 0.06em;
`;

const DeepDiveWrapper = styled.details`
  margin: 2.5rem 0;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  overflow: hidden;

  summary {
    padding: 1rem 1.25rem;
    cursor: pointer;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textSecondary};
    list-style: none;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: color 0.2s;

    &:hover { color: ${({ theme }) => theme.text}; }
    &::-webkit-details-marker { display: none; }
  }

  &[open] summary {
    border-bottom: 1px solid ${({ theme }) => theme.border};
    color: ${({ theme }) => theme.text};
  }
`;

const DeepDiveContent = styled.div`
  padding: 1.25rem;
  font-family: var(--font-read);
  font-size: 0.95rem;
  line-height: 1.7;
  color: ${({ theme }) => theme.textSecondary};
`;

const DeepDiveLinks = styled.div`
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

const DeepDiveLink = styled.a`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: ${({ theme }) => theme.accent};
  letter-spacing: 0.04em;

  &:hover { text-decoration: underline; }
`;

const SECTION_LABELS = {
  what: 'What is this',
  analogy: 'Think of it like',
  why: 'Why it matters',
  howItWorks: 'How it works',
  example: 'Real example',
  confusion: 'Common confusion',
  takeaway: 'Key takeaway',
};

const SectionRenderer = ({ sections, interactiveId, mode }) => {
  const Interactive = interactiveId ? INTERACTIVES[interactiveId] : null;
  const isDiagram = mode === 'diagram';

  return (
    <>
      {/* Diagram mode: show interactive prominently first */}
      {isDiagram && Interactive && (
        <VisualWrapper>
          <Suspense fallback={<SuspenseFallback>Loading interactive...</SuspenseFallback>}>
            <Interactive />
          </Suspense>
        </VisualWrapper>
      )}

      {/* Diagram mode without a bespoke interactive: build a flow diagram
          from the explainer's own content so every article has a visual.
          GeneratedDiagram wraps itself and renders null when it can't. */}
      {isDiagram && !Interactive && <GeneratedDiagram sections={sections} />}

      {sections.map((section, i) => {
        // Diagram mode skips verbose prose sections
        if (isDiagram && DIAGRAM_SKIP.has(section.type)) return null;

        if (section.type === 'visual') {
          // Diagram mode already rendered the interactive above
          if (isDiagram) return null;
          if (!Interactive) return null;
          return (
            <VisualWrapper key={i}>
              <Suspense fallback={<SuspenseFallback>Loading interactive...</SuspenseFallback>}>
                <Interactive />
              </Suspense>
            </VisualWrapper>
          );
        }

        if (section.type === 'deeperDive') {
          if (isDiagram) return null;
          return (
            <DeepDiveWrapper key={i}>
              <summary>+ Deeper dive</summary>
              <DeepDiveContent>
                {section.content}
                {section.links && section.links.length > 0 && (
                  <DeepDiveLinks>
                    {section.links.map((link) => (
                      <DeepDiveLink key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                        {link.label}
                      </DeepDiveLink>
                    ))}
                  </DeepDiveLinks>
                )}
              </DeepDiveContent>
            </DeepDiveWrapper>
          );
        }

        // Diagram mode: use simple variant, truncated to 2 sentences
        const resolvedMode = isDiagram ? 'simple' : mode;
        const rawContent = resolveContent(section.content, resolvedMode);
        if (!rawContent) return null;
        const content = isDiagram ? firstSentences(rawContent, 2) : rawContent;
        const label = SECTION_LABELS[section.type];
        const parsed = isDiagram ? null : parseSteps(content);

        return (
          <SectionBlock key={i}>
            {label && <SectionLabel>{label}</SectionLabel>}
            {parsed ? (
              <>
                {parsed.intro && <ProseIntro>{parsed.intro}</ProseIntro>}
                <StepList>
                  {parsed.items.map((item, j) => <StepItem key={j}>{item}</StepItem>)}
                </StepList>
              </>
            ) : (
              <Prose>{content}</Prose>
            )}
          </SectionBlock>
        );
      })}
    </>
  );
};

export default SectionRenderer;
