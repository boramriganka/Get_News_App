import { Menu, MenuItem, IconButton, Tooltip } from './ui/primitives';
import { BookmarkBorderIcon, BookmarkIcon, WatchLaterOutlinedIcon, WatchLaterIcon, MoreVertIcon } from './ui/icons';
import React, { useState } from 'react';
import styled from 'styled-components';
import SourceIcon from './SourceIcon';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ImageWithFallback from './ImageWithFallback';
import { estimateFeedReadTime } from '../utils/readingTime';
import { addToQueue, removeFromQueue } from '../store/readQueueSlice';
import { muteSource } from '../store/muteFiltersSlice';
import { toggleFollowPublication, selectFollowedPublications } from '../store/followSlice';
import { publicationId, publicationName } from '../utils/publication';
import { showToast } from '../store/toastSlice';
import KeywordMuteDialog from './news/KeywordMuteDialog';
import { matchSignalTopics } from '../utils/matchSignalTopics';
import { FEATURES } from '../config/features';

const Card = styled.div.withConfig({
  shouldForwardProp: (prop) => !['variant'].includes(prop),
})`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  height: 100%;
  cursor: pointer;
  background: transparent;

  &:hover .card-image {
    transform: scale(1.03);
  }

  ${({ variant }) => variant === 'hero' && `
    grid-column: span 12;
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 3rem;
    align-items: flex-start;
    border-bottom: 2px solid ${({ theme }) => theme.text};
    padding-bottom: 3.5rem;
    margin-bottom: 1.5rem;

    @media (max-width: 968px) {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
  `}

  ${({ variant }) => variant === 'featured' && `
    grid-column: span 6;
    @media (max-width: 768px) {
      grid-column: span 12;
    }
  `}

  ${({ variant }) => variant === 'compact' && `
    grid-column: span 3;
    @media (max-width: 1024px) {
      grid-column: span 4;
    }
    @media (max-width: 768px) {
      grid-column: span 12;
    }
  `}
`;

const ImageContainer = styled.div.withConfig({
  shouldForwardProp: (prop) => !['variant'].includes(prop),
})`
  overflow: hidden;
  position: relative;
  border-radius: 2px;
  aspect-ratio: 16 / 10;
  background: ${({ theme }) => theme.border}22;

  .card-image {
     transition: transform 0.8s cubic-bezier(0.165, 0.84, 0.44, 1);
  }

  ${({ variant }) => variant === 'hero' && `
    grid-column: span 8;
    aspect-ratio: 3 / 2;
    @media (max-width: 1280px) {
        aspect-ratio: 16 / 9;
    }
  `}
`;

const Content = styled.div.withConfig({
  shouldForwardProp: (prop) => !['variant'].includes(prop),
})`
  display: flex;
  flex-direction: column;
  gap: 1rem;

  ${({ variant }) => variant === 'hero' && `
    grid-column: span 4;
    padding-top: 0.5rem;
  `}
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${({ theme }) => theme.accent};

  span.dot {
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: ${({ theme }) => theme.textSecondary};
    opacity: 0.4;
  }
`;

const Headline = styled.h2.withConfig({
  shouldForwardProp: (prop) => !['variant'].includes(prop),
})`
  font-size: ${({ variant }) =>
    variant === 'hero' ? 'clamp(2.5rem, 4vw, 3.5rem)' :
    variant === 'featured' ? '1.75rem' : '1.35rem'};
  color: ${({ theme }) => theme.text};
  margin: 0;
  line-height: 1.1;
  font-weight: 900;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;

  @media (max-width: 768px) {
    font-size: ${({ variant }) => variant === 'hero' ? '2.25rem' : '1.25rem'};
  }
`;

const RadarRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
`;

const RadarChip = styled.span`
  font-family: var(--font-mono);
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 0.15rem 0.5rem;
  border-radius: 4px;
  background: ${({ theme }) => theme.accent}14;
  color: ${({ theme }) => theme.accent};
  border: 1px solid ${({ theme }) => theme.accent}33;
`;

const RadarTag = styled.span`
  font-family: var(--font-mono);
  font-size: 0.6rem;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: ${({ theme }) => theme.textSecondary};
`;

const ClusterBadge = styled.span`
  display: inline-flex;
  align-items: center;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: none;
  padding: 0.1rem 0.45rem;
  border-radius: 10px;
  background: ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.textSecondary};
