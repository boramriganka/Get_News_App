import React from 'react';
import styled from 'styled-components';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  width: 100%;
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 120px 1fr 48px;
  align-items: center;
  gap: 0.75rem;
`;

const Label = styled.span.withConfig({
  shouldForwardProp: (p) => !['$highlight'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: ${({ $highlight }) => ($highlight ? 600 : 400)};
  color: ${({ theme, $highlight }) => $highlight ? theme.accent : theme.text};
  text-align: right;
  word-break: break-all;
`;

const BarTrack = styled.div`
  height: 20px;
  background: ${({ theme }) => theme.border};
  border-radius: 4px;
  overflow: hidden;
`;

const BarFill = styled.div.withConfig({
  shouldForwardProp: (p) => !['$pct', '$highlight'].includes(p),
})`
  height: 100%;
  width: ${({ $pct }) => $pct}%;
  background: ${({ theme, $highlight }) => $highlight ? theme.accent : theme.textSecondary};
  border-radius: 4px;
  transition: width 0.5s cubic-bezier(0.165, 0.84, 0.44, 1);
  opacity: ${({ $highlight }) => $highlight ? 1 : 0.45};
`;

const Pct = styled.span.withConfig({
  shouldForwardProp: (p) => !['$highlight'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: ${({ theme, $highlight }) => $highlight ? theme.accent : theme.textSecondary};
  font-weight: ${({ $highlight }) => ($highlight ? 600 : 400)};
`;

// items: Array<{ label: string, probability: number (0-1), highlight?: boolean }>
const ProbabilityBars = ({ items }) => {
  const max = Math.max(...items.map((i) => i.probability), 0.01);

  return (
    <Wrapper>
      {items.map((item) => {
        const pct = (item.probability / max) * 100;
        const hl = item.highlight || item.probability === max;
        return (
          <Row key={item.label}>
            <Label $highlight={hl}>{item.label}</Label>
            <BarTrack>
              <BarFill $pct={pct} $highlight={hl} />
            </BarTrack>
            <Pct $highlight={hl}>{(item.probability * 100).toFixed(0)}%</Pct>
          </Row>
        );
      })}
    </Wrapper>
  );
};

export default ProbabilityBars;
