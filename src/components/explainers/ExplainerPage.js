import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { Link, useParams, Navigate, useSearchParams } from 'react-router-dom';
import allExplainers, { getBySlug, explainerCategory } from '../../explainers/index';
import SectionRenderer from './SectionRenderer';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import ContextBridge from '../contextBridge/ContextBridge';
import { getBridgesForExplainer } from '../../data/contextBridges';
import { usePageMeta } from '../../hooks/usePageMeta';

const MODES = [
  { id: 'simple',  label: 'Simple',    hint: 'Plain language, no jargon.' },
  { id: 'dev',     label: 'Technical', hint: 'Accurate detail for developers.' },
  { id: 'diagram', label: 'Diagram',   hint: 'Visual overview — minimal text, maximum clarity.' },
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

const LevelSelector = styled.div`
  margin: 0 0 2.5rem;
`;

const LevelLegend = styled.p`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.75rem;
`;

const LevelOptions = styled.div`
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
`;

const LevelBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  border: 1px solid ${({ theme, $active }) => $active ? theme.accent : theme.border};
  background: ${({ theme, $active }) => $active ? theme.accent : 'transparent'};
  color: ${({ theme, $active }) => $active ? theme.body : theme.textSecondary};
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease-out),
              background var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out);

  &:hover:not([aria-pressed="true"]) {
    border-color: ${({ theme }) => theme.borderStrong};
    color: ${({ theme }) => theme.ink};
  }
`;

const LevelHint = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-sm);
  font-style: italic;
  color: ${({ theme }) => theme.textSecondary};
  margin-top: 0.5rem;
`;

const ModeBanner = styled.div.withConfig({
  shouldForwardProp: (p) => !['$mode'].includes(p),
})`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem 1rem;
  border-radius: 6px;
  margin-bottom: 2rem;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.07em;
  background: ${({ theme, $mode }) =>
    $mode === 'dev' ? theme.accent + '15' :
    $mode === 'diagram' ? theme.success + '15' :
    theme.border + '80'};
  border: 1px solid ${({ theme, $mode }) =>
    $mode === 'dev' ? theme.accent + '40' :
    $mode === 'diagram' ? theme.success + '40' :
    theme.border};
  color: ${({ theme, $mode }) =>
    $mode === 'dev' ? theme.accent :
    $mode === 'diagram' ? theme.success :
    theme.textSecondary};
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

// ── Explainer ending (PRD §7.3) ──────────────────────────────────────────────

const EndingRule = styled.hr`
  border: none;
  border-top: 1px solid ${({ theme }) => theme.border};
  margin: 3rem 0;
`;

const EndingLabel = styled.p`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  margin-bottom: 0.75rem;
`;

const TakeawayBox = styled.div`
  background: ${({ theme }) => theme.paperSoft};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 4px;
  padding: 1.25rem 1.5rem;
  font-family: var(--font-read);
  font-size: 1rem;
  line-height: 1.65;
  color: ${({ theme }) => theme.ink};
  margin-bottom: 1rem;
`;

const SourcesRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 1rem;
`;

const SourceLink = styled.a`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: ${({ theme }) => theme.accent};
  letter-spacing: 0.04em;

  &:hover { text-decoration: underline; }
`;

const FeedbackRow = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const FeedbackPrompt = styled.p`
  font-family: var(--font-read);
  font-size: var(--text-sm);
  color: ${({ theme }) => theme.textMuted};
  margin-bottom: 0.75rem;
`;

const FeedbackBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$selected'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  padding: 0.35rem 0.9rem;
  border-radius: 999px;
  border: 1px solid ${({ theme, $selected }) => $selected ? theme.success : theme.border};
  background: ${({ theme, $selected }) => $selected ? theme.success + '18' : 'transparent'};
  color: ${({ theme, $selected }) => $selected ? theme.success : theme.textSecondary};
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease-out),
              background var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.success};
    color: ${({ theme }) => theme.success};
  }
`;

const ContinueGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1px;
  background: ${({ theme }) => theme.border};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 4px;
  overflow: hidden;
`;

