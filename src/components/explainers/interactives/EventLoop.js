import React from 'react';
import styled from 'styled-components';
import StepPlayer from './StepPlayer';

const Stage = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 0.75rem;

  @media (max-width: 480px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

const ColLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 0.25rem;
`;

const StackItem = styled.div.withConfig({
  shouldForwardProp: (p) => !['$active', '$type'].includes(p),
})`
  padding: 0.3rem 0.6rem;
  border-radius: 5px;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  border: 1px solid ${({ theme, $active, $type }) => {
    if ($active) return theme.accent;
    if ($type === 'micro') return theme.accent + '50';
    return theme.border;
  }};
  background: ${({ theme, $active, $type }) => {
    if ($active) return theme.accent + '20';
    if ($type === 'micro') return theme.accent + '08';
    return theme.surface;
  }};
  color: ${({ theme, $active }) => $active ? theme.accent : theme.text};
  transition: all 0.25s;
`;

const OutputLine = styled.p.withConfig({
  shouldForwardProp: (p) => !['$new'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: ${({ theme, $new }) => $new ? theme.accent : theme.textSecondary};
  padding: 0.15rem 0;
`;

const Caption = styled.p`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  opacity: 0.55;
  line-height: 1.5;
`;

const STEPS = [
  {
    caption: 'The script starts. Synchronous code runs on the call stack.',
    callStack: [{ text: 'main()', active: true }],
    taskQueue: [],
    microQueue: [],
    output: [],
  },
  {
    caption: 'console.log("start") executes immediately. It is synchronous.',
    callStack: [{ text: 'console.log("start")', active: true }, { text: 'main()', active: false }],
    taskQueue: [],
    microQueue: [],
    output: [{ text: '"start"', isNew: true }],
  },
  {
    caption: 'setTimeout callback is registered. It goes to the Task Queue after 0ms. The call stack continues without waiting.',
    callStack: [{ text: 'setTimeout(cb, 0)', active: true }, { text: 'main()', active: false }],
    taskQueue: [{ text: 'setTimeout callback', type: 'task' }],
    microQueue: [],
    output: [{ text: '"start"' }],
  },
  {
    caption: 'Promise.resolve() callback is registered in the Microtask Queue (higher priority than Task Queue).',
    callStack: [{ text: 'Promise.resolve().then(cb)', active: true }, { text: 'main()', active: false }],
    taskQueue: [{ text: 'setTimeout callback', type: 'task' }],
    microQueue: [{ text: 'Promise callback', type: 'micro', active: true }],
    output: [{ text: '"start"' }],
  },
  {
    caption: 'console.log("end") runs. The synchronous script finishes. The call stack empties.',
    callStack: [{ text: 'console.log("end")', active: true }, { text: 'main()', active: false }],
    taskQueue: [{ text: 'setTimeout callback', type: 'task' }],
    microQueue: [{ text: 'Promise callback', type: 'micro' }],
    output: [{ text: '"start"' }, { text: '"end"', isNew: true }],
  },
  {
    caption: 'Call stack is empty. The event loop checks the Microtask Queue FIRST. The Promise callback runs.',
    callStack: [{ text: 'Promise callback', active: true, type: 'micro' }],
    taskQueue: [{ text: 'setTimeout callback', type: 'task' }],
    microQueue: [],
    output: [{ text: '"start"' }, { text: '"end"' }, { text: '"promise"', isNew: true }],
  },
  {
    caption: 'Microtask Queue is empty. Now the event loop picks from the Task Queue. setTimeout callback runs.',
    callStack: [{ text: 'setTimeout callback', active: true }],
    taskQueue: [],
    microQueue: [],
    output: [{ text: '"start"' }, { text: '"end"' }, { text: '"promise"' }, { text: '"timeout"', isNew: true }],
  },
];

const renderStep = (step) => (
  <Stage>
    <Grid>
      <Column>
        <ColLabel>Call Stack</ColLabel>
        {step.callStack.length === 0 && <StackItem style={{ opacity: 0.3 }}>empty</StackItem>}
        {[...step.callStack].reverse().map((item, i) => (
          <StackItem key={i} $active={item.active} $type={item.type}>{item.text}</StackItem>
        ))}
      </Column>
      <Column>
        <ColLabel>Microtask Queue</ColLabel>
        {step.microQueue.length === 0 && <StackItem style={{ opacity: 0.3 }}>empty</StackItem>}
        {step.microQueue.map((item, i) => (
          <StackItem key={i} $active={item.active} $type="micro">{item.text}</StackItem>
        ))}
      </Column>
      <Column>
        <ColLabel>Task Queue</ColLabel>
        {step.taskQueue.length === 0 && <StackItem style={{ opacity: 0.3 }}>empty</StackItem>}
        {step.taskQueue.map((item, i) => (
          <StackItem key={i}>{item.text}</StackItem>
        ))}
      </Column>
    </Grid>
    <div>
      <ColLabel>Console output</ColLabel>
      {step.output.length === 0 && <OutputLine style={{ opacity: 0.3 }}>nothing yet</OutputLine>}
      {step.output.map((line, i) => (
        <OutputLine key={i} $new={line.isNew}>{line.text}</OutputLine>
      ))}
    </div>
    <Caption>{step.caption}</Caption>
  </Stage>
);

const EventLoop = () => (
  <StepPlayer steps={STEPS} renderStep={renderStep} interval={2200} />
);

export default EventLoop;
