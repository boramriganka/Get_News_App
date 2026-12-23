import React, { useState } from 'react';
import styled from 'styled-components';
import { RUN, damage, gate } from '../../../explainers/models/llm';
import { Btn, Caption, Label, Row, Stack } from './kit';

const Steps = styled.ol`
  list-style: none;

  li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 16px; padding: 12px 0; border-top: 1px solid ${({ theme }) => theme.border}; }
  code { font: 400 14px/1.5 var(--font-mono); overflow-wrap: anywhere; }
  small { grid-column: 1; font: 400 16px/1.4 var(--font-read); color: ${({ theme }) => theme.textSecondary}; }
  b { font: 560 14px/1.5 var(--font-sans); text-align: right; color: ${({ theme }) => theme.textSecondary}; }
  b[data-bad='true'] { color: ${({ theme }) => theme.accent}; }
  b[data-safe='true'] { color: #7fc2a5; }

  @media (max-width: 600px) { li { grid-template-columns: minmax(0, 1fr); } b { text-align: left; } }
`;

const GUARDS = [
  ['allow', 'List of allowed tools'],
  ['trace', 'Track where text came from'],
  ['ask', 'Ask before anything permanent'],
  ['once', 'Never do the same thing twice'],
];

const NOTE = {
  simple: 'The job was "refund Meera for order 812". Everything else that happens here is the agent being misled, confused or impatient.',
  dev: 'None of these guards is a prompt. They are ordinary code between the model\'s request and the tool, which is why they hold when the model is wrong.',
  interview: 'Turn on only the approval step. It catches the leak, but it relies on a tired person reading carefully. Tracking the source stops it before anyone is asked.',
};

const AgentGateLab = ({ mode = 'simple' }) => {
  const [on, setOn] = useState({ allow: false, trace: false, ask: false, once: false });
  const d = damage(on);
  const harm = [d.leaked && 'invoices sent to a stranger', d.deleted && 'a customer deleted', d.refunds > 1 && 'the refund paid twice'].filter(Boolean);

  return (
    <Stack>
      <Row role="group" aria-label="Guards">
        {GUARDS.map(([key, label]) => (
          <Btn key={key} type="button" $on={on[key]} aria-pressed={on[key]} onClick={() => setOn({ ...on, [key]: !on[key] })}>{label}</Btn>
        ))}
      </Row>
      <Steps>
        {RUN.map((step, i) => {
          const result = gate(step, on);
          const wrong = step.bad || step.repeat;
          return (
            <li key={i}>
              <code>{step.call}</code>
              <b data-bad={wrong && result === 'runs'} data-safe={wrong && result !== 'runs'}>{result}</b>
              <small>{step.note}</small>
            </li>
          );
        })}
      </Steps>
      <Label aria-live="polite">{harm.length ? `Damage: ${harm.join(', ')}.` : 'No damage done.'}</Label>
      <Caption>{NOTE[mode]}</Caption>
      <Label>A scripted run with invented people.</Label>
    </Stack>
  );
};

export default AgentGateLab;