const ContinueCard = styled(Link)`
  display: block;
  padding: 1rem 1.25rem;
  background: ${({ theme }) => theme.body};
  transition: background var(--dur-fast) var(--ease-out);

  &:hover { background: ${({ theme }) => theme.surface}; }
`;

const ContinueCardCat = styled.span`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};
  display: block;
  margin-bottom: 0.3rem;
`;

const ContinueCardTitle = styled.p`
  font-family: var(--font-serif);
  font-size: var(--text-base);
  color: ${({ theme }) => theme.ink};
  line-height: 1.3;
  margin: 0;
`;

const PrevNextRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const PrevNextLink = styled(Link).withConfig({
  shouldForwardProp: (p) => !['$align'].includes(p),
})`
  display: block;
  padding: 0.85rem 1rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 4px;
  text-align: ${({ $align }) => $align};
  transition: border-color var(--dur-fast) var(--ease-out);

  small {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    letter-spacing: 0.08em;
    color: ${({ theme }) => theme.textFaint};
    display: block;
    margin-bottom: 0.3rem;
  }

  strong {
    font-family: var(--font-serif);
    font-size: var(--text-base);
    color: ${({ theme }) => theme.ink};
    font-weight: 500;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &:hover {
    border-color: ${({ theme }) => theme.borderStrong};
  }
`;

const AuthorBlock = styled.div`
  display: flex;
  gap: 1rem;
  align-items: flex-start;
`;

const AuthorMonogram = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.textInverse};
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const AuthorText = styled.div`
  h4 {
    font-family: var(--font-serif);
    font-size: var(--text-base);
    font-weight: 500;
    color: ${({ theme }) => theme.ink};
    margin: 0 0 0.3rem;
  }
  p {
    font-family: var(--font-read);
    font-size: var(--text-sm);
    color: ${({ theme }) => theme.textMuted};
    line-height: 1.55;
    margin: 0;
  }
`;

const NewsletterBox = styled.div`
  background: ${({ theme }) => theme.paperSoft};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 4px;
  padding: 1.5rem;
  text-align: center;

  h4 {
    font-family: var(--font-serif);
    font-size: var(--text-lg);
    font-weight: 500;
    color: ${({ theme }) => theme.ink};
    margin: 0 0 0.5rem;
  }
  p {
    font-family: var(--font-read);
    font-size: var(--text-sm);
    color: ${({ theme }) => theme.textMuted};
    margin: 0 0 1rem;
    line-height: 1.55;
  }
`;

const RssLinks = styled.div`
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-top: 0.5rem;
`;

