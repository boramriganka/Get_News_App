import React from 'react';
import styled from 'styled-components';
import StepPlayer from './StepPlayer';

const Stage = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Timeline = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const PromiseRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const PromiseName = styled.span`
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: ${({ theme }) => theme.textSecondary};
  min-width: 80px;
`;

const StateChip = styled.span.withConfig({
  shouldForwardProp: (p) => !['$state'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  background: ${({ theme, $state }) => {
    if ($state === 'fulfilled') return '#2ecc7125';
    if ($state === 'rejected') return '#e74c3c25';
    return theme.border;
  }};
  color: ${({ theme, $state }) => {
    if ($state === 'fulfilled') return '#27ae60';
    if ($state === 'rejected') return '#c0392b';
    return theme.textSecondary;
  }};
  border: 1px solid ${({ theme, $state }) => {
    if ($state === 'fulfilled') return '#2ecc7150';
    if ($state === 'rejected') return '#e74c3c50';
    return theme.border;
  }};
`;

const ValueDisplay = styled.span`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: ${({ theme }) => theme.accent};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const CodeBlock = styled.div`
  background: ${({ theme }) => theme.body};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  padding: 0.875rem 1rem;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  line-height: 1.65;
  color: ${({ theme }) => theme.text};
  white-space: pre;
  overflow-x: auto;
`;

const Caption = styled.p`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  opacity: 0.55;
  line-height: 1.5;
`;

const STEPS = [
  {
    code: `const p = new Promise((resolve, reject) => {
  // work happens here
  resolve(42);
});`,
    promises: [
      { name: 'p', state: 'pending', value: null },
    ],
    caption: 'A Promise is created. Its initial state is "pending". The executor function runs synchronously.',
  },
  {
    code: `const p = new Promise((resolve, reject) => {
  resolve(42); // called!
});`,
    promises: [
      { name: 'p', state: 'fulfilled', value: '42' },
    ],
    caption: 'resolve(42) is called inside the executor. The promise transitions to "fulfilled" with value 42. It can never change state again.',
  },
  {
    code: `const p = Promise.resolve(42);

const p2 = p.then(val => val * 2);`,
    promises: [
      { name: 'p', state: 'fulfilled', value: '42' },
      { name: 'p2', state: 'pending', value: null },
    ],
    caption: '.then() returns a new promise p2. The callback runs in the microtask queue (after the current synchronous code).',
  },
  {
    code: `const p = Promise.resolve(42);

const p2 = p.then(val => val * 2); // 42 * 2 = 84`,
    promises: [
      { name: 'p', state: 'fulfilled', value: '42' },
      { name: 'p2', state: 'fulfilled', value: '84' },
    ],
    caption: 'The microtask runs. p2 fulfills with 84. This is why Promise chains are non-blocking: the resolution happens after the call stack clears.',
  },
  {
    code: `const p = Promise.reject(new Error("fail"));

const p2 = p
  .then(val => val * 2)  // skipped
  .catch(err => "recovered"); `,
    promises: [
      { name: 'p', state: 'rejected', value: 'Error: fail' },
      { name: '.then()', state: 'rejected', value: 'skipped' },
      { name: '.catch()', state: 'fulfilled', value: '"recovered"' },
    ],
    caption: 'A rejected promise skips .then() handlers and flows to the nearest .catch(). The catch handler returns a value, so the chain recovers and fulfills.',
  },
  {
    code: `// async/await is syntax sugar over Promises
async function fetchData() {
  try {
    const result = await fetch("/api/data");
    return await result.json(); // another await
  } catch (err) {
    return null; // like .catch()
  }
}`,
    promises: [
      { name: 'fetchData()', state: 'pending', value: 'Promise<...>' },
    ],
    caption: 'async/await is not different from Promises. "await" pauses that function while the promise resolves (via the microtask queue), then resumes. The function always returns a Promise.',
  },
];

const renderStep = (step) => (
  <Stage>
    <CodeBlock>{step.code}</CodeBlock>
    <Timeline>
      {step.promises.map((p) => (
        <PromiseRow key={p.name}>
          <PromiseName>{p.name}</PromiseName>
          <StateChip $state={p.state}>{p.state}</StateChip>
          {p.value !== null && <ValueDisplay>= {p.value}</ValueDisplay>}
        </PromiseRow>
      ))}
    </Timeline>
    <Caption>{step.caption}</Caption>
  </Stage>
);

const PromiseTimeline = () => (
  <StepPlayer steps={STEPS} renderStep={renderStep} interval={2500} />
);

export default PromiseTimeline;
