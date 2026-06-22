import { BookmarkBorderIcon, BookmarkIcon, ShareIcon, EditNoteIcon } from './ui/icons';
import React, { useEffect, useState, useMemo, useRef } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ImageWithFallback from './ImageWithFallback';
import { BIAS_MAP } from '../data/sourceBias';
import ArticleCard from './ArticleCard';
import { cleanArticleContent } from '../utils/cleanContent';
import { markRead, saveScrollPosition, markCompleted, selectReadingHistory } from '../store/readingHistorySlice';
import { matchExplainers } from '../utils/matchExplainers';
import { STOPWORDS } from '../utils/stopwords';
import { selectNoteForArticle } from '../store/notesSlice';
import { selectHighlightsForArticle } from '../store/highlightsSlice';
import { deriveArticleId } from '../utils/articleId';
import NotePanel from './news/NotePanel';
import HighlightTooltip from './news/HighlightTooltip';
import FollowButton from './follow/FollowButton';
import { publicationId, publicationName } from '../utils/publication';
import { FEATURES } from '../config/features';
import { useRobotsMeta } from '../hooks/useRobotsMeta';

// ─── Layout ──────────────────────────────────────────────────────────────────

const PageWrapper = styled.div`
  max-width: 720px;
  margin: 0 auto;
  padding: 3rem 1.5rem 6rem;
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
`;

const BreadcrumbBtn = styled.button`
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.accent};

  &:hover { text-decoration: underline; }
`;

// ─── Header ──────────────────────────────────────────────────────────────────

const ChipRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const SourceChip = styled.span`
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
`;

const BiasTag = styled.span`
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.2rem 0.55rem;
  border-radius: 4px;
  background: ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.textSecondary};
`;

const Title = styled.h1`
  font-family: var(--font-serif);
  font-size: clamp(2rem, 5vw, 3.25rem);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.text};
  margin: 0 0 1rem;
`;

const Deck = styled.p`
  font-family: var(--font-read);
  font-size: 1.15rem;
  font-style: italic;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.6;
  margin-bottom: 2rem;
`;

// ─── Meta row ────────────────────────────────────────────────────────────────

const MetaRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.textSecondary};
  padding: 1.1rem 0;
  border-top: 1px solid ${({ theme }) => theme.border};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  margin-bottom: 2.5rem;
  flex-wrap: wrap;
  gap: 0.75rem;
`;

const MetaInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
  flex-wrap: wrap;
`;

const MetaActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
`;

const ActionBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$active'].includes(p),
})`
  background: none;
  border: 1px solid ${({ theme, $active }) => $active ? theme.accent : theme.border};
  width: 30px;
  height: 30px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme, $active }) => $active ? theme.accent : theme.textSecondary};
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.accent};
  }
`;

// ─── Hero image ──────────────────────────────────────────────────────────────

const HeroImg = styled.div`
  margin: 0 -1.5rem 2.5rem;
  aspect-ratio: 16 / 9;
  overflow: hidden;
`;

// ─── Explainer chips ─────────────────────────────────────────────────────────

const ChipStrip = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 2rem;
  padding: 0.875rem 1rem;
  background: ${({ theme }) => theme.accent}0d;
  border-left: 3px solid ${({ theme }) => theme.accent};
  border-radius: 0 4px 4px 0;
`;

const ChipLabel = styled.span`
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
`;

const ExplainerChip = styled(Link)`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.06em;
  padding: 0.3rem 0.7rem;
  border-radius: 4px;
  border: 1px solid ${({ theme }) => theme.accent}50;
  color: ${({ theme }) => theme.accent};
  transition: all 0.15s;

  &:hover {
    background: ${({ theme }) => theme.accent};
    border-color: ${({ theme }) => theme.accent};
    color: #fff;
  }
`;

