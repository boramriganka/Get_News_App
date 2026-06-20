import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { Link, useParams, Navigate, useSearchParams } from 'react-router-dom';
import { getBySlug, explainerCategory } from '../../explainers/index';
import SectionRenderer from './SectionRenderer';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import ContextBridge from '../contextBridge/ContextBridge';
import { getBridgesForExplainer } from '../../data/contextBridges';
import { usePageMeta } from '../../hooks/usePageMeta';

const MODES = [
  { id: 'simple',    label: 'Simple',        hint: 'Plain language, no jargon.' },
  { id: 'dev',       label: 'Technical',     hint: 'Accurate detail for developers.' },
  { id: 'interview', label: 'Interview Prep', hint: 'Structured for technical interviews.' },
];

const STORAGE_KEY = 'journal_reader_mode';

// Reading progress bar — 2px fixed top, driven by scroll position (PRD §2.6)
const ProgressBar = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  height: 2px;
  background: ${({ theme }) => theme.accent};
  z-index: 500;
  pointer-events: none;
  will-change: width;
`;

const Layout = styled.div`
  max-width: 720px;
  margin: 0 auto;
  padding: 3rem 1.5rem 4rem;
`;

const Breadcrumb = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2.5rem;

  a {
    color: ${({ theme }) => theme.accent};
    &:hover { text-decoration: underline; }
  }
`;

const CategoryChip = styled(Link)`
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  background: ${({ theme }) => theme.accent}18;
  color: ${({ theme }) => theme.accent};
  border: 1px solid ${({ theme }) => theme.accent}30;
  margin-bottom: 1rem;
  display: block;
  width: fit-content;
`;

const Title = styled.h1`
  font-family: var(--font-serif);
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 500;
  line-height: 1.05;
  letter-spacing: -0.025em;
  color: ${({ theme }) => theme.text};
  margin: 0.75rem 0 1rem;
`;

const Promise = styled.p`
  font-family: var(--font-read);
  font-size: 1.15rem;
  font-style: italic;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.55;
  margin-bottom: 2rem;
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  flex-wrap: wrap;
`;

const LevelFieldset = styled.fieldset`
  border: none;
  padding: 0;
  margin: 0 0 2.5rem;

  legend {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 500;
    letter-spacing: 0.10em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.textSecondary};
    margin-bottom: 0.75rem;
  }
`;

const LevelOptions = styled.div`
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
`;

const LevelLabel = styled.label.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  border: 1px solid ${({ theme, $active }) => $active ? theme.accent : theme.border};
  background: ${({ theme, $active }) => $active ? theme.accent : 'transparent'};
  color: ${({ theme, $active }) => $active ? theme.body : theme.textSecondary};
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease-out),
              background var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out);

  input[type="radio"] {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
  }
`;

const LevelHint = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-sm);
  font-style: italic;
  color: ${({ theme }) => theme.textSecondary};
  margin-top: 0.5rem;
`;

const BackLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.textSecondary};
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid ${({ theme }) => theme.border};

  &:hover { color: ${({ theme }) => theme.accent}; }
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
  transition: opacity var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out),
              border-color var(--dur-fast) var(--ease-out);
  z-index: 100;

  &:hover {
    color: ${({ theme }) => theme.accent};
    border-color: ${({ theme }) => theme.accent};
  }
`;

const ExplainerPage = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const explainer = getBySlug(slug);

  const [mode, setMode] = useState(() => {
    const urlLevel = searchParams.get('level');
    if (urlLevel && MODES.some((m) => m.id === urlLevel)) return urlLevel;
    if (typeof localStorage === 'undefined') return 'simple';
    try { return localStorage.getItem(STORAGE_KEY) || 'simple'; } catch { return 'simple'; }
  });
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const articleRef = useRef(null);

  useDocumentTitle(explainer ? explainer.title : null);

  usePageMeta(explainer ? {
    title: `${explainer.title} — Journal`,
    description: explainer.promise,
    canonical: `${typeof window !== 'undefined' ? window.location.origin : ''}/explained/${slug}`,
  } : {});

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // Sync level to URL with replaceState (not pushState — back button stays clean)
  // and persist to localStorage.
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, mode); } catch {}
    const url = new URL(window.location.href);
    if (mode === 'simple') {
      url.searchParams.delete('level');
    } else {
      url.searchParams.set('level', mode);
    }
    window.history.replaceState(null, '', url.pathname + (url.search || ''));
  }, [mode]);

  // Inject canonical link — level variants share the base slug canonical.
  useEffect(() => {
    const canonical = `${window.location.origin}/explained/${slug}`;
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonical;
    return () => { if (link.parentNode) link.parentNode.removeChild(link); };
  }, [slug]);

  const scrollToTop = useCallback(() => window.scrollTo({ top: 0, behavior: 'smooth' }), []);

  // Reading progress bar (PRD §2.6)
  useEffect(() => {
    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      const viewH = window.innerHeight;
      const scrolled = Math.max(0, viewH - top);
      const pct = Math.min(100, Math.round((scrolled / (height + viewH)) * 100));
      setProgress(pct);
      setShowTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!explainer) return <Navigate to="/" replace />;

  const cat = explainerCategory(explainer);
  const activeMode = MODES.find((m) => m.id === mode) ?? MODES[0];
  const bridges = getBridgesForExplainer(slug);

  return (
    <>
      <ProgressBar style={{ width: `${progress}%` }} aria-hidden="true" />
      <BackToTop $visible={showTop} onClick={scrollToTop} aria-label="Back to top">↑</BackToTop>
      <Layout>
        <Breadcrumb>
          <Link to="/">Explainers</Link>
          <span>/</span>
          {cat && <Link to={`/topic/${cat.id}`}>{cat.short}</Link>}
        </Breadcrumb>

        {cat && <CategoryChip to={`/topic/${cat.id}`}>{cat.short}</CategoryChip>}

        <Title>{explainer.title}</Title>
        <Promise>{explainer.promise}</Promise>

        <Meta>
          <span>{explainer.readingTime} min read</span>
          <span>{new Date(explainer.publishedAt + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </Meta>

        <LevelFieldset>
          <legend>Explanation level</legend>
          <LevelOptions>
            {MODES.map((m) => (
              <LevelLabel key={m.id} $active={mode === m.id}>
                <input
                  type="radio"
                  name="level"
                  value={m.id}
                  checked={mode === m.id}
                  onChange={() => setMode(m.id)}
                />
                {m.label}
              </LevelLabel>
            ))}
          </LevelOptions>
          <LevelHint>{activeMode.hint}</LevelHint>
        </LevelFieldset>

        <article ref={articleRef}>
          <SectionRenderer
            sections={explainer.sections}
            interactiveId={explainer.interactiveId}
            mode={mode}
          />
        </article>

        {/* Context Bridge — relevant news stories (PRD §5.1) */}
        {bridges.length > 0 && (
          <section aria-label="Relevant current stories">
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-text-faint, currentColor)', opacity: 0.6, marginTop: '3rem', marginBottom: '0.25rem' }}>
              Related coverage
            </div>
            {bridges.map((b) => <ContextBridge key={b.id} bridge={b} />)}
          </section>
        )}

        <BackLink to="/">Back to all explainers</BackLink>
      </Layout>
    </>
  );
};

export default ExplainerPage;
