import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { CORPUS, encode, train } from '../../../explainers/models/bpe';
import { Btn, Caption, Label, Range, Row, Stack, Text } from './kit';

const LEARNED = train(CORPUS, 80);

const Pieces = styled.ol`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  list-style: none;
  min-height: 42px;
  margin-top: 8px;

  li {
    padding: 7px 9px;
    font: 400 16px/1.4 var(--font-mono);
    white-space: pre;
    background: ${({ theme }) => theme.surface};
    border-bottom: 2px solid ${({ theme }) => theme.accent};
  }

  li:nth-child(even) { border-color: ${({ theme }) => theme.textSecondary}; }
`;

const show = (s) => s.replace(/ /g, '·').replace(/\n/g, '↵');

const TRY = ['the other reading', 'theatre', 'the zebra', '2024', 'नमस्ते'];

const NOTE = {
  simple: 'Slide right and watch letters stick together. It has only read five lines about cats and weather, so "the" becomes one piece and "zebra" stays in bits.',
  dev: 'This is real byte-pair encoding, trained in your browser on five lines of text. The dot is a space: it belongs to the word after it.',
  interview: 'Encoding replays the merges in the order they were learned. Try to find an input where the split is not the longest piece available.',
};

const TokenizerLab = ({ mode = 'simple' }) => {
  const [count, setCount] = useState(24);
  const [text, setText] = useState(TRY[0]);
  const merges = useMemo(() => LEARNED.slice(0, count), [count]);
  const pieces = encode(text, merges);
  const last = merges[merges.length - 1];
  const chars = [...text].length;

  return (
    <Stack>
      <div>
        <Label as="label" htmlFor="bpe-text">Type anything</Label>
        <Text id="bpe-text" value={text} maxLength={60} onChange={(e) => setText(e.target.value)} spellCheck={false} autoComplete="off" />
        <Row style={{ marginTop: 10 }}>
          <span>Or try</span>
          {TRY.map((t) => <Btn key={t} type="button" $on={t === text} onClick={() => setText(t)}>{t}</Btn>)}
        </Row>
      </div>

      <div>
        <Label aria-live="polite">{chars} {chars === 1 ? 'character' : 'characters'}, {pieces.length} {pieces.length === 1 ? 'token' : 'tokens'}</Label>
        <Pieces aria-label="Tokens">{pieces.map((p, i) => <li key={i}>{show(p)}</li>)}</Pieces>
      </div>

      <Row>
        <span>Merges learned</span>
        <Range min="0" max={LEARNED.length} value={count} onChange={(e) => setCount(Number(e.target.value))} aria-label="Merges learned" />
        <output>{count}</output>
      </Row>
      <Label>
        {last
          ? `Newest merge: "${show(last.a)}" + "${show(last.b)}" became "${show(last.a + last.b)}", seen side by side ${last.count} times.`
          : 'No merges yet, so every character is its own token.'}
      </Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default TokenizerLab;
