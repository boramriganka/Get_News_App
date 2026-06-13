import React from 'react';
import styled from 'styled-components';

const Wrapper = styled.div`
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
`;

const Table = styled.div.withConfig({
  shouldForwardProp: (p) => !['$cols'].includes(p),
})`
  display: grid;
  grid-template-columns: ${({ $cols }) => `repeat(${$cols}, 1fr)`};
  gap: 2px;
  min-width: ${({ $cols }) => $cols * 40}px;
`;

const Cell = styled.div.withConfig({
  shouldForwardProp: (p) => !['$value', '$isHeader', '$accent'].includes(p),
})`
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: ${({ $isHeader }) => $isHeader ? 600 : 400};
  background: ${({ theme, $value, $isHeader, $accent }) => {
    if ($isHeader) return theme.surface;
    const a = Math.max(0, Math.min(1, $value));
    if ($accent) {
      return `rgba(226, 103, 74, ${a * 0.85 + 0.05})`;
    }
    return `rgba(106, 100, 90, ${a * 0.6 + 0.05})`;
  }};
  color: ${({ theme, $value, $isHeader }) => {
    if ($isHeader) return theme.textSecondary;
    return $value > 0.5 ? '#fff' : theme.text;
  }};
  border-radius: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 0 4px;
  title: ${({ $value }) => typeof $value === 'number' ? $value.toFixed(2) : ''};
`;

const Legend = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const GradientBar = styled.div`
  width: 80px;
  height: 10px;
  border-radius: 3px;
  background: linear-gradient(to right, rgba(106,100,90,0.1), rgba(226,103,74,0.9));
`;

// rowLabels: string[]
// colLabels: string[]
// values: number[][] (0-1), rows x cols
const HeatmapGrid = ({ rowLabels, colLabels, values, title }) => {
  const cols = colLabels.length + 1;

  return (
    <div>
      {title && (
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', marginBottom: '0.75rem', opacity: 0.6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          {title}
        </p>
      )}
      <Wrapper>
        <Table $cols={cols}>
          {/* Header row */}
          <Cell $isHeader />
          {colLabels.map((l) => <Cell key={l} $isHeader>{l}</Cell>)}

          {/* Data rows */}
          {rowLabels.map((row, ri) => (
            <React.Fragment key={row}>
              <Cell $isHeader>{row}</Cell>
              {colLabels.map((_, ci) => {
                const v = values[ri]?.[ci] ?? 0;
                return (
                  <Cell key={ci} $value={v} $accent={v > 0.5}>
                    {v.toFixed(2)}
                  </Cell>
                );
              })}
            </React.Fragment>
          ))}
        </Table>
      </Wrapper>
      <Legend>
        <span>Low</span>
        <GradientBar />
        <span>High attention</span>
      </Legend>
    </div>
  );
};

export default HeatmapGrid;
