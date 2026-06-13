import React from 'react';
import styled from 'styled-components';
import StepPlayer from './StepPlayer';

const Stage = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

const Title = styled.p`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
`;

const TokenRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
`;

const Token = styled.span.withConfig({
  shouldForwardProp: (p) => !['$state'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.82rem;
  padding: 0.25rem 0.5rem;
  border-radius: 5px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme, $state }) => {
    if ($state === 'active') return theme.accent;
    if ($state === 'done') return theme.surface;
    return 'transparent';
  }};
  color: ${({ theme, $state }) => {
    if ($state === 'active') return '#fff';
    return theme.text;
  }};
  transition: all 0.3s;
`;

const ProbRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

const ProbItem = styled.div.withConfig({
  shouldForwardProp: (p) => !['$w'].includes(p),
})`
  display: grid;
  grid-template-columns: 80px 1fr 40px;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: ${({ theme }) => theme.textSecondary};

  .bar {
    height: 14px;
    background: ${({ theme }) => theme.border};
    border-radius: 3px;
    overflow: hidden;
  }

  .fill {
    height: 100%;
    width: ${({ $w }) => $w}%;
    background: ${({ theme }) => theme.accent};
    opacity: 0.7;
    border-radius: 3px;
    transition: width 0.4s;
  }
`;

const Desc = styled.p`
  font-size: 0.88rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.5;
`;

const inputText = 'The cat sat on the';
const tokens = inputText.split(' ');

const STEPS = [
  {
    title: 'Step 1 — Your text becomes tokens',
    tokens: tokens.map((t, i) => ({ t, state: 'pending' })),
    probs: [],
    desc: 'ChatGPT does not read whole words. It reads tokens: fragments of words, punctuation, or spaces. Your sentence is split before any computation begins.',
  },
  {
    title: 'Step 2 — Each token gets an embedding',
    tokens: tokens.map((t, i) => ({ t, state: i < 3 ? 'done' : 'pending' })),
    probs: [],
    desc: 'Each token is converted to a vector of numbers (its "embedding"). Similar words land near each other in this high-dimensional space. "cat" is close to "dog", far from "database".',
  },
  {
    title: 'Step 3 — Attention: tokens look at each other',
    tokens: tokens.map((t, i) => ({ t, state: i === 3 ? 'active' : 'done' })),
    probs: [],
    desc: 'The attention mechanism lets every token ask: "which other tokens matter for understanding me right now?" The word "sat" attends strongly to "cat" and weakly to "The".',
  },
  {
    title: 'Step 4 — 96 layers of this, repeated',
    tokens: tokens.map((t) => ({ t, state: 'done' })),
    probs: [],
    desc: 'GPT-4 runs this process through 96 transformer layers. Each layer refines the understanding. By the final layer, the model has a rich contextual representation of the entire sequence.',
  },
  {
    title: 'Step 5 — A probability distribution over next tokens',
    tokens: tokens.map((t) => ({ t, state: 'done' })),
    probs: [
      { label: 'mat', w: 88 },
      { label: 'floor', w: 52 },
      { label: 'roof', w: 18 },
      { label: 'wall', w: 12 },
      { label: 'hat', w: 8 },
    ],
    desc: 'The final layer produces a probability over every word in its vocabulary (50,000+ tokens). "mat" wins because the phrase "cat sat on the mat" appears countless times in training data.',
  },
];

const renderStep = (step) => (
  <Stage>
    <Title>{step.title}</Title>
    <TokenRow>
      {step.tokens.map((tk, i) => (
        <Token key={i} $state={tk.state}>{tk.t}</Token>
      ))}
    </TokenRow>
    {step.probs.length > 0 && (
      <ProbRow>
        {step.probs.map((p) => (
          <ProbItem key={p.label} $w={p.w}>
            <span>{p.label}</span>
            <div className="bar"><div className="fill" /></div>
            <span>{p.w}%</span>
          </ProbItem>
        ))}
      </ProbRow>
    )}
    <Desc>{step.desc}</Desc>
  </Stage>
);

const TokenPipeline = () => (
  <StepPlayer steps={STEPS} renderStep={renderStep} autoPlay />
);

export default TokenPipeline;
