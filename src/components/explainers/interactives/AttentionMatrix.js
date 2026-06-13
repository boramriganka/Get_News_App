import React, { useState } from 'react';
import styled from 'styled-components';
import HeatmapGrid from './HeatmapGrid';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const SentenceRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const BtnSentence = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  padding: 0.35rem 0.75rem;
  border-radius: 6px;
  border: 1px solid ${({ theme, $active }) => $active ? theme.accent : theme.border};
  background: ${({ theme, $active }) => $active ? theme.accent + '18' : theme.surface};
  color: ${({ theme, $active }) => $active ? theme.accent : theme.textSecondary};
  cursor: pointer;
  transition: all 0.15s;
`;

const Caption = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.55;
`;

const EXAMPLES = [
  {
    id: 'bank',
    label: 'The bank by the river',
    tokens: ['The', 'bank', 'by', 'the', 'river'],
    values: [
      [0.12, 0.08, 0.05, 0.10, 0.06],
      [0.18, 0.72, 0.08, 0.12, 0.84],
      [0.08, 0.15, 0.65, 0.14, 0.22],
      [0.55, 0.10, 0.08, 0.60, 0.08],
      [0.07, 0.80, 0.14, 0.04, 0.70],
    ],
    caption: 'Notice how "bank" strongly attends to "river". The model figures out this is a riverbank, not a financial institution. This is attention resolving ambiguity.',
  },
  {
    id: 'pronoun',
    label: 'The trophy did not fit in the box because it was too large',
    tokens: ['trophy', 'fit', 'box', 'because', 'it', 'large'],
    values: [
      [0.80, 0.15, 0.10, 0.05, 0.30, 0.20],
      [0.20, 0.70, 0.15, 0.10, 0.12, 0.18],
      [0.10, 0.12, 0.75, 0.08, 0.20, 0.15],
      [0.15, 0.18, 0.10, 0.85, 0.20, 0.25],
      [0.85, 0.12, 0.20, 0.22, 0.78, 0.55],
      [0.25, 0.15, 0.10, 0.18, 0.40, 0.88],
    ],
    caption: '"It" attends most strongly to "trophy" (not "box"), correctly resolving the pronoun. The model also connects "large" back to "trophy" through "it".',
  },
  {
    id: 'code',
    label: 'function add(a, b) { return a + b }',
    tokens: ['function', 'add', '(a,b)', 'return', 'a+b', '}'],
    values: [
      [0.88, 0.40, 0.25, 0.15, 0.18, 0.30],
      [0.38, 0.82, 0.55, 0.28, 0.45, 0.22],
      [0.20, 0.50, 0.78, 0.35, 0.70, 0.20],
      [0.15, 0.25, 0.32, 0.85, 0.60, 0.40],
      [0.18, 0.42, 0.65, 0.58, 0.88, 0.35],
      [0.28, 0.20, 0.18, 0.38, 0.30, 0.80],
    ],
    caption: '"return" attends strongly to the function body. "a+b" attends back to the parameter list "(a,b)". The model has learned code structure from examples.',
  },
];

const AttentionMatrix = () => {
  const [active, setActive] = useState(EXAMPLES[0]);

  return (
    <Wrapper>
      <div>
        <SentenceRow>
          {EXAMPLES.map((ex) => (
            <BtnSentence key={ex.id} $active={active.id === ex.id} onClick={() => setActive(ex)}>
              {ex.label.length > 30 ? ex.label.slice(0, 30) + '...' : ex.label}
            </BtnSentence>
          ))}
        </SentenceRow>
      </div>
      <HeatmapGrid
        rowLabels={active.tokens}
        colLabels={active.tokens}
        values={active.values}
        title="Attention weights (how much each row-token looks at each column-token)"
      />
      <Caption>{active.caption}</Caption>
    </Wrapper>
  );
};

export default AttentionMatrix;
