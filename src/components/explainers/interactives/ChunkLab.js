import React, { useState } from 'react';
import styled from 'styled-components';
import { cutText } from '../../../explainers/models/node';
import { Caption, Label, Range, Row, Stack, Text } from './kit';

const Bytes = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  i { padding: 6px 7px; font: 450 14px/1 var(--font-mono); color: #16140f; background: #e9b949; }
  i[data-second='true'] { background: #94bcd4; }
`;

const Out = styled.p`
  min-height: 1.4em;
  margin-top: 4px;
  font: 400 23px/1.4 var(--font-read);
  overflow-wrap: anywhere;
  &[data-bad='true'] { color: ${({ theme }) => theme.accent}; }
`;

const NOTE = {
  simple: 'Yellow bytes arrive first, blue ones a moment later. The rupee sign is three bytes long. Move the cut through it and see what the reader makes of the halves. Type your own words too.',
  dev: 'Both lines use your browser\'s own TextDecoder on the same bytes. The second is told that more is coming, so it holds an unfinished character back.',
  interview: 'A cut on a character boundary looks perfect either way. So does every test written in English. Test with multi-byte text and cut at every position.',
};

const ChunkLab = ({ mode = 'simple' }) => {
  const [text, setText] = useState('Chai ₹20');
  const [cut, setCut] = useState(6);
  const r = cutText(text, cut);

  return (
    <Stack>
      <label><Label as="span">Text to send</Label><Text value={text} maxLength={24} onChange={(e) => setText(e.target.value)} /></label>
      <Row>
        <span>First piece</span>
        <Range min="0" max={r.bytes.length} value={r.at} onChange={(e) => setCut(Number(e.target.value))} aria-label="Bytes in the first piece" />
        <output>{r.at} of {r.bytes.length} bytes</output>
      </Row>
      <Bytes role="img" aria-label={`${r.at} bytes arrive first, then ${r.bytes.length - r.at}`}>
        {r.bytes.map((b, i) => <i key={i} data-second={i >= r.at}>{b.toString(16).padStart(2, '0')}</i>)}
      </Bytes>
      <div aria-live="polite">
        <Label>Each piece turned into text on its own</Label>
        <Out data-bad={r.separate !== text}>{r.separate}</Out>
      </div>
      <div>
        <Label>One reader that remembers the unfinished part</Label>
        <Out>{r.joined}</Out>
      </div>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default ChunkLab;
