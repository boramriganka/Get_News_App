import React, { Suspense, useState, useEffect, useCallback } from 'react';
import styled, { ThemeProvider } from 'styled-components';
import { useParams, Navigate } from 'react-router-dom';
import { getBySlug, explainerCategory } from '../../explainers/index';
import { chapter } from '../Themes';
import { Wrap, Lead, TextLink } from '../ui/editorial';
import DepthControl from '../ui/DepthControl';
import { useDepth } from '../../hooks/useDepth';
import { helpsToKnow } from '../../explainers/discover';
import { rememberPiece } from '../../hooks/useRecent';
import GuidePage from './guide/GuidePage';
import LinkPreview from './LinkPreview';
import WhereNext from './WhereNext';
import SectionRenderer, { sectionLinks } from './SectionRenderer';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const StoryPage = React.lazy(() => import('./story/StoryPage'));

const Layout = styled(Wrap)`
  padding-block: clamp(32px, 4vw, 64px);
`;

const Trail = styled.nav`
  display: flex;
  gap: 10px;
  font: 480 15px/1.4 var(--font-sans);
`;

const Title = styled.h1`
  font-size: clamp(36px, 5.6vw, 96px);
  font-weight: 420;
  line-height: 0.94;
  letter-spacing: -0.035em;
  max-width: 20ch;
  margin: 14px 0 clamp(20px, 2.4vw, 36px) -0.03em;
`;

const Intro = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 6fr) minmax(0, 4fr);
  gap: 28px clamp(24px, 8vw, 140px);
  align-items: end;

  @media (max-width: 900px) { grid-template-columns: minmax(0, 1fr); }
`;

const Details = styled.dl`
  font: 420 15px/1.45 var(--font-sans);

  div {
    display: grid;
    grid-template-columns: 90px 1fr;
    padding: 8px 0;
    border-top: 1px solid ${({ theme }) => theme.border};
  }

  dt { color: ${({ theme }) => theme.textSecondary}; }
  dd a {
    display: inline-block;
    margin: 0 14px 4px 0;
    text-decoration: underline;
    text-underline-offset: 0.2em;
    text-decoration-thickness: 1px;
  }
`;

// The reading switch stays under the header while you read.
const ModeBar = styled.div.withConfig({ shouldForwardProp: (p) => p !== '$still' })`
  position: ${({ $still }) => ($still ? 'static' : 'sticky')};
  top: 57px;
  z-index: 20;
  display: flex;
  align-items: center;
  margin-top: clamp(28px, 4vw, 56px);
  padding-block: 6px 10px;
  background: ${({ theme }) => theme.body};
  border-top: 1px solid ${({ theme }) => theme.text};
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const BackToTop = styled.button.withConfig({
  shouldForwardProp: (p) => !['$visible'].includes(p),
})`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  pointer-events: ${({ $visible }) => ($visible ? 'auto' : 'none')};
  transition: opacity 0.2s, color 0.2s, border-color 0.2s;
  z-index: 100;

  /* on a phone it would sit on top of the text */
  @media (max-width: 700px) { display: none; }

  &:hover {
    color: ${({ theme }) => theme.accent};
    border-color: ${({ theme }) => theme.accent};
  }
`;

const ExplainerPage = () => {
  const { slug } = useParams();
  const explainer = getBySlug(slug);
  const [mode, setMode] = useDepth();
  const [showTop, setShowTop] = useState(false);

  useDocumentTitle(explainer ? explainer.title : null);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { if (explainer) rememberPiece(explainer.slug); }, [explainer]);

  const scrollToTop = useCallback(() => window.scrollTo({ top: 0, behavior: 'smooth' }), []);

  if (!explainer) return <Navigate to="/" replace />;

  const cat = explainerCategory(explainer);
  if (explainer.kind === 'story') {
    return (
      <ThemeProvider theme={(t) => ({ ...t, accent: chapter(explainer.category, t).spot })}>
        <Suspense fallback={<div style={{ minHeight: '100vh' }} />}><StoryPage story={explainer} topic={cat} /></Suspense>
        <Layout><WhereNext explainer={explainer} /></Layout>
      </ThemeProvider>
    );
  }

  const first = helpsToKnow(explainer);

  return (
    <ThemeProvider theme={(t) => ({ ...t, accent: chapter(explainer.category, t).spot })}>
      <BackToTop $visible={showTop} onClick={scrollToTop} aria-label="Back to top">↑</BackToTop>
      <Layout>
        <article>
          <Trail aria-label="You are here">
            <TextLink to="/">Explainers</TextLink>
            {cat && <><span aria-hidden="true">/</span><TextLink to={`/topic/${cat.id}`}>{cat.short}</TextLink></>}
          </Trail>
          <Title>{explainer.title}</Title>
          <Intro>
            <Lead>{explainer.promise}</Lead>
            <Details>
              <div>
                <dt>{explainer.kind === 'paper' ? 'Added' : 'Published'}</dt>
                <dd>{new Date(explainer.publishedAt + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</dd>
              </div>
              {explainer.source && (
                <div>
                  <dt>Source</dt>
                  <dd>{explainer.source}</dd>
                </div>
              )}
              <div>
                <dt>Length</dt>
                <dd>{explainer.readingTime} minutes</dd>
              </div>
              {first.length > 0 && (
                <div>
                  <dt>Read first</dt>
                  <dd>{first.map((x) => <LinkPreview key={x.slug} to={`/explained/${x.slug}`}>{x.title}</LinkPreview>)}</dd>
                </div>
              )}
              {explainer.kind === 'guide' ? (
                <div>
                  <dt>Contents</dt>
                  <dd>{explainer.chapterCount} chapters, each with something to do</dd>
                </div>
              ) : (
              <div>
                <dt>Contents</dt>
                <dd>
                  {sectionLinks(explainer).map(({ id, label }) => (
                    <a key={id} href={`#${id}`}>{label}</a>
                  ))}
                </dd>
              </div>
              )}
            </Details>
          </Intro>

          <ModeBar $still={explainer.kind === 'guide'}>
            <DepthControl depth={mode} onChange={setMode} />
          </ModeBar>

          {explainer.kind === 'guide'
            ? <GuidePage slug={explainer.slug} mode={mode} />
            : <SectionRenderer explainer={explainer} mode={mode} />}
        </article>

        <WhereNext explainer={explainer} />
      </Layout>
    </ThemeProvider>
  );
};

export default ExplainerPage;
