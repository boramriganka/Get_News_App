import React from 'react';
import styled from 'styled-components';

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1px;
  background: ${({ theme }) => theme.border};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
  overflow: hidden;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const Pane = styled.div`
  background: ${({ theme }) => theme.surface};
  padding: 1.25rem 1.5rem;
`;

const PaneLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 0.75rem;
`;

const PaneContent = styled.div`
  font-size: 0.9rem;
  line-height: 1.65;
  color: ${({ theme }) => theme.text};

  pre, code {
    font-family: var(--font-mono);
    font-size: 0.82rem;
    background: ${({ theme }) => theme.body};
    padding: 0.75rem 1rem;
    border-radius: 6px;
    overflow-x: auto;
    display: block;
    margin-top: 0.5rem;
    line-height: 1.6;
    white-space: pre-wrap;
  }

  p { margin-bottom: 0.5rem; }
  p:last-child { margin-bottom: 0; }
`;

const TwoPaneCompare = ({ left, right }) => (
  <Grid>
    <Pane>
      <PaneLabel>{left.label}</PaneLabel>
      <PaneContent dangerouslySetInnerHTML={{ __html: left.content }} />
    </Pane>
    <Pane>
      <PaneLabel>{right.label}</PaneLabel>
      <PaneContent dangerouslySetInnerHTML={{ __html: right.content }} />
    </Pane>
  </Grid>
);

export default TwoPaneCompare;