// ─── Summary ─────────────────────────────────────────────────────────────────

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
`;

const SummariseBtn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$loading'].includes(p),
})`
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  padding: 0.35rem 0.8rem;
  border-radius: 6px;
  border: 1px solid ${({ theme, $loading }) => $loading ? theme.border : theme.accent};
  background: transparent;
  color: ${({ theme, $loading }) => $loading ? theme.textSecondary : theme.accent};
  cursor: ${({ $loading }) => $loading ? 'wait' : 'pointer'};
  transition: all 0.15s;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.accent}18;
  }

  ${({ $loading }) => $loading && css`
    animation: ${pulse} 1.5s ease-in-out infinite;
  `}
`;

const ErrorNote = styled.span`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-left: 0.75rem;
`;

const SummaryBox = styled.div`
  background: ${({ theme }) => theme.accent}0d;
  border-left: 3px solid ${({ theme }) => theme.accent};
  padding: 1.25rem 1.5rem;
  border-radius: 0 6px 6px 0;
  margin-bottom: 2rem;
  font-family: var(--font-read);
  font-size: 0.95rem;
  line-height: 1.75;
  color: ${({ theme }) => theme.text};

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    gap: 0.6rem;
    margin-bottom: 0.6rem;

    &:last-child { margin-bottom: 0; }

    &::before {
      content: '•';
      color: ${({ theme }) => theme.accent};
      font-weight: 700;
      flex-shrink: 0;
      margin-top: 0.05em;
    }
  }
`;

// ─── Article body ─────────────────────────────────────────────────────────────

const shimmer = keyframes`
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
`;

const SkeletonLine = styled.div`
  height: 1em;
  background: linear-gradient(
    90deg,
    ${({ theme }) => theme.border} 25%,
    ${({ theme }) => theme.body} 50%,
    ${({ theme }) => theme.border} 75%
  );
  background-size: 200% 100%;
  animation: ${shimmer} 1.5s infinite linear;
  border-radius: 3px;
  margin-bottom: 1.5em;
  width: ${({ $w }) => $w || '100%'};
`;

const ArticleBody = styled.div`
  font-family: var(--font-read);
  font-size: 1.1rem;
  line-height: 1.85;
  color: ${({ theme }) => theme.text};

  p {
    margin-bottom: 1.75rem;
  }
`;

// ─── Footer ──────────────────────────────────────────────────────────────────

const FromRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.5rem;
  flex-wrap: wrap;
`;

const FromLabel = styled.p`
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textMuted};
  margin: 0;
`;

const ReadOriginalCTA = styled.a`
  display: block;
  width: 100%;
  margin: 2rem 0;
  padding: 1rem 1.5rem;
  background: ${({ theme }) => theme.ink};
  color: ${({ theme }) => theme.textInverse};
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.02em;
  text-align: center;
  border: 2px solid ${({ theme }) => theme.ink};
  transition: background var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out);

  &:hover, &:focus-visible {
    background: transparent;
    color: ${({ theme }) => theme.ink};
  }
`;

const ViewOriginalLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 2.5rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  padding-bottom: 2px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  transition: color 0.15s, border-color 0.15s;

  &:hover {
    color: ${({ theme }) => theme.accent};
    border-color: ${({ theme }) => theme.accent};
  }
`;

const HighlightsBlock = styled.div`
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid ${({ theme }) => theme.border};
`;

const HighlightQuote = styled.blockquote`
  margin: 0 0 1rem;
  padding: 0.75rem 1.1rem;
  border-left: 3px solid ${({ theme }) => theme.accent};
  background: ${({ theme }) => theme.accent}0d;
  border-radius: 0 6px 6px 0;
  font-family: var(--font-read);
  font-size: 0.95rem;
  font-style: italic;
  line-height: 1.6;
  color: ${({ theme }) => theme.text};
`;

const PerspectiveSection = styled.div`
  margin-top: 4rem;
  padding-top: 2.5rem;
  border-top: 1px solid ${({ theme }) => theme.border};
`;

const SectionLabel = styled.p`
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2rem;
`;

const PerspectiveGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2rem;

  @media (max-width: 540px) {
    grid-template-columns: 1fr;
  }
`;

