import React, { useState } from 'react';
import styled from 'styled-components';
import { JOBS, LLAMA_8B, kvBytesPerToken, schedule } from '../../../explainers/models/llm';
import { Btn, Caption, Label, Range, Row, Stack } from './kit';

const COLORS = ['#e8765a', '#e9b949', '#7fc2a5', '#94bcd4', '#c4a6d3', '#c9d5c4', '#e9a58c', '#f1ece2'];
const SLOTS = 4;

const Grid = styled.div`
  display: grid;
  gap: 4px;
  max-width: 720px;

  div { display: grid; grid-template-columns: repeat(21, minmax(0, 1fr)); gap: 3px; }
  i {
    height: 28px;
    display: grid;
    place-content: center;
    font: 560 12px/1 var(--font-sans);
    color: #16140f;
    border: 1px solid ${({ theme }) => theme.border};
  }
`;

const NOTE = {
  simple: 'Each row is a seat on the machine, each colour a person waiting for an answer. Empty squares are seats nobody is using.',
  dev: 'Eight requests of different lengths, four slots, one column per generated token. Fixed batches wait for the longest request in the group.',
  interview: 'Same work, same hardware. The gain comes only from refilling a slot the moment it frees up, which is why it is also called iteration-level scheduling.',
};

const ServingLab = ({ mode = 'simple' }) => {
  const [rolling, setRolling] = useState(false);
  const [context, setContext] = useState(8);
  const [users, setUsers] = useState(32);
  const run = schedule(JOBS, SLOTS, rolling);
  const cache = (kvBytesPerToken(LLAMA_8B) * context * 1024 * users) / 2 ** 30;

  return (
    <Stack>
      <Row role="group" aria-label="Batching">
        <span>Batches</span>
        <Btn type="button" $on={!rolling} aria-pressed={!rolling} onClick={() => setRolling(false)}>wait for everyone</Btn>
        <Btn type="button" $on={rolling} aria-pressed={rolling} onClick={() => setRolling(true)}>refill free seats</Btn>
      </Row>
      <Grid role="img" aria-label={`${run.steps} steps, ${Math.round(run.used * 100)} percent of the slots in use`}>
        {run.grid.map((slot, s) => (
          <div key={s}>
            {slot.map((id, i) => <i key={i} style={id === null ? undefined : { background: COLORS[id], borderColor: COLORS[id] }}>{id === null ? '' : id + 1}</i>)}
          </div>
        ))}
      </Grid>
      <Label aria-live="polite">All eight done after {run.steps} steps, with {Math.round(run.used * 100)}% of the seats in use.</Label>
      <Caption>{NOTE[mode]}</Caption>

      <Row>
        <span>Conversation length</span>
        <Range min="1" max="32" value={context} onChange={(e) => setContext(Number(e.target.value))} aria-label="Conversation length in thousands of tokens" />
        <output>{context}k tokens</output>
      </Row>
      <Row>
        <span>People at once</span>
        <Range min="1" max="64" value={users} onChange={(e) => setUsers(Number(e.target.value))} aria-label="People at once" />
        <output>{users}</output>
      </Row>
      <Label aria-live="polite">
        Llama 3 8B needs {cache < 10 ? cache.toFixed(1) : Math.round(cache)} GiB for the cache, next to about 15 GiB for the model itself.
      </Label>
    </Stack>
  );
};

export default ServingLab;
