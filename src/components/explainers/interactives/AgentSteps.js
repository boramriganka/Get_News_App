import React from 'react';
import styled from 'styled-components';
import StepPlayer from './StepPlayer';

const Stage = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const MessageBubble = styled.div.withConfig({
  shouldForwardProp: (p) => !['$role'].includes(p),
})`
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;

  ${({ $role }) => $role === 'user' && `
    flex-direction: row-reverse;
    align-self: flex-end;
    max-width: 80%;
  `}
`;

const Avatar = styled.div.withConfig({
  shouldForwardProp: (p) => !['$role'].includes(p),
})`
  width: 30px;
  height: 30px;
  min-width: 30px;
  border-radius: 50%;
  background: ${({ theme, $role }) => $role === 'tool' ? theme.border : $role === 'agent' ? theme.accent + '30' : theme.surface};
  border: 1px solid ${({ theme, $role }) => $role === 'agent' ? theme.accent : theme.border};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.72rem;
  font-family: var(--font-mono);
  font-weight: 600;
  color: ${({ theme, $role }) => $role === 'agent' ? theme.accent : theme.textSecondary};
`;

const Bubble = styled.div.withConfig({
  shouldForwardProp: (p) => !['$role'].includes(p),
})`
  padding: 0.625rem 0.875rem;
  border-radius: 10px;
  font-size: 0.88rem;
  line-height: 1.5;
  max-width: 85%;
  background: ${({ theme, $role }) =>
    $role === 'tool' ? theme.surface :
    $role === 'agent' ? theme.accent + '15' :
    theme.body};
  border: 1px solid ${({ theme, $role }) =>
    $role === 'tool' ? theme.border :
    $role === 'agent' ? theme.accent + '40' :
    theme.border};
  color: ${({ theme }) => theme.text};

  code {
    font-family: var(--font-mono);
    font-size: 0.78rem;
    background: ${({ theme }) => theme.body};
    padding: 0.1em 0.35em;
    border-radius: 3px;
  }
`;

const RoleTag = styled.span`
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  display: block;
  margin-bottom: 0.2rem;
`;

const STEPS = [
  {
    messages: [
      { role: 'user', avatar: 'U', text: 'What is the weather in Tokyo today?' },
    ],
    caption: 'The user sends a natural language request. The agent receives it.',
  },
  {
    messages: [
      { role: 'user', avatar: 'U', text: 'What is the weather in Tokyo today?' },
      { role: 'agent', avatar: 'A', text: 'I need to look up current weather. I will call the weather tool with location "Tokyo".' },
    ],
    caption: 'The agent reasons about what it needs and decides to call a tool. This "think before acting" loop is the core of an agent.',
  },
  {
    messages: [
      { role: 'user', avatar: 'U', text: 'What is the weather in Tokyo today?' },
      { role: 'agent', avatar: 'A', text: 'I need to look up current weather. I will call the weather tool with location "Tokyo".' },
      { role: 'tool', avatar: 'T', text: 'Tool call: get_weather({ location: "Tokyo" })\nResult: { temp: 24, condition: "Partly cloudy", humidity: 68 }' },
    ],
    caption: 'The agent calls the tool. The tool runs and returns structured data. The agent does not make up facts, it uses real tool output.',
  },
  {
    messages: [
      { role: 'user', avatar: 'U', text: 'What is the weather in Tokyo today?' },
      { role: 'agent', avatar: 'A', text: 'I need to look up current weather. I will call the weather tool with location "Tokyo".' },
      { role: 'tool', avatar: 'T', text: 'Tool call: get_weather({ location: "Tokyo" })\nResult: { temp: 24, condition: "Partly cloudy", humidity: 68 }' },
      { role: 'agent', avatar: 'A', text: 'The weather in Tokyo today is 24 degrees, partly cloudy, with 68% humidity. A light jacket would be comfortable.' },
    ],
    caption: 'The agent synthesizes the tool result into a natural language response. The cycle: Observe -> Think -> Act -> Observe again.',
  },
  {
    messages: [
      { role: 'user', avatar: 'U', text: 'What is the weather in Tokyo today?' },
      { role: 'agent', avatar: 'A', text: 'The weather in Tokyo today is 24 degrees, partly cloudy, with 68% humidity. A light jacket would be comfortable.' },
      { role: 'user', avatar: 'U', text: 'Should I bring an umbrella?' },
      { role: 'agent', avatar: 'A', text: 'Let me check if rain is expected...' },
      { role: 'tool', avatar: 'T', text: 'Tool call: get_forecast({ location: "Tokyo", hours: 24 })\nResult: { rain_probability: 0.12 }' },
      { role: 'agent', avatar: 'A', text: 'Rain probability is only 12% today. You likely do not need an umbrella, but you could bring a compact one if you want to be safe.' },
    ],
    caption: 'Agents can handle multi-turn conversations and call multiple tools in sequence. Each action informs the next. This is why they feel more like a coworker than a search box.',
  },
];

const renderStep = (step) => (
  <Stage>
    {step.messages.map((msg, i) => (
      <MessageBubble key={i} $role={msg.role}>
        <Avatar $role={msg.role}>{msg.avatar}</Avatar>
        <div>
          <RoleTag>{msg.role}</RoleTag>
          <Bubble $role={msg.role} style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</Bubble>
        </div>
      </MessageBubble>
    ))}
    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', opacity: 0.55, lineHeight: 1.5 }}>
      {step.caption}
    </p>
  </Stage>
);

const AgentSteps = () => (
  <StepPlayer steps={STEPS} renderStep={renderStep} />
);

export default AgentSteps;
