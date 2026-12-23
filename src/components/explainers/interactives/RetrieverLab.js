import React, { useState } from 'react';
import styled from 'styled-components';
import { QUESTIONS, search } from '../../../explainers/models/llm';
import { Btn, Caption, Label, Row, Stack } from './kit';

const Results = styled.ol`
  list-style: none;

  li { display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 4px 12px; padding: 12px 0; border-top: 1px solid ${({ theme }) => theme.border}; font: 400 17px/1.4 var(--font-read); }
  li[data-answer='true'] { border-color: #7fc2a5; }
  code { font: 400 14px/1.7 var(--font-mono); color: ${({ theme }) => theme.textSecondary}; }
  b { font: 560 14px/1.4 var(--font-sans); }
  small { grid-column: 2; font: 500 13px/1.4 var(--font-sans); color: #7fc2a5; }
`;

const NOTE = {
  simple: 'The right line says "After that it is 50 percent". After what? On its own it could be about anything, so the search walks past it.',
  dev: 'This is real TF-IDF search running here. Adding the page title to every chunk before indexing is the cheapest version of contextual retrieval.',
  interview: 'Same query, same index, same model. The fix was in the text that got indexed, which is why you measure retrieval on its own before you touch the prompt.',
};

const RetrieverLab = ({ mode = 'simple' }) => {
  const [n, setN] = useState(0);
  const [size, setSize] = useState(1);
  const [titles, setTitles] = useState(false);
  const { q, doc, line } = QUESTIONS[n];
  const found = search(q, { size, titles });
  const hit = (c) => c.doc === doc && c.lines[0] <= line && line <= c.lines[1];
  const place = found.findIndex(hit) + 1;

  return (
    <Stack>
      <Row role="group" aria-label="Question">
        {QUESTIONS.map((x, i) => <Btn key={x.q} type="button" $on={n === i} aria-pressed={n === i} onClick={() => setN(i)}>{x.q}</Btn>)}
      </Row>
      <Row role="group" aria-label="Chunks">
        <span>Cut pages into</span>
        {[[1, 'single sentences'], [3, 'whole sections']].map(([s, label]) => <Btn key={s} type="button" $on={size === s} aria-pressed={size === s} onClick={() => setSize(s)}>{label}</Btn>)}
        <Btn type="button" $on={titles} aria-pressed={titles} onClick={() => setTitles(!titles)}>add the page title to each</Btn>
      </Row>
      <Results aria-label="Top results">
        {found.slice(0, 3).map((c) => (
          <li key={c.doc + c.text} data-answer={hit(c)}>
            <code>{c.score.toFixed(2)}</code>
            <span>{titles && <b>{c.title}. </b>}{c.text}</span>
            {hit(c) && <small>The answer is here</small>}
          </li>
        ))}
      </Results>
      <Label aria-live="polite">{place === 1 ? 'The right piece came first.' : `The right piece came in at number ${place}. A model given only the top result would answer from the wrong page.`}</Label>
      <Caption>{NOTE[mode]}</Caption>
      <Label>The help pages belong to a made-up product.</Label>
    </Stack>
  );
};

export default RetrieverLab;
