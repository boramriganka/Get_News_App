import React, { useContext, useState } from 'react';
import styled, { ThemeContext, ThemeProvider } from 'styled-components';
import { Link } from 'react-router-dom';
import { CATEGORIES, getCategory } from '../../explainers/categories';
import { getByCategory, getBySlug, groupPieces } from '../../explainers/index';
import { HOME_COPY, START_HERE } from '../../explainers/homeCopy';
import { IDEA } from '../../explainers/models/eventLoop';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useDepth } from '../../hooks/useDepth';
import { benchTheme, chapter } from '../Themes';
import { QUESTIONS } from '../../explainers/discover';
import { GUIDES } from '../../explainers/guides';
import { guideProgress } from '../../hooks/useGuideProgress';
import { readRecent } from '../../hooks/useRecent';
import { openSearch } from '../ui/openSearch';
import DepthControl from '../ui/DepthControl';
import EventLoopModel from './interactives/EventLoopModel';
import { Wrap, Section, Lead } from '../ui/editorial';

const noTransient = { shouldForwardProp: (p) => !p.startsWith('$') };

// Paper on the left, the working model on the right, edge to edge.
const Hero = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);

  @media (max-width: 1000px) { grid-template-columns: minmax(0, 1fr); }
`;

const Pitch = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: clamp(28px, 4vw, 64px);
  padding: clamp(28px, 4vw, 64px) clamp(20px, 3.4vw, 56px) clamp(28px, 3vw, 44px) var(--gut);

  h1 {
    font-size: clamp(46px, 6.6vw, 124px);
    font-weight: 400;
    line-height: 0.96;
    letter-spacing: -0.04em;
    margin: 0 0 clamp(16px, 1.8vw, 28px) -0.03em;
  }

  h1 em { color: ${({ theme }) => theme.accent}; }

  @media (max-width: 1000px) { padding-right: var(--gut); }
`;

const Stage = styled.div`
  background: ${({ theme }) => theme.body};
  color: ${({ theme }) => theme.text};
  color-scheme: dark;
  padding: clamp(24px, 3vw, 48px) var(--gut) clamp(24px, 2.6vw, 40px) clamp(16px, 3vw, 48px);

  h2 { font-size: clamp(26px, 2.6vw, 42px); }

  > p {
    margin: 10px 0 clamp(18px, 2vw, 30px);
    max-width: 58ch;
    font: 400 18px/1.5 var(--font-read);
    color: ${({ theme }) => theme.textSecondary};
  }

  > a {
    display: inline-block;
    margin-top: 22px;
    font: 500 15px/1.4 var(--font-sans);
    color: ${({ theme }) => theme.accent};
    text-decoration: underline;
    text-underline-offset: 0.22em;
    text-decoration-thickness: 1px;
  }

  @media (max-width: 1000px) { padding-inline: var(--gut); }
`;

const SectionTitle = styled.h2`
  font-size: clamp(28px, 3.2vw, 50px);
`;

// One row of still cards, cut off by the right edge. The cut is the hint.
const Strip = styled.ol`
  display: flex;
  gap: 14px;
  list-style: none;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scroll-padding-inline: var(--gut);
  padding: clamp(20px, 2.4vw, 36px) var(--gut) 18px;
  scrollbar-width: thin;
  scrollbar-color: ${({ theme }) => `${theme.borderStrong} transparent`};

  li { flex: none; display: flex; scroll-snap-align: start; }
`;

const CARD_WIDTHS = ['400px', '300px', '360px', '420px', '300px', '340px'];

const Card = styled(Link).withConfig(noTransient)`
  display: flex;
  flex-direction: column;
  width: min(${({ $w }) => $w}, 78vw);
  min-height: 300px;
  padding: 20px;
  background: ${({ $field }) => $field};
  color: ${({ $on }) => $on};

  span { font: 500 14px/1.4 var(--font-sans); }
  h3 { font-size: clamp(26px, 2.2vw, 34px); margin: auto 0 10px; }
  p { font: 400 17px/1.45 var(--font-read); }

  &:hover h3 { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 0.12em; }
  &:focus-visible { outline-offset: -6px; outline-color: currentColor; }
`;

// The topic stays put while its pieces go by.
const TopicBlock = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 18px clamp(20px, 4vw, 72px);
  padding: clamp(24px, 3vw, 44px) 0;
  border-top: 1px solid ${({ theme }) => theme.text};

  @media (max-width: 900px) { grid-template-columns: minmax(0, 1fr); }