`;

const Summary = styled.p.withConfig({
  shouldForwardProp: (prop) => !['variant'].includes(prop),
})`
  font-size: ${({ variant }) => variant === 'hero' ? '1.15rem' : '0.95rem'};
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: ${({ variant }) => variant === 'hero' ? '4' : '3'};
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const Footer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  padding-top: 1rem;
`;

const AuthorInfo = styled.div`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textSecondary};
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-right: 1rem;

  span {
    font-weight: 700;
    color: ${({ theme }) => theme.text};
  }
`;

const ReadingTime = styled.span`
  font-size: 12px;
  color: #888;
  margin-right: auto;
`;

const BookmarkBtn = styled.button`
  background: none;
  border: none;
  padding: 8px;
  margin: -8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme, $isBookmarked }) => $isBookmarked ? theme.accent : theme.textSecondary};
  opacity: ${({ $isBookmarked }) => $isBookmarked ? 1 : 0.6};
  transition: all 0.2s;

  &:hover {
    opacity: 1;
    color: ${({ theme }) => theme.accent};
  }
`;

const ArticleCard = ({ article, variant = 'compact' }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const bookmarks = useSelector(state => state.Bookmarks.bookmarks);
  const queueItems = useSelector(state => state.ReadQueue.items);
  const followedPubs = useSelector(selectFollowedPublications);

  const [menuAnchor, setMenuAnchor] = useState(null);
  const [keywordDialogOpen, setKeywordDialogOpen] = useState(false);

  if (!article) return null;

  const isBookmarked = bookmarks.some(b => b.title === article.title);
  const isInQueue = queueItems.some(item => item.url === article.url);
  const pubId = publicationId(article.source);
  const isFollowingPub = pubId ? followedPubs.includes(pubId) : false;

  const readingTime = estimateFeedReadTime(article);
  const radarTopics = FEATURES.radarBridge ? matchSignalTopics(article, 2) : [];
  const cluster = FEATURES.storyClustering ? article._cluster : null;

  const relativeDate = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const h = Math.floor(diff / 3600000);
    if (h < 1) return 'Just now';
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    if (d < 7) return `${d}d ago`;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleCardClick = (e) => {
    if (e.target.closest('.no-nav')) return;
    navigate(`/news/article/${encodeURIComponent(article.title)}`, { state: { article } });
  };

  const toggleBookmark = (e) => {
    e.stopPropagation();
    dispatch({ type: 'TOGGLE_BOOKMARK', payload: article });
  };

  const toggleQueue = (e) => {
    e.stopPropagation();
    if (isInQueue) {
      dispatch(removeFromQueue(article.url));
    } else {
      dispatch(addToQueue(article));
    }
  };

  const handleMenuOpen = (e) => {
    e.stopPropagation();
    setMenuAnchor(e.currentTarget);
  };

  const handleMenuClose = (e) => {
    e?.stopPropagation();
    setMenuAnchor(null);
  };

  const handleMuteSource = (e) => {
    e.stopPropagation();
    handleMenuClose();
    const sourceName = article.source?.name;
    if (!sourceName) return;
    const action = muteSource(sourceName);
    dispatch(action);
    // The ID added by the reducer is not known here; undo via settings page
    dispatch(showToast({
      message: `${sourceName} muted · manage in Settings`,
    }));
  };

  const handleKeywordDialogOpen = (e) => {
    e.stopPropagation();
    handleMenuClose();
    setKeywordDialogOpen(true);
  };

  const handleFollowSource = (e) => {
    e.stopPropagation();
    handleMenuClose();
    if (!pubId) return;
    dispatch(toggleFollowPublication(pubId));
    const name = publicationName(article.source) || 'this source';
    dispatch(showToast({
      message: isFollowingPub
        ? `Unfollowed ${name}`
        : `Following ${name} — updates appear in “Since your last visit”`,
    }));
  };

  return (
    <>
      <Card variant={variant} onClick={handleCardClick}>
        <ImageContainer variant={variant}>
          <ImageWithFallback
            src={article.urlToImage}
            alt=""
            className="card-image"
            priority={variant === 'hero'}
            width={variant === 'hero' ? 800 : 400}
            height={variant === 'hero' ? 533 : 250}
          />
        </ImageContainer>
        <Content variant={variant}>
          <Meta>
            <SourceIcon
              name={article.source?.name}
              id={article.source?.id}
              size={14}
            />
            <span>{article.source?.name || 'News'}</span>
            <span className="dot" />
            <span>{readingTime} min read</span>
            {article.publishedAt && (
              <>
                <span className="dot" />
                <span>{relativeDate(article.publishedAt)}</span>
              </>
            )}
            {cluster && cluster.count > 1 && (
              <ClusterBadge title={`Also covered by ${cluster.sources.slice(0, 5).join(', ')}`}>
                +{cluster.count - 1} more {cluster.count - 1 === 1 ? 'source' : 'sources'}
              </ClusterBadge>
            )}
          </Meta>
          <Headline variant={variant}>{article.title}</Headline>
          {radarTopics.length > 0 && (
            <RadarRow>
              <RadarChip>In Radar</RadarChip>
              {radarTopics.map((t) => (
                <RadarTag key={t.id}>{t.label}</RadarTag>
              ))}
            </RadarRow>
          )}
          {(variant === 'hero' || variant === 'featured') && (
            <Summary variant={variant}>{article.description}</Summary>
          )}
          <Footer>
            <AuthorInfo>
              By <span>{article.author || 'Editorial Staff'}</span>
            </AuthorInfo>
            <ReadingTime>{readingTime} min read</ReadingTime>
            <div className="no-nav" style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              <Tooltip title={isInQueue ? "Remove from queue" : "Read later"}>
                <BookmarkBtn
                  onClick={toggleQueue}
                  $isBookmarked={isInQueue}
                  aria-label={isInQueue ? "Remove from queue" : "Read later"}
                  aria-pressed={isInQueue}
                >
                  {isInQueue ? (
                    <WatchLaterIcon sx={{ fontSize: 22 }} />
                  ) : (
                    <WatchLaterOutlinedIcon sx={{ fontSize: 22 }} />
                  )}
                </BookmarkBtn>
              </Tooltip>
              <Tooltip title={isBookmarked ? "Remove bookmark" : "Save article"}>
                <BookmarkBtn
                  onClick={toggleBookmark}
                  $isBookmarked={isBookmarked}
                  aria-label={isBookmarked ? "Remove bookmark" : "Save article"}
                  aria-pressed={isBookmarked}
                >
                  {isBookmarked ? (
                    <BookmarkIcon sx={{ fontSize: 22 }} />
                  ) : (
                    <BookmarkBorderIcon sx={{ fontSize: 22 }} />
                  )}
                </BookmarkBtn>
              </Tooltip>
              <Tooltip title="Article options">
                <IconButton
                  size="small"
                  onClick={handleMenuOpen}
                  aria-label={`Article options for: ${article.title}`}
                  aria-haspopup="menu"
                  aria-expanded={Boolean(menuAnchor)}
                  sx={{ color: 'inherit', opacity: 0.5, '&:hover': { opacity: 1 } }}
                >
                  <MoreVertIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>
            </div>
          </Footer>
        </Content>
      </Card>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        onClick={(e) => e.stopPropagation()}
        MenuListProps={{ role: 'menu', 'aria-label': 'Article actions' }}
        PaperProps={{ sx: { minWidth: 200, borderRadius: '8px' } }}
      >
        <MenuItem role="menuitem" onClick={handleFollowSource} disabled={!pubId}>
          {isFollowingPub ? 'Unfollow this source' : 'Follow this source'}
        </MenuItem>
        <MenuItem role="menuitem" onClick={handleMuteSource} disabled={!article.source?.name}>
          Mute this source
        </MenuItem>
        <MenuItem role="menuitem" onClick={handleKeywordDialogOpen}>
          Block a keyword…
        </MenuItem>
      </Menu>

      <KeywordMuteDialog
        open={keywordDialogOpen}
        onClose={() => setKeywordDialogOpen(false)}
      />
    </>
  );
};

export default ArticleCard;
