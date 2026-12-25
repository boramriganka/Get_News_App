import React, { useState } from 'react';
import styled from 'styled-components';
import { inspectHtml } from '../../../explainers/models/guides';
import { Btn, Caption, Label, Row, Stack, Text } from './kit';

const Shown = styled.div`
  min-height: 74px;
  padding: 16px 18px;
  background: ${({ theme }) => theme.surface};
  border-left: 3px solid ${({ theme }) => theme.borderStrong};
  font: 400 19px/1.5 var(--font-read);
  overflow-wrap: anywhere;
  &[data-bad='true'] { border-color: ${({ theme }) => theme.accent}; }
  a { text-decoration: underline; }
  ul { margin: 6px 0 0; padding-left: 20px; font: 450 15px/1.6 var(--font-mono); }
`;

const TRIES = [
  ['A normal comment', 'Lovely lamp, <b>thank you</b>!'],
  ['A picture that is not one', 'Nice! <img src=x onerror="steal()">'],
  ['A link with a surprise', '<a href="javascript:steal()">See my photos</a>'],
];

const NOTE = {
  simple: 'Nothing here is really carried out. The page looks at your text and says what a browser would have done with it.',
  dev: 'Write your own attack. Try an iframe, or an address that begins with data:. Then compare the three ways of showing it.',
  interview: 'The cleaning here is a short list of allowed tags, made for this demo. In a real product use a maintained library, because browsers have more corners than any short list.',
};

const draw = (nodes) => nodes.map((n, i) => (typeof n === 'string' ? n : React.createElement(
  n.tag,
  { key: i, ...(n.href ? { href: n.href, rel: 'noopener noreferrer nofollow', target: '_blank' } : {}) },
  ...(n.tag === 'br' ? [] : draw(n.children)),
)));

const MarkupLab = ({ mode = 'simple' }) => {
  const [text, setText] = useState(TRIES[1][1]);
  const [way, setWay] = useState('html');
  const { dangers, clean } = inspectHtml(text);

  return (
    <Stack>
      <label><Label as="span">Somebody writes</Label><Text value={text} maxLength={160} onChange={(e) => setText(e.target.value)} /></label>
      <Row role="group" aria-label="Examples">
        {TRIES.map(([name, t]) => <Btn key={name} type="button" $on={text === t} aria-pressed={text === t} onClick={() => setText(t)}>{name}</Btn>)}
      </Row>
      <Row role="group" aria-label="How it is shown">
        <span>Show it as</span>
        {[['html', 'HTML'], ['text', 'text'], ['clean', 'cleaned HTML']].map(([id, label]) => <Btn key={id} type="button" $on={way === id} aria-pressed={way === id} onClick={() => setWay(id)}>{label}</Btn>)}
      </Row>
      <Shown data-bad={way === 'html' && dangers.length > 0} aria-live="polite">
        {way === 'text' && text}
        {way === 'clean' && draw(clean)}
        {way === 'html' && (dangers.length ? <>For every visitor:<ul>{dangers.map((d) => <li key={d}>{d}</li>)}</ul></> : draw(clean))}
      </Shown>
      <Label>{way === 'text' ? 'Harmless, whatever is in it. This is what React does by itself.' : way === 'clean' ? 'Only allowed tags and links are left.' : dangers.length ? 'Runs with the login of whoever reads the comment.' : 'Nothing dangerous in this one. You cannot rely on that.'}</Label>
      <Caption>{NOTE[mode]}</Caption>
    </Stack>
  );
};

export default MarkupLab;