`;

const TopicHead = styled.div.withConfig(noTransient)`
  position: sticky;
  top: 84px;
  align-self: start;

  h3 { font-size: clamp(32px, 3.6vw, 58px); line-height: 1; }
  h3 a { color: ${({ $spot }) => $spot}; }
  h3 a:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 0.12em; }

  p {
    margin-top: 12px;
    max-width: 32ch;
    font: 400 17px/1.5 var(--font-read);
    color: ${({ theme }) => theme.textSecondary};
  }

  @media (max-width: 900px) { position: static; }
`;

const GroupLabel = styled.h4`
  font: 560 15px/1.4 var(--font-sans);
  letter-spacing: 0;
  padding-bottom: 8px;

  ul + & { margin-top: 32px; }
`;

const Pieces = styled.ul`
  list-style: none;

  a {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 24px;
    padding: 13px 10px;
    margin-inline: -10px;
    font: 420 clamp(18px, 1.5vw, 23px)/1.3 var(--font-serif);
    letter-spacing: -0.01em;
    transition: background var(--hover-off);
  }

  li + li { border-top: 1px solid ${({ theme }) => theme.border}; }

  a:hover { background: ${({ theme }) => theme.surface}; transition-duration: 0s; }

  small {
    flex: none;
    font: 420 14px/1.4 var(--font-sans);
    letter-spacing: 0;
    color: ${({ theme }) => theme.textSecondary};
    font-variant-numeric: tabular-nums;
  }
`;

const Finder = styled.div`
  margin-top: clamp(22px, 2.4vw, 36px);

  > button {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    width: 100%;
    max-width: 560px;
    min-height: 58px;
    padding: 8px 18px;
    border: 1px solid ${({ theme }) => theme.text};
    background: transparent;
    font: 400 clamp(18px, 1.4vw, 21px)/1.3 var(--font-read);
    color: ${({ theme }) => theme.textSecondary};
    text-align: left;
    cursor: text;
  }
  > button:hover { background: ${({ theme }) => theme.surface}; }
  kbd { padding: 2px 8px; border: 1px solid ${({ theme }) => theme.borderStrong}; font: 480 14px/1.4 var(--font-sans); }

  ul { margin-top: 12px; padding: 0; list-style: none; }
  li a {
    display: inline-block;
    padding: 6px 0;
    font: 480 16px/1.4 var(--font-sans);
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.22em;
    text-decoration-color: ${({ theme }) => theme.borderStrong};
  }
  li a:hover { text-decoration-color: currentColor; }
`;

const Resume = styled(Link)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 4px 24px;
  padding: 18px 0;
  border-block: 1px solid ${({ theme }) => theme.text};

  small { grid-column: 1 / -1; font: 480 15px/1.4 var(--font-sans); color: ${({ theme }) => theme.accent}; }
  strong { font: 420 clamp(24px, 2.6vw, 40px)/1.1 var(--font-serif); letter-spacing: -0.02em; }
  span { font: 420 15px/1.4 var(--font-sans); color: ${({ theme }) => theme.textSecondary}; }
  &:hover strong { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.12em; }
`;

// The guide you are part of the way through, or else the last piece you opened.
const whereYouWere = () => {
  const recent = readRecent();
  const started = GUIDES.map((g) => ({ g, read: guideProgress(g.slug).read }))
    .filter(({ g, read }) => read.length > 0 && read.length < g.chapterCount)
    .sort((a, b) => (recent.indexOf(a.g.slug) + 1 || 99) - (recent.indexOf(b.g.slug) + 1 || 99))[0];
  if (started) {
    const { g, read } = started;
    const next = g.chapterList.find((c) => !read.includes(c.id));
    return { to: `/explained/${g.slug}#${next.id}`, title: next.title, note: `${g.title}, ${read.length} of ${g.chapterCount} chapters done` };
  }
  const last = getBySlug(recent[0]);
  return last ? { to: `/explained/${last.slug}`, title: last.title, note: `${getCategory(last.category)?.short}, ${last.readingTime} min` } : null;
};

const SHOWN = 6;