const BackLink = styled.button`
  background: none;
  border: none;
  border-top: 1px solid ${({ theme }) => theme.border};
  padding: 2rem 0 0;
  margin-top: 3rem;
  width: 100%;
  text-align: left;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  color: ${({ theme }) => theme.textSecondary};
  transition: color 0.15s;

  &:hover { color: ${({ theme }) => theme.accent}; }
`;

// ─── Cache ────────────────────────────────────────────────────────────────────

const summaryCache = new Map();

// ─── Component ───────────────────────────────────────────────────────────────

const ArticleDetail = () => {
  useRobotsMeta('noindex, follow');
  const { state } = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const bookmarks = useSelector((s) => s.Bookmarks.bookmarks);

  const techNews = useSelector((s) => s.FetchTech.techNews || []);
  const customNews = useSelector((s) => s.CustomSearch.customNews || []);
  const categoryNews = useSelector((s) => s.CategoryNews.categoryNews || {});
  const searchNews = useSelector((s) => s.Search.searchResults || []);

  const allArticles = useMemo(() => {
    const flatCat = Object.values(categoryNews)
      .flat()
      .filter((a) => typeof a === 'object' && a !== null);
    const combined = [
      ...(Array.isArray(techNews) ? techNews : []),
      ...(Array.isArray(customNews) ? customNews : []),
      ...flatCat,
      ...(Array.isArray(searchNews) ? searchNews : []),
    ];
    return combined.filter((v, i, a) => a.findIndex((t) => t?.url === v?.url) === i);
  }, [techNews, customNews, categoryNews, searchNews]);

  const articleFromStore = useMemo(() => {
    if (state?.article) return state.article;
    const decodedId = decodeURIComponent(id);
    return allArticles.find((a) => a.title === decodedId || a.title === id);
  }, [state?.article, id, allArticles]);

  const [isSearching, setIsSearching] = useState(false);
  const [searchedArticle, setSearchedArticle] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!articleFromStore && id) {
      const decodedId = decodeURIComponent(id);
      setIsSearching(true);
      fetch(`/api/news?endpoint=everything&q="${encodeURIComponent(decodedId)}"&pageSize=1`)
        .then((r) => r.json())
        .then((data) => {
          if (data.status === 'ok' && data.articles.length > 0) {
            const match = data.articles.find((a) => a.title === decodedId) || data.articles[0];
            setSearchedArticle(match);
          }
          setIsSearching(false);
        })
        .catch(() => setIsSearching(false));
    }
  }, [articleFromStore, id]);

  const activeArticle = articleFromStore || searchedArticle;
  const activeArticleId = activeArticle ? (activeArticle._id ?? deriveArticleId(activeArticle)) : null;

  // Notes + highlights (Phase 4)
  const [notePanelOpen, setNotePanelOpen] = useState(false);
  const bodyRef = useRef(null);
  const existingNote = useSelector(activeArticleId ? selectNoteForArticle(activeArticleId) : () => null);
  const articleHighlights = useSelector(activeArticleId ? selectHighlightsForArticle(activeArticleId) : () => []);

  // Continue Reading (PRD §9.7) — refs hold per-article tracking state.
  const historyItems = useSelector(selectReadingHistory);
  const restoreRatioRef = useRef(null);   // position to restore on open
  const lastSavedRatioRef = useRef(0);    // throttle persistence churn
  const didRestoreRef = useRef(false);    // restore at most once per article

  // Full article content — fetched server-side on page open
  const [fullContent, setFullContent] = useState(null);
  const [contentStatus, setContentStatus] = useState('loading');

  useEffect(() => {
    if (!activeArticle?.url) return;
    setContentStatus('loading');
    setFullContent(null);
    fetch(`/api/article?url=${encodeURIComponent(activeArticle.url)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.paragraphs?.length >= 2) {
          setFullContent(data);
          setContentStatus('ready');
        } else {
          setContentStatus('failed');
        }
      })
      .catch(() => setContentStatus('failed'));
  }, [activeArticle?.url]);

  // Mark as read in history
  useEffect(() => {
    if (activeArticle?.title) dispatch(markRead(activeArticle));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeArticle?.url, activeArticle?.title, dispatch]);

  // Continue Reading (PRD §9.7): capture the saved scroll position once when the
  // article changes, before any live updates overwrite it. Completed articles
  // restart from the top.
  useEffect(() => {
    didRestoreRef.current = false;
    lastSavedRatioRef.current = 0;
    const entry = historyItems.find((it) => it._id === activeArticleId);
    restoreRatioRef.current = entry && !entry.completed ? (entry.scrollRatio ?? null) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeArticleId]);

  // Continue Reading (PRD §9.7): once the full body is laid out, restore the
  // prior position, then track progress. Save approximate scrollRatio past 10%;
  // mark complete (clearing position) at 90%+.
  useEffect(() => {
    if (contentStatus !== 'ready' || !activeArticleId) return;
    const el = bodyRef.current;
    if (!el || typeof window === 'undefined') return;

    const bodyRatio = () => {
      const bodyTop = el.getBoundingClientRect().top + window.scrollY;
      const bodyHeight = el.offsetHeight || 1;
      const viewportBottom = window.scrollY + window.innerHeight;
      return Math.min(1, Math.max(0, (viewportBottom - bodyTop) / bodyHeight));
    };

    // Restore previous reading position (instant — avoids a jarring animation).
    if (!didRestoreRef.current) {
      didRestoreRef.current = true;
      const target = restoreRatioRef.current;
      if (typeof target === 'number' && target > 0.05 && target < 0.9) {
        const bodyTop = el.getBoundingClientRect().top + window.scrollY;
        const bodyHeight = el.offsetHeight || 1;
        window.scrollTo(0, Math.max(0, bodyTop + target * bodyHeight - window.innerHeight));
        lastSavedRatioRef.current = target;
      }
    }

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const ratio = bodyRatio();
        if (ratio >= 0.9) {
          if (lastSavedRatioRef.current !== 1) {
            lastSavedRatioRef.current = 1;
            dispatch(markCompleted(activeArticleId));
          }
          return;
        }
        if (ratio >= 0.1 && Math.abs(ratio - lastSavedRatioRef.current) >= 0.02) {
          lastSavedRatioRef.current = ratio;
          dispatch(saveScrollPosition({ id: activeArticleId, scrollRatio: ratio }));
        }
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentStatus, activeArticleId, dispatch]);

  const relatedExplainers = useMemo(
    () => (activeArticle ? matchExplainers(activeArticle) : []),
    [activeArticle]
  );

  const [summaryStatus, setSummaryStatus] = useState('idle');
  const [summaryText, setSummaryText] = useState('');
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    if (activeArticle?.url && summaryCache.has(activeArticle.url)) {
      setSummaryStatus('success');
      setSummaryText(summaryCache.get(activeArticle.url));
      setShowSummary(true);
    } else {
      setSummaryStatus('idle');
      setSummaryText('');
      setShowSummary(false);
    }
  }, [activeArticle?.url]);

  const handleSummarise = async () => {
    if (summaryStatus === 'success') {
      setShowSummary(!showSummary);
      return;
    }
    setSummaryStatus('loading');
    try {
      const params = new URLSearchParams({
        url: activeArticle.url ?? '',
        title: activeArticle.title ?? '',
        description: activeArticle.description ?? '',
      });
      const res = await fetch(`/api/summarize?${params}`);
      const data = await res.json();
      if (data.error || !data.summary) { setSummaryStatus('error'); return; }
      summaryCache.set(activeArticle.url, data.summary);
      setSummaryText(data.summary);
      setSummaryStatus('success');
      setShowSummary(true);
    } catch {
      setSummaryStatus('error');
    }
  };

  // ─── Not-found / searching state ─────────────────────────────────────────

  if (!activeArticle) {
    return (
      <PageWrapper>
        <Breadcrumb>
          <BreadcrumbBtn onClick={() => navigate(-1)}>← News</BreadcrumbBtn>
        </Breadcrumb>
        <Title style={{ fontFamily: 'inherit', fontWeight: 900 }}>
          {isSearching ? 'Searching…' : 'Story not found'}
        </Title>
        <Deck>
          {isSearching
            ? 'Locating the article in our archives…'
            : "We couldn't locate the article you're looking for."}
        </Deck>
      </PageWrapper>
    );
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  const isBookmarked = bookmarks.some((b) => b.title === activeArticle.title);
  const sourceId =
    activeArticle.source?.id ||
    activeArticle.source?.name?.toLowerCase()?.replace(/\s+/g, '-');
  const biasData = BIAS_MAP[sourceId];

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric',
    });
  };

  const getKeywords = (title) =>
    (title || '')
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOPWORDS.has(w))
      .slice(0, 5);

  const currentKeywords = getKeywords(activeArticle.title);
  const currentBias = biasData?.label;

  const perspectives = allArticles
    .filter((a) => a.url !== activeArticle.url)
    .filter((a, i, arr) => arr.findIndex((t) => t.url === a.url) === i)
    .filter((a) => {
      const sid = a.source?.id || a.source?.name?.toLowerCase()?.replace(/\s+/g, '-');
      const bias = BIAS_MAP[sid]?.label;
      if (!bias || bias === currentBias) return false;
      const kws = new Set(getKeywords(a.title));
      return currentKeywords.filter((k) => kws.has(k)).length >= 2;
    })
    .slice(0, 4);

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <PageWrapper>
      <article>
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbBtn onClick={() => navigate(-1)}>← News</BreadcrumbBtn>
        {activeArticle.source?.name && (
          <>
            <span>/</span>
            <span>{activeArticle.source.name}</span>
          </>
        )}
      </Breadcrumb>

      {/* FROM [PUBLICATION] (PRD §6.2) + Follow publication (PRD §9.5) */}
      <FromRow>
        <FromLabel>From {activeArticle.source?.name || 'source'}</FromLabel>
        {activeArticle.source?.name && (
          <FollowButton
            kind="publication"
            id={publicationId(activeArticle.source)}
            label={publicationName(activeArticle.source)}
            size="sm"
          />
        )}
      </FromRow>

      {/* Source + bias chips */}
      <ChipRow>
        <SourceChip>{activeArticle.source?.name || 'News'}</SourceChip>
        {biasData && <BiasTag>{biasData.label}</BiasTag>}
      </ChipRow>

      {/* Title & deck */}
      <Title>{activeArticle.title}</Title>
      {activeArticle.description && <Deck>{activeArticle.description}</Deck>}

      {/* Meta row */}
      <MetaRow>
        <MetaInfo>
          {(fullContent?.byline || activeArticle.author) && (
            <span>By {fullContent?.byline || activeArticle.author}</span>
          )}
          {activeArticle.publishedAt && <span>{formatDate(activeArticle.publishedAt)}</span>}
          <span>{fullContent ? `${fullContent.readTime} min read` : '…'}</span>
        </MetaInfo>
        <MetaActions>
          <ActionBtn
            onClick={() =>
              navigator.share?.({ title: activeArticle.title, url: activeArticle.url })
            }
            aria-label="Share"
          >
            <ShareIcon sx={{ fontSize: 15 }} />
          </ActionBtn>
          <ActionBtn
            onClick={() => dispatch({ type: 'TOGGLE_BOOKMARK', payload: activeArticle })}
            $active={isBookmarked}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Save story'}
            aria-pressed={isBookmarked}
          >
            {isBookmarked
              ? <BookmarkIcon sx={{ fontSize: 15 }} />
              : <BookmarkBorderIcon sx={{ fontSize: 15 }} />}
          </ActionBtn>
          {FEATURES.articleNotes && (
            <ActionBtn
              onClick={() => setNotePanelOpen(true)}
              $active={Boolean(existingNote)}
              aria-label={existingNote ? 'Edit note' : 'Add note'}
              title={existingNote ? 'Edit note' : 'Add note'}
            >
              <EditNoteIcon sx={{ fontSize: 17 }} />
            </ActionBtn>
          )}
        </MetaActions>
      </MetaRow>

      {/* Hero image */}
      {activeArticle.urlToImage && (
        <HeroImg>
          <ImageWithFallback
            src={activeArticle.urlToImage}
            alt=""
            priority
            width={1200}
            height={675}
          />
        </HeroImg>
      )}

      {/* Explainer cross-links */}
      {relatedExplainers.length > 0 && (
        <ChipStrip>
          <ChipLabel>Read first</ChipLabel>
          {relatedExplainers.map((ex) => (
            <ExplainerChip key={ex.slug} to={ex.route}>{ex.title} →</ExplainerChip>
          ))}
        </ChipStrip>
      )}

      {/* Quick summary button */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
        <SummariseBtn
          onClick={handleSummarise}
          disabled={summaryStatus === 'loading'}
          $loading={summaryStatus === 'loading'}
        >
          ✦{' '}
          {summaryStatus === 'loading'
            ? 'Summarising…'
            : summaryStatus === 'success'
            ? showSummary ? 'Hide summary' : 'Quick summary'
            : 'Quick summary'}
        </SummariseBtn>
        {summaryStatus === 'error' && <ErrorNote>Unavailable</ErrorNote>}
      </div>

      {showSummary && summaryStatus === 'success' && (
        <SummaryBox>
          <ul>
            {summaryText
              .split('\n')
              .filter((l) => l.trim())
              .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
              .map((line, i) => <li key={i}>{line}</li>)}
          </ul>
        </SummaryBox>
      )}

      {/* Prominent primary CTA — PRD §6.2 */}
      <ReadOriginalCTA
        href={activeArticle.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        Read the complete article at {activeArticle.source?.name || 'source'} ↗
      </ReadOriginalCTA>

      {/* Article body */}
      {contentStatus === 'loading' && (
        <>
          <SkeletonLine />
          <SkeletonLine $w="91%" />
          <SkeletonLine $w="96%" />
          <SkeletonLine $w="84%" />
          <SkeletonLine $w="100%" />
          <SkeletonLine $w="77%" style={{ marginBottom: '3em' }} />
          <SkeletonLine />
          <SkeletonLine $w="89%" />
          <SkeletonLine $w="93%" />
          <SkeletonLine $w="61%" />
        </>
      )}

      <div ref={bodyRef}>
        {contentStatus === 'ready' && (
          <ArticleBody>
            {fullContent.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </ArticleBody>
        )}

        {contentStatus === 'failed' && (
          <ArticleBody>
            <p>{cleanArticleContent(activeArticle.content) || activeArticle.description}</p>
          </ArticleBody>
        )}
      </div>

      {/* Saved highlights for this article */}
      {FEATURES.highlights && articleHighlights.length > 0 && (
        <HighlightsBlock>
          <SectionLabel>Your highlights</SectionLabel>
          {articleHighlights.map((h) => (
            <HighlightQuote key={h.id}>{h.text}</HighlightQuote>
          ))}
        </HighlightsBlock>
      )}

      <ViewOriginalLink
        href={activeArticle.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        View original at {activeArticle.source?.name || 'source'} ↗
      </ViewOriginalLink>

      {/* More perspectives */}
      {perspectives.length >= 2 && (
        <PerspectiveSection>
          <SectionLabel>More perspectives on this story</SectionLabel>
          <PerspectiveGrid>
            {perspectives.map((p, i) => (
              <ArticleCard key={p.url + i} article={p} variant="compact" />
            ))}
          </PerspectiveGrid>
        </PerspectiveSection>
      )}

      <BackLink onClick={() => navigate(-1)}>← Back to stories</BackLink>

      {FEATURES.highlights && (
        <HighlightTooltip containerRef={bodyRef} article={activeArticle} />
      )}
      {FEATURES.articleNotes && (
        <NotePanel
          article={activeArticle}
          open={notePanelOpen}
          onClose={() => setNotePanelOpen(false)}
        />
      )}
      </article>
    </PageWrapper>
  );
};

export default ArticleDetail;
