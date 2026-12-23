import React, { useState } from 'react';
import styled from 'styled-components';
import { rank } from '../../../explainers/models/llm';
import { Btn, Caption, Label, Range, Row, Stack } from './kit';

const Feed = styled.ol`
  list-style: none;
  counter-reset: place;

  li { counter-increment: place; display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: 0 10px; padding: 11px 0; border-top: 1px solid ${({ theme }) => theme.border}; font: 420 19px/1.3 var(--font-serif); }
  li::before { content: counter(place); font: 500 15px/1.7 var(--font-sans); color: ${({ theme }) => theme.accent}; }
  small { grid-column: 2; font: 420 14px/1.5 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
`;

const PRESETS = {
  'only clicks': { click: 1, minutes: 0, like: 0, hide: 0 },
  'only watch time': { click: 0, minutes: 1, like: 0, hide: 0 },
  'a mix': { click: 0.4, minutes: 0.4, like: 0.7, hide: 0.8 },
};
const KNOBS = [['click', 'Will they click'], ['minutes', 'How long will they stay'], ['like', 'Will they like it'], ['hide', 'Will they hide it']];

const NOTE = {
  simple: 'The six posts never change. Only what you ask for changes. Start with clicks and see who wins.',
  dev: 'Each post has four predictions. The feed is a weighted sum, and the weights are a product decision wearing a mathematical hat.',
  interview: 'Pure watch time has its own failure: the two-hour lecture wins. Every single metric has a post that games it, which is the argument for several plus guardrails.',
};

const FeedLab = ({ mode = 'simple' }) => {
  const [w, setW] = useState(PRESETS['only clicks']);
  return (
    <Stack>
      <Row role="group" aria-label="Goal">
        <span>Rank by</span>
        {Object.entries(PRESETS).map(([name, p]) => <Btn key={name} type="button" $on={KNOBS.every(([k]) => w[k] === p[k])} onClick={() => setW(p)}>{name}</Btn>)}
      </Row>
      {KNOBS.map(([key, label]) => (
        <Row key={key}>
          <span style={{ width: 170 }}>{label}</span>
          <Range min="0" max="1" step="0.1" value={w[key]} onChange={(e) => setW({ ...w, [key]: Number(e.target.value) })} aria-label={label} />
          <output>{w[key].toFixed(1)}</output>
        </Row>
      ))}
      <Feed aria-label="Feed">
        {rank(w).map((p) => (
          <li key={p.title}>{p.title}<small>{Math.round(p.click * 100)}% click, {p.minutes} min, {Math.round(p.like * 100)}% like, {Math.round(p.hide * 100)}% hide</small></li>
        ))}
      </Feed>
      <Caption>{NOTE[mode]}</Caption>
      <Label>Invented posts and predictions.</Label>
    </Stack>
  );
};

export default FeedLab;
