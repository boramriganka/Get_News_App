import React, { Suspense } from 'react';
import styled, { ThemeProvider } from 'styled-components';
import { labelsFor } from '../../explainers/sectionLabels';
import { parseBlocks, parseInline } from '../../utils/richText';
import { benchTheme } from '../Themes';
import LinkPreview from './LinkPreview';
import { INTERACTIVES } from './interactives/index';

export const Inline = ({ parts }) =>
  parts.map((p, i) => {
    if (p.code) return <code key={i}>{p.code}</code>;
    if (p.href) return <LinkPreview key={i} to={p.href}>{p.text}</LinkPreview>;
    return <React.Fragment key={i}>{p.text}</React.Fragment>;
  });

const Rich = ({ children }) =>
  parseBlocks(children).map((b, i) => (b.type === 'code'
    ? <pre key={i} tabIndex={0}><code>{b.text}</code></pre>
    : <p key={i}><Inline parts={b.parts} /></p>));

const resolveContent = (content, mode) => {
  if (!content) return null;
  if (typeof content === 'string') return content;
  return content[mode] || content.dev || content.simple || '';
};

const STEP_REGEXES = [
  /\(\d+\)\s*/g,
  /Step\s+\d+[:.]\s*/gi,
  /Stage\s+\d+[:.]\s*/gi,
  /Rule\s+\d+\s*[-:.]\s*/gi,
  /Phase\s+\d+[:.]\s*/gi,
];

const parseSteps = (text) => {
  for (const regex of STEP_REGEXES) {
    regex.lastIndex = 0;
    const matches = [...text.matchAll(regex)];
    if (matches.length < 2) continue;
    regex.lastIndex = 0;
    const parts = text.split(regex).map((s) => s.trim()).filter((s) => s.length > 0);
    if (parts.length < 2) continue;
    const firstMatchIndex = matches[0].index;
    const hasIntro = firstMatchIndex > 0;
    const intro = hasIntro ? parts[0] : null;
    const items = hasIntro ? parts.slice(1) : parts;
    if (items.length >= 2) return { intro, items };
  }
  return null;
};

export const Prose = styled.div`
  font: 400 clamp(18px, 1.35vw, 21px)/1.6 var(--font-read);
  max-width: 66ch;

  p + p, pre + p, p + pre { margin-top: 0.75em; }

  code { font: 0.86em/1.4 var(--font-mono); overflow-wrap: anywhere; }

  pre {
    padding: 14px 16px;
    overflow-x: auto;
    background: ${({ theme }) => theme.surface};
  }

  pre code { font-size: 15px; line-height: 1.55; overflow-wrap: normal; }
`;

// Steps are numbered in the margin, large and thin.
const StepList = styled.ol`
  list-style: none;
  counter-reset: step;
  margin-top: 18px;
  max-width: 760px;
`;

const StepItem = styled.li`
  code { font: 0.86em/1.4 var(--font-mono); overflow-wrap: anywhere; }
  counter-increment: step;
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr);
  padding: 14px 0;
  border-top: 1px solid ${({ theme }) => theme.border};
  font: 400 clamp(18px, 1.3vw, 20px)/1.55 var(--font-read);

  &::before {
    content: counter(step);
    font: 420 34px/1 var(--font-serif);
    font-variant-numeric: lining-nums;
    color: ${({ theme }) => theme.accent};
  }
`;

const SectionBlock = styled.section`
  scroll-margin-top: 140px;
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 14px clamp(20px, 3vw, 48px);
  padding: clamp(24px, 3vw, 44px) 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  > h2 {
    font-size: clamp(24px, 2.2vw, 34px);
    font-weight: 420;
  }

  @media (max-width: 900px) { grid-template-columns: minmax(0, 1fr); }
`;

export const Bench = styled.section`
  scroll-margin-top: 140px;
  margin: clamp(28px, 4vw, 56px) 0;
  background: ${({ theme }) => theme.body};
  color: ${({ theme }) => theme.text};
  color-scheme: dark;

  > h2, > h3 {
    font: 560 17px/1.3 var(--font-sans);
    letter-spacing: 0;
    padding: 14px 18px;
    border-bottom: 1px solid ${({ theme }) => theme.border};
  }

  > div {
    max-width: 960px;
    margin: 0 auto;
    padding: clamp(16px, 2.6vw, 36px);
  }
`;

const SuspenseFallback = styled.p`
  min-height: 280px;
  display: grid;
  place-content: center;
  font: 420 15px/1.4 var(--font-sans);
  color: ${({ theme }) => theme.textSecondary};
`;

