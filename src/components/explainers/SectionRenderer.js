import React, { Suspense } from 'react';
import styled from 'styled-components';
import { INTERACTIVES } from './interactives/index';

const resolveContent = (content, mode) => {
  if (!content) return null;
  if (typeof content === 'string') return content;
  return content[mode] || content.dev || content.simple || '';
};

const Prose = styled.p`
  font-family: var(--font-read);
  font-size: 1.05rem;
  line-height: 1.75;
  color: ${({ theme }) => theme.text};
  margin: 0;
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

  return (
    <>
      {sections.map((section, i) => {
        if (section.type === 'visual') {
          return (
            <VisualWrapper key={i}>
              {Interactive ? (
                <Suspense fallback={<SuspenseFallback>Loading interactive...</SuspenseFallback>}>
                  <Interactive />
                </Suspense>
              ) : null}
            </VisualWrapper>
          );
        }

        if (section.type === 'deeperDive') {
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

        const content = resolveContent(section.content, mode);
        if (!content) return null;
        const label = SECTION_LABELS[section.type];

        return (
          <SectionBlock key={i}>
            {label && <SectionLabel>{label}</SectionLabel>}
            <Prose>{content}</Prose>
          </SectionBlock>
        );
      })}
    </>
  );
};

export default SectionRenderer;