const ExplainHome = () => {
  const theme = useContext(ThemeContext);
  const [depth, setDepth] = useDepth();
  const [resume] = useState(whereYouWere);
  useDocumentTitle(null);

  return (
    <>
      <Hero>
        <Pitch>
          <div>
            <h1>Tech, in <em>plain English</em></h1>
            <Lead>{HOME_COPY.lead}</Lead>
            <Finder>
              <button type="button" onClick={() => openSearch()}>What are you curious about? <kbd aria-hidden="true">/</kbd></button>
              <ul aria-label="Questions people ask">
                {QUESTIONS.slice(0, 3).map(([q, to]) => <li key={to}><Link to={to}>{q}</Link></li>)}
              </ul>
            </Finder>
          </div>
          <DepthControl depth={depth} onChange={setDepth} />
        </Pitch>
        <ThemeProvider theme={benchTheme}>
          <Stage>
            <h2>{IDEA[depth].title}</h2>
            <p>{IDEA[depth].text}</p>
            <EventLoopModel mode={depth} />
            <Link to="/explained/javascript-event-loop">Read the whole piece on the event loop</Link>
          </Stage>
        </ThemeProvider>
      </Hero>

      {resume && (
        <Wrap style={{ paddingTop: 'clamp(24px, 3vw, 48px)' }}>
          <Resume to={resume.to}><small>Carry on</small><strong>{resume.title}</strong><span>{resume.note}</span></Resume>
        </Wrap>
      )}

      <section style={{ paddingTop: 'clamp(44px, 6vw, 96px)' }}>
        <Wrap>
          <SectionTitle>{HOME_COPY.guidesTitle}</SectionTitle>
          <Lead style={{ marginTop: 14 }}>{HOME_COPY.guidesLead}</Lead>
        </Wrap>
        <Strip tabIndex={0} aria-label={HOME_COPY.guidesTitle}>
          {GUIDES.map((g, i) => {
            const { field, on } = chapter(g.category);
            return (
              <li key={g.slug}>
                <Card to={`/explained/${g.slug}`} $field={field} $on={on} $w={CARD_WIDTHS[i % CARD_WIDTHS.length]}>
                  <span>{getCategory(g.category)?.short}, {g.chapterCount} chapters</span>
                  <h3>{g.title}</h3>
                  <p>{g.promise}</p>
                </Card>
              </li>
            );
          })}
        </Strip>
      </section>

      <section style={{ paddingTop: 'clamp(44px, 6vw, 96px)' }}>
        <Wrap><SectionTitle>{HOME_COPY.startTitle}</SectionTitle></Wrap>
        <Strip tabIndex={0} aria-label={HOME_COPY.startTitle}>
          {START_HERE.map(getBySlug).filter(Boolean).map((e, i) => {
            const { field, on } = chapter(e.category);
            return (
              <li key={e.slug}>
                <Card to={`/explained/${e.slug}`} $field={field} $on={on} $w={CARD_WIDTHS[i % CARD_WIDTHS.length]}>
                  <span>{getCategory(e.category)?.short}, {e.readingTime} min</span>
                  <h3>{e.title}</h3>
                  <p>{e.promise}</p>
                </Card>
              </li>
            );
          })}
        </Strip>
      </section>

      <Section>
        <SectionTitle style={{ marginBottom: 'clamp(20px, 2.6vw, 40px)' }}>{HOME_COPY.allTitle}</SectionTitle>
        {CATEGORIES.map((cat) => (
          <TopicBlock key={cat.id} aria-label={cat.label}>
            <TopicHead $spot={chapter(cat.id, theme).spot}>
              <h3><Link to={`/topic/${cat.id}`}>{cat.short}</Link></h3>
              <p>{cat.blurb}</p>
            </TopicHead>
            <div>
              {groupPieces(getByCategory(cat.id)).map(({ title, pieces }) => (
                <React.Fragment key={title || 'all'}>
                  {title && <GroupLabel>{title}</GroupLabel>}
                  <Pieces>
                    {pieces.slice(0, SHOWN).map((e) => (
                      <li key={e.slug}>
                        <Link to={`/explained/${e.slug}`}>
                          {e.title}
                          <small>{e.readingTime} min</small>
                        </Link>
                      </li>
                    ))}
                    {pieces.length > SHOWN && <li><Link to={`/topic/${cat.id}`}>All {pieces.length} {title ? `under ${title}` : `in ${cat.short}`}</Link></li>}
                  </Pieces>
                </React.Fragment>
              ))}
            </div>
          </TopicBlock>
        ))}
      </Section>
    </>
  );
};

export default ExplainHome;
