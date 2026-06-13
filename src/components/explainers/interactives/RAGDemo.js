import React, { useState } from 'react';
import styled from 'styled-components';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

const QueryRow = styled.div`
  display: flex;
  gap: 0.75rem;

  @media (max-width: 500px) {
    flex-direction: column;
  }
`;

const QueryInput = styled.input`
  flex: 1;
  font-family: var(--font-read);
  font-size: 0.95rem;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  padding: 0.6rem 1rem;
  color: ${({ theme }) => theme.text};
  outline: none;

  &:focus {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const SearchBtn = styled.button`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.6rem 1.25rem;
  border-radius: 8px;
  border: none;
  background: ${({ theme }) => theme.accent};
  color: #fff;
  cursor: pointer;
  white-space: nowrap;

  &:hover { opacity: 0.85; }
`;

const SectionLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 0.5rem;
`;

const DocList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const DocCard = styled.div.withConfig({
  shouldForwardProp: (p) => !['$retrieved', '$score'].includes(p),
})`
  padding: 0.75rem 1rem;
  border-radius: 8px;
  border: 1px solid ${({ theme, $retrieved }) => $retrieved ? theme.accent + '60' : theme.border};
  background: ${({ theme, $retrieved }) => $retrieved ? theme.accent + '08' : theme.surface};
  font-size: 0.88rem;
  line-height: 1.5;
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  transition: all 0.2s;
`;

const DocScore = styled.span.withConfig({
  shouldForwardProp: (p) => !['$retrieved'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  color: ${({ theme, $retrieved }) => $retrieved ? theme.accent : theme.textSecondary};
  min-width: 36px;
  padding-top: 2px;
`;

const DocText = styled.span`
  color: ${({ theme }) => theme.text};
  flex: 1;
`;

const AnswerBox = styled.div`
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.border};
  border-left: 3px solid ${({ theme }) => theme.accent};
  border-radius: 0 8px 8px 0;
  padding: 1rem 1.25rem;
  font-size: 0.92rem;
  line-height: 1.65;
  color: ${({ theme }) => theme.text};
`;

const Note = styled.p`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.5;
`;

const DOCS = [
  { id: 1, text: 'React hooks let you use state and other React features in function components. The useState hook returns the current state value and a function to update it.' },
  { id: 2, text: 'The useEffect hook lets you perform side effects in function components. It runs after every render by default, or when specific dependencies change.' },
  { id: 3, text: 'Vue 3 introduced the Composition API, which lets you organize component logic by feature rather than by option type (data, methods, computed).' },
  { id: 4, text: 'TypeScript adds static types to JavaScript. Type annotations are removed at compile time and do not affect runtime behavior.' },
  { id: 5, text: 'CSS Grid is a two-dimensional layout system. Use grid-template-columns and grid-template-rows to define the structure.' },
  { id: 6, text: 'The JavaScript event loop processes tasks from the task queue one at a time. Promises are resolved via the microtask queue, which drains before the next task.' },
];

const similarity = (query, doc) => {
  const q = query.toLowerCase().split(/\s+/).filter(Boolean);
  const d = doc.toLowerCase().split(/\s+/);
  if (!q.length) return 0;
  const matches = q.filter((w) => d.some((dw) => dw.includes(w)));
  return matches.length / q.length;
};

const RAGDemo = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);

  const handleSearch = () => {
    if (!query.trim()) return;
    const scored = DOCS.map((doc) => ({
      ...doc,
      score: similarity(query, doc.text),
    })).sort((a, b) => b.score - a.score);

    const retrieved = scored.filter((d) => d.score > 0).slice(0, 2);
    setResults({ scored, retrieved, query });
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <Wrapper>
      <div>
        <SectionLabel>Ask a question</SectionLabel>
        <QueryRow>
          <QueryInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKey}
            placeholder='Try: "How do React hooks work?" or "CSS layout"'
          />
          <SearchBtn onClick={handleSearch}>Retrieve</SearchBtn>
        </QueryRow>
      </div>

      {results ? (
        <>
          <div>
            <SectionLabel>Knowledge base ({DOCS.length} documents) with similarity scores</SectionLabel>
            <DocList>
              {results.scored.map((doc) => (
                <DocCard key={doc.id} $retrieved={results.retrieved.some((r) => r.id === doc.id)}>
                  <DocScore $retrieved={results.retrieved.some((r) => r.id === doc.id)}>
                    {(doc.score * 100).toFixed(0)}%
                  </DocScore>
                  <DocText>{doc.text}</DocText>
                </DocCard>
              ))}
            </DocList>
          </div>

          {results.retrieved.length > 0 ? (
            <div>
              <SectionLabel>Answer (generated using top retrieved docs)</SectionLabel>
              <AnswerBox>
                Based on the retrieved context: {results.retrieved[0].text}
                {results.retrieved[1] && <> Also relevant: {results.retrieved[1].text}</>}
              </AnswerBox>
              <Note style={{ marginTop: '0.5rem' }}>
                In a real RAG system, an LLM reads the highlighted docs and writes a synthesized answer. The key: the model cannot hallucinate facts it did not retrieve.
              </Note>
            </div>
          ) : (
            <AnswerBox>No relevant documents found for that query. Try different keywords.</AnswerBox>
          )}
        </>
      ) : (
        <Note>
          This mini knowledge base has 6 documents about web development. Type a question and click Retrieve to see which documents get selected and how the answer is formed from them.
        </Note>
      )}
    </Wrapper>
  );
};

export default RAGDemo;
