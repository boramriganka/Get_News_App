import React, { useState } from 'react';
import styled from 'styled-components';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

const Category = styled.div`
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  overflow: hidden;
`;

const CategoryHeader = styled.div`
  padding: 0.75rem 1.25rem;
  background: ${({ theme }) => theme.surface};
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
`;

const ScoreChip = styled.span.withConfig({
  shouldForwardProp: (p) => !['$score', '$max'].includes(p),
})`
  background: ${({ theme, $score, $max }) => {
    const pct = $score / $max;
    if (pct >= 0.7) return '#2ecc7125';
    if (pct >= 0.4) return theme.accent + '20';
    return '#e74c3c20';
  }};
  color: ${({ theme, $score, $max }) => {
    const pct = $score / $max;
    if (pct >= 0.7) return '#27ae60';
    if (pct >= 0.4) return theme.accent;
    return '#e74c3c';
  }};
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  font-size: 0.72rem;
`;

const CriterionRow = styled.div`
  padding: 0.875rem 1.25rem;
  border-top: 1px solid ${({ theme }) => theme.border};
  display: flex;
  gap: 1rem;
  align-items: flex-start;
`;

const CriterionText = styled.div`
  flex: 1;
  font-size: 0.88rem;
  line-height: 1.5;
  color: ${({ theme }) => theme.text};
`;

const RatingGroup = styled.div`
  display: flex;
  gap: 0.25rem;
  flex-shrink: 0;
`;

const RatingBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$selected', '$value'].includes(p),
})`
  width: 28px;
  height: 28px;
  border-radius: 4px;
  border: 1px solid ${({ theme, $selected }) => $selected ? theme.accent : theme.border};
  background: ${({ theme, $selected }) => $selected ? theme.accent : theme.surface};
  color: ${({ theme, $selected }) => $selected ? '#fff' : theme.textSecondary};
  font-family: var(--font-mono);
  font-size: 0.72rem;
  cursor: pointer;
  transition: all 0.15s;

  &:hover:not([disabled]) {
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.accent};
  }
`;

const TotalBar = styled.div`
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  padding: 1rem 1.25rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 0.82rem;
`;

const ScoreDisplay = styled.span.withConfig({
  shouldForwardProp: (p) => !['$pct'].includes(p),
})`
  font-size: 1.4rem;
  font-weight: 700;
  color: ${({ theme, $pct }) => {
    if ($pct >= 0.7) return '#27ae60';
    if ($pct >= 0.4) return theme.accent;
    return '#e74c3c';
  }};
`;

const ProgressTrack = styled.div`
  height: 6px;
  background: ${({ theme }) => theme.border};
  border-radius: 3px;
  flex: 1;
  margin: 0 1rem;
  overflow: hidden;
`;

const ProgressFill = styled.div.withConfig({
  shouldForwardProp: (p) => !['$pct'].includes(p),
})`
  height: 100%;
  width: ${({ $pct }) => $pct * 100}%;
  background: ${({ theme, $pct }) => {
    if ($pct >= 0.7) return '#27ae60';
    if ($pct >= 0.4) return theme.accent;
    return '#e74c3c';
  }};
  border-radius: 3px;
  transition: all 0.3s;
`;

const CRITERIA = [
  {
    category: 'Real Problem',
    items: [
      { id: 'rp-1', text: 'Solves a problem you actually have (not just "a CRUD app to learn React")' },
      { id: 'rp-2', text: 'The README explains what problem it solves in the first sentence' },
      { id: 'rp-3', text: 'There is evidence that someone other than the author found it useful' },
    ],
  },
  {
    category: 'Technical Decisions',
    items: [
      { id: 'td-1', text: 'Technology choices are explained (why this framework, why this database)' },
      { id: 'td-2', text: 'There is at least one interesting technical decision that shows independent thinking' },
      { id: 'td-3', text: 'Complexity matches the problem (no over-engineered CRUD, no under-built complex features)' },
    ],
  },
  {
    category: 'Code Quality',
    items: [
      { id: 'cq-1', text: 'Code is readable without needing to be told what it does' },
      { id: 'cq-2', text: 'Error states and edge cases are handled, not just the happy path' },
      { id: 'cq-3', text: 'At least one module is tested with meaningful (not trivial) tests' },
    ],
  },
  {
    category: 'Presentation',
    items: [
      { id: 'pres-1', text: 'There is a live demo that actually works' },
      { id: 'pres-2', text: 'Screenshots or a short video are included' },
      { id: 'pres-3', text: 'The README is written for a reader, not just "installation instructions"' },
    ],
  },
];

const PortfolioRubric = () => {
  const [scores, setScores] = useState({});

  const setScore = (id, val) => {
    setScores((prev) => ({ ...prev, [id]: val === prev[id] ? 0 : val }));
  };

  const allItems = CRITERIA.flatMap((c) => c.items);
  const totalMax = allItems.length * 3;
  const totalScore = allItems.reduce((sum, item) => sum + (scores[item.id] || 0), 0);
  const pct = totalScore / totalMax;

  return (
    <Wrapper>
      {CRITERIA.map((cat) => {
        const catScore = cat.items.reduce((s, i) => s + (scores[i.id] || 0), 0);
        const catMax = cat.items.length * 3;
        return (
          <Category key={cat.category}>
            <CategoryHeader>
              {cat.category}
              <ScoreChip $score={catScore} $max={catMax}>{catScore}/{catMax}</ScoreChip>
            </CategoryHeader>
            {cat.items.map((item) => (
              <CriterionRow key={item.id}>
                <CriterionText>{item.text}</CriterionText>
                <RatingGroup>
                  {[1, 2, 3].map((v) => (
                    <RatingBtn
                      key={v}
                      $selected={(scores[item.id] || 0) >= v}
                      onClick={() => setScore(item.id, v)}
                      title={['Weak', 'Partial', 'Strong'][v - 1]}
                    >
                      {v}
                    </RatingBtn>
                  ))}
                </RatingGroup>
              </CriterionRow>
            ))}
          </Category>
        );
      })}

      <TotalBar>
        <ScoreDisplay $pct={pct}>{totalScore}/{totalMax}</ScoreDisplay>
        <ProgressTrack>
          <ProgressFill $pct={pct} />
        </ProgressTrack>
        <span style={{ color: pct >= 0.7 ? '#27ae60' : pct >= 0.4 ? 'inherit' : '#e74c3c' }}>
          {pct >= 0.7 ? 'Senior-level portfolio' : pct >= 0.4 ? 'Developing' : 'Typical toy project'}
        </span>
      </TotalBar>
    </Wrapper>
  );
};

export default PortfolioRubric;