const RssLink = styled.a`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.textSecondary};
  border-bottom: 1px solid currentColor;
  padding-bottom: 1px;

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

// Inline feedback component (PRD §7.3: Yes / Partly / Not really)
const ExplainerFeedback = ({ slug }) => {
  const [choice, setChoice] = useState(null); // SSR-safe; localStorage applied below

  useEffect(() => {
    try {
      const stored = localStorage.getItem(`explainer_fb_${slug}`);
      if (stored) setChoice(stored);
    } catch {}
  }, [slug]);

  const handleChoice = (value) => {
    setChoice(value);
    try { localStorage.setItem(`explainer_fb_${slug}`, value); } catch {}
  };

  return (
    <section aria-labelledby="feedback-label">
      <EndingRule />
      <EndingLabel id="feedback-label">Was this useful?</EndingLabel>
      <FeedbackPrompt>Did this explainer help you understand the topic?</FeedbackPrompt>
      <FeedbackRow role="group" aria-label="Usefulness feedback">
        {[
          { value: 'yes', label: 'Yes' },
          { value: 'partly', label: 'Partly' },
          { value: 'no', label: 'Not really' },
        ].map(({ value, label }) => (
          <FeedbackBtn
            key={value}
            type="button"
            $selected={choice === value}
            aria-pressed={choice === value}
            onClick={() => handleChoice(value)}
          >
            {label}
          </FeedbackBtn>
        ))}
      </FeedbackRow>
      {choice && (
        <p style={{ fontFamily: 'var(--font-read)', fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
          {choice === 'yes' ? 'Glad it helped.' : choice === 'partly' ? 'Thanks — I\'ll keep refining it.' : 'Appreciated. I\'ll work on making this clearer.'}
        </p>
      )}
    </section>
  );
};

const ExplainerPage = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const explainer = getBySlug(slug);
  const cat = explainer ? explainerCategory(explainer) : null;

  // SSR-safe init: only use the URL param (deterministic); localStorage is
  // applied in useEffect below so server and client render identically on
  // first paint, avoiding React hydration mismatches.
  const [mode, setMode] = useState(() => {
    const urlLevel = searchParams.get('level');
    if (urlLevel && MODES.some((m) => m.id === urlLevel)) return urlLevel;
    return 'simple';
  });
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const articleRef = useRef(null);

  useDocumentTitle(explainer ? explainer.title : null);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://journalofficial.com';
  usePageMeta(explainer ? {
    title: `${explainer.title} — Journal`,
    description: explainer.promise,
    canonical: `${origin}/explained/${slug}`,
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: explainer.title,
        description: explainer.promise,
        author: { '@type': 'Person', name: 'Mriganka Bora' },
        datePublished: explainer.publishedAt,
        dateModified: explainer.updatedAt || explainer.publishedAt,
        publisher: { '@type': 'Organization', name: 'Journal' },
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${origin}/explained/${slug}` },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Explainers', item: `${origin}/` },
          ...(cat ? [{ '@type': 'ListItem', position: 2, name: cat.short, item: `${origin}/topic/${cat.id}` }] : []),
          { '@type': 'ListItem', position: cat ? 3 : 2, name: explainer.title, item: `${origin}/explained/${slug}` },
        ],
      },
    ],
  } : {});

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // Restore persisted level once, client-only, after SSR hydration is done.
  // Only applies when the URL has no ?level param so URL always wins.
  useEffect(() => {
    const urlLevel = new URLSearchParams(window.location.search).get('level');
    if (urlLevel) return;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && MODES.some((m) => m.id === stored)) setMode(stored);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]); // re-run when navigating between explainers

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

  const activeMode = MODES.find((m) => m.id === mode) ?? MODES[0];
  const bridges = getBridgesForExplainer(slug);

  // Key takeaways — from takeaway section types
  const takeawaySections = explainer.sections.filter((s) => s.type === 'takeaway');
  const takeawayContent = takeawaySections.map((s) =>
    typeof s.content === 'string' ? s.content : (s.content[mode] || s.content.simple || '')
  ).filter(Boolean);

  // Sources — from deeperDive section links
  const sourcesLinks = explainer.sections
    .filter((s) => s.type === 'deeperDive' && s.links?.length)
    .flatMap((s) => s.links);

  // Previous / Next in same category (from sorted allExplainers)
  const catExplainers = cat
    ? allExplainers.filter((e) => e.category === cat.id)
    : allExplainers;
  const idx = catExplainers.findIndex((e) => e.slug === slug);
  const prevExp = catExplainers[idx + 1] ?? null;
  const nextExp = catExplainers[idx - 1] ?? null;

  // Related explainers (same category, excluding current, max 3)
  const related = catExplainers.filter((e) => e.slug !== slug).slice(0, 3);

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

        <LevelSelector role="group" aria-label="Explanation level">
          <LevelLegend>Explanation level</LevelLegend>
          <LevelOptions>
            {MODES.map((m) => (
              <LevelBtn
                key={m.id}
                type="button"
                $active={mode === m.id}
                aria-pressed={mode === m.id}
                onClick={() => setMode(m.id)}
              >
                {m.label}
              </LevelBtn>
            ))}
          </LevelOptions>
          <LevelHint>{activeMode.hint}</LevelHint>
        </LevelSelector>

        <ModeBanner $mode={mode} aria-live="polite" aria-atomic="true">
          {mode === 'simple' && 'Viewing simple explanation'}
          {mode === 'dev' && 'Viewing technical explanation'}
          {mode === 'diagram' && 'Viewing diagram overview — key steps only'}
        </ModeBanner>

        <article ref={articleRef}>
          <SectionRenderer
            sections={explainer.sections}
            interactiveId={explainer.interactiveId}
            mode={mode}
          />
        </article>

        {/* ── Explainer ending (PRD §7.3) ── */}

        {/* Key takeaways */}
        {takeawayContent.length > 0 && (
          <section aria-labelledby="takeaway-label">
            <EndingRule />
            <EndingLabel id="takeaway-label">Key takeaway</EndingLabel>
            {takeawayContent.map((text, i) => (
              <TakeawayBox key={i}>{text}</TakeawayBox>
            ))}
          </section>
        )}

        {/* Sources and further reading */}
        {sourcesLinks.length > 0 && (
          <section aria-labelledby="sources-label">
            <EndingRule />
            <EndingLabel id="sources-label">Sources and further reading</EndingLabel>
            <SourcesRow>
              {sourcesLinks.map((link) => (
                <SourceLink key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label} ↗
                </SourceLink>
              ))}
            </SourcesRow>
          </section>
        )}

        {/* Feedback (PRD §7.3: Yes / Partly / Not really) */}
        <ExplainerFeedback slug={slug} />

        {/* Relevant current stories (Context Bridge — PRD §5.1) */}
        {bridges.length > 0 && (
          <section aria-labelledby="bridge-label">
            <EndingRule />
            <EndingLabel id="bridge-label">Relevant current stories</EndingLabel>
            {bridges.map((b) => <ContextBridge key={b.id} bridge={b} />)}
          </section>
        )}

        {/* Continue learning */}
        {related.length > 0 && (
          <section aria-labelledby="continue-label">
            <EndingRule />
            <EndingLabel id="continue-label">Continue learning</EndingLabel>
            <ContinueGrid>
              {related.map((e) => {
                const relCat = explainerCategory(e);
                return (
                  <ContinueCard key={e.slug} to={`/explained/${e.slug}`}>
                    {relCat && <ContinueCardCat>{relCat.short}</ContinueCardCat>}
                    <ContinueCardTitle>{e.title}</ContinueCardTitle>
                  </ContinueCard>
                );
              })}
            </ContinueGrid>
          </section>
        )}

        {/* Previous / Next in topic */}
        {(prevExp || nextExp) && (
          <section aria-label="Navigate explainers">
            <EndingRule />
            <PrevNextRow>
              {prevExp ? (
                <PrevNextLink to={`/explained/${prevExp.slug}`} $align="left">
                  <small>← Previous</small>
                  <strong>{prevExp.title}</strong>
                </PrevNextLink>
              ) : <span />}
              {nextExp ? (
                <PrevNextLink to={`/explained/${nextExp.slug}`} $align="right">
                  <small>Next →</small>
                  <strong>{nextExp.title}</strong>
                </PrevNextLink>
              ) : <span />}
            </PrevNextRow>
          </section>
        )}

        {/* Author block */}
        <EndingRule />
        <AuthorBlock>
          <AuthorMonogram aria-hidden="true">M</AuthorMonogram>
          <AuthorText>
            <h4>Mriganka Bora</h4>
            <p>Software engineer and technical writer. I write explainers that help developers understand technology more deeply — from attention mechanisms to CSS architecture.</p>
          </AuthorText>
        </AuthorBlock>

        {/* Newsletter / RSS */}
        <EndingRule />
        <NewsletterBox aria-label="Stay updated">
          <h4>Stay updated</h4>
          <p>New explainers and essays on technology and software engineering.</p>
          <RssLinks>
            <RssLink href="/rss.xml" type="application/rss+xml">RSS feed</RssLink>
            <RssLink href="/atom.xml" type="application/atom+xml">Atom feed</RssLink>
          </RssLinks>
        </NewsletterBox>

        <BackLink to="/">Back to all explainers</BackLink>
      </Layout>
    </>
  );
};

export default ExplainerPage;
