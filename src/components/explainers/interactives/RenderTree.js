import React from 'react';
import styled from 'styled-components';
import StepPlayer from './StepPlayer';

const Stage = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const TreeWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-family: var(--font-mono);
  font-size: 0.78rem;
`;

const TreeNode = styled.div.withConfig({
  shouldForwardProp: (p) => !['$depth', '$state'].includes(p),
})`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.6rem;
  margin-left: ${({ $depth }) => $depth * 1.5}rem;
  border-radius: 5px;
  border: 1px solid ${({ theme, $state }) => {
    if ($state === 'rerender') return theme.accent;
    if ($state === 'skip') return theme.border;
    return theme.border;
  }};
  background: ${({ theme, $state }) => {
    if ($state === 'rerender') return theme.accent + '18';
    if ($state === 'skip') return theme.surface + '88';
    return theme.surface;
  }};
  color: ${({ theme, $state }) => {
    if ($state === 'rerender') return theme.accent;
    if ($state === 'skip') return theme.textSecondary;
    return theme.text;
  }};
  transition: all 0.2s;
  opacity: ${({ $state }) => $state === 'skip' ? 0.5 : 1};
`;

const Dot = styled.span.withConfig({
  shouldForwardProp: (p) => !['$state'].includes(p),
})`
  width: 8px;
  height: 8px;
  min-width: 8px;
  border-radius: 50%;
  background: ${({ theme, $state }) => {
    if ($state === 'rerender') return theme.accent;
    if ($state === 'skip') return theme.border;
    return theme.textSecondary;
  }};
`;

const Legend = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const LegendDot = styled.span.withConfig({
  shouldForwardProp: (p) => !['$color'].includes(p),
})`
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ theme, $color }) => $color === 'accent' ? theme.accent : theme.border};
  margin-right: 0.3rem;
`;

const STEPS = [
  {
    caption: 'Initial render: every component renders once to build the tree.',
    nodes: [
      { name: 'App', depth: 0, state: 'rerender' },
      { name: 'Header', depth: 1, state: 'rerender' },
      { name: 'UserMenu', depth: 2, state: 'rerender' },
      { name: 'Dashboard', depth: 1, state: 'rerender' },
      { name: 'Counter', depth: 2, state: 'rerender' },
      { name: 'Stats', depth: 2, state: 'rerender' },
      { name: 'Footer', depth: 1, state: 'rerender' },
    ],
  },
  {
    caption: 'Counter button clicked. React re-renders Counter and its parent App (because state lives in App via prop drilling).',
    nodes: [
      { name: 'App', depth: 0, state: 'rerender' },
      { name: 'Header', depth: 1, state: 'rerender' },
      { name: 'UserMenu', depth: 2, state: 'rerender' },
      { name: 'Dashboard', depth: 1, state: 'rerender' },
      { name: 'Counter', depth: 2, state: 'rerender' },
      { name: 'Stats', depth: 2, state: 'rerender' },
      { name: 'Footer', depth: 1, state: 'rerender' },
    ],
  },
  {
    caption: 'Counter now owns its own state via useState. Only Counter re-renders. Nothing else needs to update.',
    nodes: [
      { name: 'App', depth: 0, state: 'skip' },
      { name: 'Header', depth: 1, state: 'skip' },
      { name: 'UserMenu', depth: 2, state: 'skip' },
      { name: 'Dashboard', depth: 1, state: 'skip' },
      { name: 'Counter', depth: 2, state: 'rerender' },
      { name: 'Stats', depth: 2, state: 'skip' },
      { name: 'Footer', depth: 1, state: 'skip' },
    ],
  },
  {
    caption: 'Stats wrapped in React.memo. Now even if the parent re-renders, Stats is skipped unless its props actually changed.',
    nodes: [
      { name: 'App', depth: 0, state: 'rerender' },
      { name: 'Header', depth: 1, state: 'rerender' },
      { name: 'UserMenu', depth: 2, state: 'rerender' },
      { name: 'Dashboard', depth: 1, state: 'rerender' },
      { name: 'Counter', depth: 2, state: 'rerender' },
      { name: 'Stats (memo)', depth: 2, state: 'skip' },
      { name: 'Footer', depth: 1, state: 'rerender' },
    ],
  },
];

const renderStep = (step) => (
  <Stage>
    <TreeWrapper>
      {step.nodes.map((node) => (
        <TreeNode key={node.name} $depth={node.depth} $state={node.state}>
          <Dot $state={node.state} />
          {node.name}
          {node.state === 'rerender' && <span style={{ opacity: 0.55, marginLeft: 'auto' }}>re-render</span>}
          {node.state === 'skip' && <span style={{ opacity: 0.4, marginLeft: 'auto' }}>skipped</span>}
        </TreeNode>
      ))}
    </TreeWrapper>
    <Legend>
      <span><LegendDot $color="accent" />Re-renders now</span>
      <span><LegendDot />Skipped (no changes needed)</span>
    </Legend>
    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', opacity: 0.55, lineHeight: 1.5 }}>
      {step.caption}
    </p>
  </Stage>
);

const RenderTree = () => (
  <StepPlayer steps={STEPS} renderStep={renderStep} />
);

export default RenderTree;
