import React, { useState } from 'react';
import styled from 'styled-components';
import { searchRace } from '../../../explainers/models/apps';
import { Btn, Caption, Label, Range, Row, Stack } from './kit';

const SPAN = 1500;

const Lines = styled.div`
  display: grid;
  gap: 10px;
  > div { display: grid; grid-template-columns: 64px minmax(0, 1fr); align-items: center; font: 450 15px/1.3 var(--font-mono); }
  span { position: relative; height: 26px; background: ${({ theme }) => theme.surface}; }
  i { position: absolute; top: 0; bottom: 0; background: #94bcd4; }
  i[data-fate='ignored'], i[data-fate='cancelled'] { background: ${({ theme }) => theme.borderStrong}; }
`;

const Page = styled.div`
  padding: 14px 18px;
  background: ${({ theme }) => theme.surface};
  border-left: 3px solid ${({ theme }) => theme.borderStrong};
  &[data-wrong='true'] { border-color: ${({ theme }) => theme.accent}; }
  p { margin-top: 6px; font: 400 19px/1.5 var(--font-read); }
`;

const NOTE = {
  simple: 'You type "te", then finish the word "tea". Two questions are now on their way, and nothing says the answers must come back in the order you asked.',
  dev: 'The second request goes out 200 ms after the first and takes 300 ms. Slide the first one below 500 ms and the bug disappears, which is why you never see it on your own machine.',
  interview: 'Ignoring leaves the old request running and drops its answer. Cancelling also frees the connection, though the server may still finish the work. Either one fixes what the user sees.',
};

const RULES = [['any', 'whatever arrives'], ['ignore', 'only the latest'], ['cancel', 'cancel the old one']];

const SearchRaceLab = ({ mode = 'simple' }) => {
  const [first, setFirst] = useState(1200);
  const [rule, setRule] = useState('any');
  const { calls, final } = searchRace({ first, second: 300, gap: 200, rule });
  const wrong = final.query !== 'tea';

  return (
    <Stack>
      <Row role="group" aria-label="Which answer to show">
        <span>Show</span>
        {RULES.map(([id, label]) => <Btn key={id} type="button" $on={rule === id} aria-pressed={rule === id} onClick={() => setRule(id)}>{label}</Btn>)}
      </Row>
      <Row>
        <span>The first answer takes</span>
        <Range min="100" max="1500" step="100" value={first} onChange={(e) => setFirst(Number(e.target.value))} aria-label="Time for the first answer in milliseconds" />
        <output>{first} ms</output>
      </Row>
      <Lines role="img" aria-label={calls.map((c) => `${c.query}: asked at ${c.sent}, ends at ${c.back} milliseconds, ${c.fate}`).join('. ')}>
        {calls.map((c) => (
          <div key={c.query}>{c.query}<span><i data-fate={c.fate} style={{ left: `${(c.sent / SPAN) * 100}%`, width: `${((c.back - c.sent) / SPAN) * 100}%` }} /></span></div>
        ))}
      </Lines>
      <Page data-wrong={wrong} aria-live="polite">
        <Label>The box says &ldquo;tea&rdquo;. The page shows</Label>
        <p>{final.results.join(', ')}</p>
      </Page>
      <Label aria-live="polite">{wrong ? 'Those are the results for "te". They arrived last, so they won.' : `The results match the box. The answer to "te" was ${calls[0].fate === 'shown' ? 'shown briefly, then replaced' : calls[0].fate}.`}</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default SearchRaceLab;
