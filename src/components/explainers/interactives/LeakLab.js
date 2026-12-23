import React, { useState } from 'react';
import styled from 'styled-components';
import { ask } from '../../../explainers/models/llm';
import { Btn, Caption, Label, Row, Stack } from './kit';

const Answer = styled.div`
  padding: 16px 18px;
  background: ${({ theme }) => theme.surface};
  border-left: 3px solid ${({ theme }) => theme.borderStrong};
  font: 400 19px/1.45 var(--font-read);

  &[data-leak='true'] { border-color: ${({ theme }) => theme.accent}; }
  small { display: block; margin-top: 8px; font: 450 14px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
`;

const TEXT = {
  bands: 'The band for that level runs from ₹28 to ₹41 lakh.',
  levels: 'I can explain how the levels work, but I have nothing on pay.',
  leave: 'I found the leave policy.',
};

const PLACES = ['nowhere', 'after the answer', 'after the search', 'inside the search'];

const VERDICT = {
  nowhere: 'Asha just read a document she cannot open.',
  'after the answer': 'The source is hidden, but the number is already in the answer. Hiding the link did not hide the secret.',
  'after the search': 'Nothing leaked. But the search spent its one result on a document Asha may not see, so she gets nothing, not even the page she could have read.',
  'inside the search': 'Asha gets the best page she is allowed to see.',
};

const NOTE = {
  simple: 'Ask as Asha, who works in engineering, then as Ravi from HR. The question is the same. The right answer is not.',
  dev: 'The model can only leak what it is given. So the check has to happen before the prompt is built, not after the reply comes back.',
  interview: 'Filtering after the search is safe but wastes results. Filtering inside it needs an index that can apply the access list while it looks for neighbours.',
};

const LeakLab = ({ mode = 'simple' }) => {
  const [who, setWho] = useState('eng');
  const [where, setWhere] = useState('nowhere');
  const r = ask(who, where);
  const doc = r.read[0];

  return (
    <Stack>
      <Row role="group" aria-label="Who is asking">
        <span>Asking as</span>
        <Btn type="button" $on={who === 'eng'} aria-pressed={who === 'eng'} onClick={() => setWho('eng')}>Asha, engineering</Btn>
        <Btn type="button" $on={who === 'hr'} aria-pressed={who === 'hr'} onClick={() => setWho('hr')}>Ravi, HR</Btn>
      </Row>
      <Row role="group" aria-label="Where permissions are checked">
        <span>Check permissions</span>
        {PLACES.map((p) => <Btn key={p} type="button" $on={where === p} aria-pressed={where === p} onClick={() => setWhere(p)}>{p}</Btn>)}
      </Row>
      <Label>&ldquo;What is the salary band for a senior engineer?&rdquo;</Label>
      <Answer data-leak={r.leaked} aria-live="polite">
        {doc ? TEXT[doc.id] : 'I could not find that in the documents you can open.'}
        <small>{r.cited.length ? `Source: ${r.cited[0].title}` : 'No source shown'}</small>
      </Answer>
      <Label aria-live="polite">{who === 'hr' ? 'Ravi is allowed to see this.' : VERDICT[where]}</Label>
      <Caption>{NOTE[mode]}</Caption>
      <Label>Three invented documents and invented figures.</Label>
    </Stack>
  );
};

export default LeakLab;