const DeepDive = styled.details`
  border-bottom: 1px solid ${({ theme }) => theme.border};

  summary {
    display: flex;
    align-items: baseline;
    gap: 14px;
    padding: 20px 0;
    cursor: pointer;
    list-style: none;
    font: 420 clamp(24px, 2.2vw, 34px)/1.1 var(--font-serif);
    letter-spacing: -0.022em;

    &::-webkit-details-marker { display: none; }
    &::before { content: '+'; width: 0.7em; font-family: var(--font-sans); font-weight: 420; }
  }

  &[open] summary::before { content: '\\2212'; }

  > div { padding: 0 0 32px; }

  ul { list-style: none; margin-top: 18px; }
  li { padding: 6px 0; font: 480 15px/1.4 var(--font-sans); }

  a {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.22em;
    text-decoration-color: ${({ theme }) => theme.borderStrong};
    &:hover { text-decoration-color: currentColor; }
  }
`;

const Steps = styled.ol`
  list-style: none;
  counter-reset: step;

  li {
    counter-increment: step;
    display: grid;
    grid-template-columns: 32px minmax(0, 1fr);
    padding: 12px 0;
    border-top: 1px solid ${({ theme }) => theme.border};
    font: 400 clamp(17px, 1.25vw, 19px)/1.5 var(--font-read);
  }
  li::before { content: counter(step); font: 500 15px/1.75 var(--font-sans); color: ${({ theme }) => theme.accent}; }
  b { display: block; font: 560 16px/1.5 var(--font-sans); }
`;

const Numbers = styled.dl`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 24px 28px;

  dt { font: 420 clamp(30px, 3.2vw, 48px)/1.1 var(--font-serif); letter-spacing: -0.03em; color: ${({ theme }) => theme.accent}; }
  dd { margin-top: 6px; font: 400 17px/1.45 var(--font-read); }
`;

// Contents list for a piece: only sections that will actually be drawn.
export const sectionLinks = (explainer) =>
  explainer.sections
    .map((s) => {
      if (s.type === 'visual') {
        return INTERACTIVES[explainer.interactiveId] ? { id: 'demo', label: 'Try it' } : null;
      }
      const label = labelsFor(explainer)[s.type];
      return label ? { id: s.type, label } : null;
    })
    .filter(Boolean);

const SectionRenderer = ({ explainer, mode }) => {
  const { sections, interactiveId } = explainer;
  const labels = labelsFor(explainer);
  const Interactive = interactiveId ? INTERACTIVES[interactiveId] : null;

  return (
    <>
      {sections.map((section, i) => {
        if (section.type === 'visual') {
          if (!Interactive) return null;
          return (
            <ThemeProvider key={i} theme={benchTheme}>
              <Bench id="demo">
                <h2>Try it</h2>
                <div>
                  <Suspense fallback={<SuspenseFallback>Loading the demo</SuspenseFallback>}>
                    <Interactive mode={mode} />
                  </Suspense>
                </div>
              </Bench>
            </ThemeProvider>
          );
        }

        if (section.type === 'deeperDive') {
          return (
            <DeepDive key={i} id={section.type} open={explainer.kind === 'paper'}>
              <summary>{labels.deeperDive}</summary>
              <div>
                <Prose><Rich>{section.content}</Rich></Prose>
                {section.links && section.links.length > 0 && (
                  <ul>
                    {section.links.map((link) => (
                      <li key={link.url}>
                        <a href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </DeepDive>
          );
        }

        if (section.items) {
          return (
            <SectionBlock key={i} id={section.type}>
              <h2>{labels[section.type]}</h2>
              {section.type === 'numbers' ? (
                <Numbers>{section.items.map(([n, text]) => <div key={text}><dt>{n}</dt><dd>{text}</dd></div>)}</Numbers>
              ) : (
                <Steps>{section.items.map(([name, text]) => <li key={name}><div><b>{name}</b>{text}</div></li>)}</Steps>
              )}
            </SectionBlock>
          );
        }

        const content = resolveContent(section.content, mode);
        if (!content) return null;
        const label = labels[section.type];
        const parsed = parseSteps(content);

        return (
          <SectionBlock key={i} id={section.type}>
            {label ? <h2>{label}</h2> : <span />}
            {parsed ? (
              <div>
                {parsed.intro && <Prose><Rich>{parsed.intro}</Rich></Prose>}
                <StepList>
                  {parsed.items.map((item, j) => (
                    <StepItem key={j}><span><Inline parts={parseInline(item)} /></span></StepItem>
                  ))}
                </StepList>
              </div>
            ) : (
              <Prose><Rich>{content}</Rich></Prose>
            )}
          </SectionBlock>
        );
      })}
    </>
  );
};

export default SectionRenderer;
