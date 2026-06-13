// The fixed set of approved editorial UI blocks. Generated posts are JSON
// that maps onto this registry — the pipeline validates against the same
// list (pipeline/lib/validate.mjs), and unknown block types render nothing,
// so the system fails closed on both ends. AI never generates components.

import React from 'react';
import styled from 'styled-components';

const Section = styled.section`
  margin: 2.5rem 0;
`;

const SectionLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 1rem;
`;

const Summary = styled.p`
  font-family: var(--font-read);
  font-size: 1.3rem;
  line-height: 1.65;
  max-width: 64ch;
  color: ${({ theme }) => theme.text};
`;

const List = styled.ul`
  list-style: none;
  max-width: 64ch;

  li {
    font-family: var(--font-read);
    font-size: 1.12rem;
    line-height: 1.6;
    padding: 0.65rem 0 0.65rem 1.5rem;
    position: relative;
    border-bottom: 1px solid ${({ theme }) => theme.border};

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 1.25rem;
      width: 6px;
      height: 6px;
      background: ${({ theme }) => theme.accent};
    }
  }
`;

const ChecklistList = styled(List)`
  li::before {
    width: 9px;
    height: 9px;
    top: 1.15rem;
    background: transparent;
    border: 1.5px solid ${({ theme }) => theme.accent};
  }
`;

const SourceList = styled.ol`
  list-style: none;
  max-width: 64ch;

  li {
    padding: 0.7rem 0;
    border-bottom: 1px solid ${({ theme }) => theme.border};
    line-height: 1.5;
  }

  a {
    font-family: var(--font-read);
    font-size: 1.08rem;
    color: ${({ theme }) => theme.text};
    transition: color 0.2s;

    &:hover {
      color: ${({ theme }) => theme.accent};
    }
  }

  small {
    display: block;
    font-family: var(--font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textSecondary};
    margin-top: 0.3rem;
  }
`;

const TimelineList = styled.ol`
  list-style: none;
  max-width: 64ch;
  border-left: 2px solid ${({ theme }) => theme.border};

  li {
    padding: 0.6rem 0 0.6rem 1.5rem;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      left: -5px;
      top: 1.15rem;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: ${({ theme }) => theme.accent};
    }
  }

  time {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textSecondary};
    display: block;
    margin-bottom: 0.25rem;
  }

  p {
    font-family: var(--font-read);
    font-size: 1.08rem;
    line-height: 1.55;
  }
`;

const Pre = styled.pre`
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  padding: 1.25rem 1.5rem;
  overflow-x: auto;
  max-width: 100%;

  code {
    font-family: var(--font-mono);
    font-size: 0.88rem;
    line-height: 1.6;
    color: ${({ theme }) => theme.text};
  }
`;

const Table = styled.table`
  width: 100%;
  max-width: 64ch;
  border-collapse: collapse;
  font-family: var(--font-read);
  font-size: 1rem;

  th {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    text-align: left;
    color: ${({ theme }) => theme.textSecondary};
    padding: 0.6rem 0.75rem;
    border-bottom: 2px solid ${({ theme }) => theme.text};
  }

  td {
    padding: 0.7rem 0.75rem;
    border-bottom: 1px solid ${({ theme }) => theme.border};
    vertical-align: top;
    line-height: 1.5;
  }
`;

const Note = styled.div`
  border: 1px solid ${({ theme }) => theme.border};
  border-left: 2px solid ${({ theme }) => theme.accent};
  background: ${({ theme }) => theme.surface};
  padding: 1.5rem 1.75rem;
  max-width: 64ch;

  p {
    font-family: var(--font-read);
    font-size: 1.12rem;
    line-height: 1.62;
  }
`;

const PaperSection = styled.div`
  max-width: 64ch;
  margin-bottom: 1.75rem;

  h3 {
    font-size: 1.3rem;
    font-weight: 500;
    margin-bottom: 0.6rem;
  }

  p {
    font-family: var(--font-read);
    font-size: 1.12rem;
    line-height: 1.62;
  }
`;

const labelled = (label) => (Component) => ({ block }) => (
  <Section>
    <SectionLabel>{label}</SectionLabel>
    <Component block={block} />
  </Section>
);

const SummaryBlock = ({ block }) => (
  <Section>
    <Summary>{block.content}</Summary>
  </Section>
);

const itemsList = (ListComponent) => ({ block }) => (
  <ListComponent>
    {block.items.map((item, i) => <li key={i}>{item}</li>)}
  </ListComponent>
);

const SourcesInner = ({ block }) => (
  <SourceList>
    {block.items.map((item, i) => (
      <li key={i}>
        <a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a>
        <small>{item.source || new URL(item.url).hostname}</small>
      </li>
    ))}
  </SourceList>
);

const TimelineInner = ({ block }) => (
  <TimelineList>
    {block.items.map((item, i) => (
      <li key={i}>
        <time>{item.date}</time>
        <p>{item.text}</p>
      </li>
    ))}
  </TimelineList>
);

const CodeBlock = ({ block }) => (
  <Section>
    {block.language && <SectionLabel>{block.language}</SectionLabel>}
    <Pre><code>{block.content}</code></Pre>
  </Section>
);

const ComparisonInner = ({ block }) => (
  <Table>
    <thead>
      <tr>{block.columns.map((c, i) => <th key={i}>{c}</th>)}</tr>
    </thead>
    <tbody>
      {block.rows.map((row, i) => (
        <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
      ))}
    </tbody>
  </Table>
);

const ArchitectureInner = ({ block }) => (
  <Note><p>{block.content}</p></Note>
);

const PaperInner = ({ block }) => (
  <>
    {block.sections.map((s, i) => (
      <PaperSection key={i}>
        <h3>{s.heading}</h3>
        <p>{s.content}</p>
      </PaperSection>
    ))}
  </>
);

const ExplainerInner = ({ block }) => (
  <Note><p>{block.content}</p></Note>
);

// One component per approved block type. Adding a type here must be paired
// with a validator in pipeline/lib/validate.mjs.
const BLOCK_COMPONENTS = {
  summary: SummaryBlock,
  whyItMatters: labelled('Why it matters')(itemsList(List)),
  developerImpact: labelled('What to do as a developer')(itemsList(List)),
  checklist: labelled('Checklist')(itemsList(ChecklistList)),
  sources: labelled('Sources')(SourcesInner),
  timeline: labelled('Timeline')(TimelineInner),
  code: CodeBlock,
  comparisonTable: labelled('Comparison')(ComparisonInner),
  architectureNote: labelled('Architecture note')(ArchitectureInner),
  paperBreakdown: labelled('Paper breakdown')(PaperInner),
  interactiveExplainer: labelled('Interactive explainer')(ExplainerInner),
};

const BlockRenderer = ({ blocks }) => (
  <>
    {(blocks || []).map((block, i) => {
      const Component = BLOCK_COMPONENTS[block?.type];
      return Component ? <Component key={i} block={block} /> : null;
    })}
  </>
);

export default BlockRenderer;
