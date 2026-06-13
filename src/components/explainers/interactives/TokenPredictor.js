import React, { useState } from 'react';
import styled from 'styled-components';
import ProbabilityBars from './ProbabilityBars';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const PromptRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
`;

const BtnPrompt = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.78rem;
  padding: 0.4rem 0.875rem;
  border-radius: 6px;
  border: 1px solid ${({ theme, $active }) => $active ? theme.accent : theme.border};
  background: ${({ theme, $active }) => $active ? theme.accent + '22' : theme.surface};
  color: ${({ theme, $active }) => $active ? theme.accent : theme.textSecondary};
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.accent};
  }
`;

const PromptText = styled.p`
  font-family: var(--font-read);
  font-size: 1.05rem;
  font-style: italic;
  color: ${({ theme }) => theme.text};
  padding: 0.875rem 1.125rem;
  background: ${({ theme }) => theme.surface};
  border-left: 3px solid ${({ theme }) => theme.accent};
  border-radius: 0 6px 6px 0;
  line-height: 1.6;
`;

const SectionLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.5rem;
`;

const PROMPTS = [
  {
    id: 'cat',
    label: 'The cat sat on the...',
    text: 'The cat sat on the...',
    predictions: [
      { label: 'mat', probability: 0.44 },
      { label: 'floor', probability: 0.26 },
      { label: 'sofa', probability: 0.14 },
      { label: 'roof', probability: 0.09 },
      { label: 'hat', probability: 0.04 },
      { label: 'desk', probability: 0.03 },
    ],
  },
  {
    id: 'react',
    label: 'In React, state is...',
    text: 'In React, state is...',
    predictions: [
      { label: 'managed', probability: 0.31 },
      { label: 'immutable', probability: 0.27 },
      { label: 'local', probability: 0.19 },
      { label: 'shared', probability: 0.12 },
      { label: 'derived', probability: 0.07 },
      { label: 'global', probability: 0.04 },
    ],
  },
  {
    id: 'paris',
    label: 'The capital of France is...',
    text: 'The capital of France is...',
    predictions: [
      { label: 'Paris', probability: 0.91 },
      { label: 'Lyon', probability: 0.04 },
      { label: 'located', probability: 0.02 },
      { label: 'a', probability: 0.02 },
      { label: 'the', probability: 0.01 },
    ],
  },
  {
    id: 'code',
    label: 'console.log("Hello...',
    text: 'console.log("Hello...',
    predictions: [
      { label: 'World")', probability: 0.67 },
      { label: '!")', probability: 0.14 },
      { label: ', World")', probability: 0.09 },
      { label: 'there")', probability: 0.06 },
      { label: '")', probability: 0.04 },
    ],
  },
];

const TokenPredictor = () => {
  const [active, setActive] = useState(PROMPTS[0]);

  return (
    <Wrapper>
      <div>
        <SectionLabel>Choose a prompt</SectionLabel>
        <PromptRow>
          {PROMPTS.map((p) => (
            <BtnPrompt key={p.id} $active={active.id === p.id} onClick={() => setActive(p)}>
              {p.label}
            </BtnPrompt>
          ))}
        </PromptRow>
      </div>
      <PromptText>{active.text}</PromptText>
      <div>
        <SectionLabel>Most likely next tokens</SectionLabel>
        <ProbabilityBars items={active.predictions} />
      </div>
    </Wrapper>
  );
};

export default TokenPredictor;
