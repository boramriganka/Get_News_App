import React, { useState } from 'react';
import styled from 'styled-components';
import TwoPaneCompare from './TwoPaneCompare';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

const TabRow = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const Tab = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  padding: 0.35rem 0.875rem;
  border-radius: 6px;
  border: 1px solid ${({ theme, $active }) => $active ? theme.accent : theme.border};
  background: ${({ theme, $active }) => $active ? theme.accent + '18' : theme.surface};
  color: ${({ theme, $active }) => $active ? theme.accent : theme.textSecondary};
  cursor: pointer;
  transition: all 0.15s;
`;

const Caption = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.6;
`;

const SCENARIOS = [
  {
    id: 'boilerplate',
    label: 'Writing boilerplate',
    caption: 'Tasks you know how to do but do not want to type: form validation, API wrappers, test fixtures. AI tools handle these in seconds. The programmer focuses on the parts that actually require judgment.',
    left: {
      label: 'Without AI (15 min)',
      content: `<p>Manually write the form, the validation logic, the error states, the submit handler, the loading state, the success message.</p>
<p>You know exactly what you want. You are just a slow typist compared to what is possible.</p>`,
    },
    right: {
      label: 'With Cursor / Claude (2 min)',
      content: `<pre>// Prompt: "Create a React form with email
// and password fields, validation,
// loading state, and error handling"

// Claude generates the full component.
// You review, adjust the styling,
// add your actual API endpoint.
// Done in 2 minutes.</pre>`,
    },
  },
  {
    id: 'understand',
    label: 'Understanding unfamiliar code',
    caption: 'You inherit a codebase and encounter something confusing. Before AI tools, you read docs and grep through files. Now you select the code and ask. The answer is instant and context-aware.',
    left: {
      label: 'Before AI tools',
      content: `<p>Read the function. Look up the library. Search Stack Overflow. Read the source code. Spend 20 minutes understanding one 15-line function.</p>`,
    },
    right: {
      label: 'With Cursor',
      content: `<p>Select the confusing function. Press Cmd+K. Ask: "What does this do and why does it use WeakRef here?"</p>
<p>Get a clear explanation in 10 seconds. Ask a follow-up. Understand in 2 minutes instead of 20.</p>`,
    },
  },
  {
    id: 'refactor',
    label: 'Refactoring',
    caption: 'Describing a refactor in English and having the AI produce the first draft saves the rote typing. You still review the diff carefully, because correctness is your responsibility, not the model\'s.',
    left: {
      label: 'Manual refactor',
      content: `<p>Rename variable in 12 files. Extract function. Update all call sites. Update tests. 45 minutes of careful work that feels like it should be faster.</p>`,
    },
    right: {
      label: 'With Claude Code',
      content: `<pre>// "Refactor this class to use
// dependency injection instead
// of hardcoded imports.
// Update all callers."

// Claude proposes the refactor.
// You review the diff, run tests,
// approve what looks right.</pre>`,
    },
  },
  {
    id: 'debug',
    label: 'Debugging',
    caption: 'Paste the error, the relevant code, and what you expected. A good AI response narrows the search space dramatically, even if it does not always give the exact fix. Think of it as a rubber duck that talks back.',
    left: {
      label: 'Debugging alone',
      content: `<p>Read the error message. Add console.logs. Bisect. Check the docs. Check the issue tracker. 30 minutes for what turns out to be a missing await.</p>`,
    },
    right: {
      label: 'With Claude',
      content: `<p>Paste the error + code. Get: "The function is async but you are not awaiting it. The value you are operating on is a Promise object, not the resolved value."</p>
<p>Fixed in 2 minutes.</p>`,
    },
  },
];

const AIDevWorkflow = () => {
  const [active, setActive] = useState(SCENARIOS[0]);

  return (
    <Wrapper>
      <TabRow>
        {SCENARIOS.map((s) => (
          <Tab key={s.id} $active={active.id === s.id} onClick={() => setActive(s)}>
            {s.label}
          </Tab>
        ))}
      </TabRow>
      <TwoPaneCompare left={active.left} right={active.right} />
      <Caption>{active.caption}</Caption>
    </Wrapper>
  );
};

export default AIDevWorkflow;
