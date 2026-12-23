/* eslint-disable no-var, no-loop-func */
import React, { useState } from 'react';
import styled from 'styled-components';
import { Btn, Caption, Code, Label, Row, Stack } from './kit';

// These really are the two loops in the listing. Each function is asked for its
// `i` when you press it, long after the loop has finished.
const makeWithVar = () => {
  const fns = [];
  for (var i = 0; i < 3; i += 1) fns.push({ read: () => i, bump: () => { i += 1; } });
  return fns;
};
const makeWithLet = () => {
  const fns = [];
  for (let i = 0; i < 3; i += 1) fns.push({ read: () => i, bump: () => { i += 1; } });
  return fns;
};

const Scopes = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
`;

const Scope = styled.div.withConfig({ shouldForwardProp: (p) => !p.startsWith('$') })`
  grid-column: ${({ $shared }) => ($shared ? '1 / -1' : 'auto')};
  padding: 12px;
  border: 1px solid ${({ theme }) => theme.accent};

  > b { display: block; margin: 2px 0 12px; font: 400 30px/1 var(--font-mono); color: ${({ theme }) => theme.accent}; }
  > div { display: grid; grid-template-columns: repeat(${({ $shared }) => ($shared ? 3 : 1)}, minmax(0, 1fr)); gap: 12px; }
  button { width: 100%; padding-inline: 4px; }
`;

const NOTE = {
  simple: {
    var: 'All three functions share one box. By the time you press one, the loop has already counted to 3.',
    let: 'Each trip round the loop gets its own box, so each function remembers its own number.',
  },
  dev: {
    var: '`var` belongs to the function, so there is one `i` and three closures over it. Change it through one and the others see it.',
    let: '`let` in a `for` header makes a new binding per iteration. Three closures, three variables.',
  },
  interview: {
    var: 'Closures capture bindings, not values. One binding, final value 3, read at call time.',
    let: 'Each iteration copies `i` into a fresh environment before the increment. That is why adding to one leaves the others alone.',
  },
};

const ClosureLab = ({ mode = 'simple' }) => {
  const [kind, setKind] = useState('var');
  const [fns, setFns] = useState(makeWithVar);
  const [log, setLog] = useState([]);
  const [, refresh] = useState(0);

  const choose = (k) => { setKind(k); setFns(k === 'var' ? makeWithVar() : makeWithLet()); setLog([]); };
  const call = (n) => setLog((l) => [...l, `fns[${n}]() → ${fns[n].read()}`].slice(-5));
  const bump = (n) => { fns[n].bump(); refresh((x) => x + 1); };

  const caller = (n) => <Btn key={n} type="button" onClick={() => call(n)}>fns[{n}]()</Btn>;

  return (
    <Stack>
      <Row role="group" aria-label="Loop variable">
        <span>Loop with</span>
        {['var', 'let'].map((k) => <Btn key={k} type="button" $on={kind === k} aria-pressed={kind === k} onClick={() => choose(k)}>{k}</Btn>)}
      </Row>
      <Code tabIndex={0}>{`const fns = [];\nfor (${kind} i = 0; i < 3; i++) {\n  fns.push(() => i);\n}`}</Code>

      <Scopes>
        {kind === 'var' ? (
          <Scope $shared>
            <Label>one i, shared by all three</Label>
            <b>{fns[0].read()}</b>
            <div>{[0, 1, 2].map(caller)}</div>
          </Scope>
        ) : [0, 1, 2].map((n) => (
          <Scope key={n}>
            <Label>its own i</Label>
            <b>{fns[n].read()}</b>
            <div>{caller(n)}</div>
          </Scope>
        ))}
      </Scopes>

      <Row>
        <Btn type="button" onClick={() => bump(0)}>Add 1 to i through fns[0]</Btn>
        <Label as="output" aria-live="polite">{log.length ? log.join('   ') : 'Press a function to see what it remembers.'}</Label>
      </Row>
      <Caption>{NOTE[mode][kind].replace(/`/g, '')}</Caption>
    </Stack>
  );
};

export default ClosureLab;
