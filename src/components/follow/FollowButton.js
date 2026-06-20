import React from 'react';
import styled from 'styled-components';
import { useSelector, useDispatch } from 'react-redux';
import {
  toggleFollowTopic,
  toggleFollowPublication,
  toggleFollowStory,
  selectFollowedTopics,
  selectFollowedPublications,
  selectFollowedStories,
} from '../../store/followSlice';
import { showToast } from '../../store/toastSlice';

// Reusable Follow control (PRD §9.5). `kind` selects which follow list it
// toggles; `id` is the topic id, publication id, or story id; `label` is the
// human name used in the toast and aria-label. Always renders a real <button>
// with aria-pressed reflecting the follow state — never colour alone.

const ACTIONS = {
  topic: toggleFollowTopic,
  publication: toggleFollowPublication,
  story: toggleFollowStory,
};

const SELECTORS = {
  topic: selectFollowedTopics,
  publication: selectFollowedPublications,
  story: selectFollowedStories,
};

const NOUN = {
  topic: 'topic',
  publication: 'publication',
  story: 'story',
};

const Btn = styled.button.withConfig({
  shouldForwardProp: (p) => !['$following', '$size'].includes(p),
})`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-mono);
  font-size: ${({ $size }) => ($size === 'sm' ? 'var(--text-xs)' : 'var(--text-sm)')};
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1;
  padding: ${({ $size }) => ($size === 'sm' ? '0.3rem 0.65rem' : '0.5rem 0.95rem')};
  border-radius: 999px;
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-out),
              color var(--dur-fast) var(--ease-out),
              border-color var(--dur-fast) var(--ease-out);

  border: 1px solid ${({ theme, $following }) => ($following ? theme.borderStrong : theme.ink)};
  background: ${({ theme, $following }) => ($following ? 'transparent' : theme.ink)};
  color: ${({ theme, $following }) => ($following ? theme.textMuted : theme.textInverse)};

  &:hover,
  &:focus-visible {
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme, $following }) => ($following ? theme.accent : theme.textInverse)};
    background: ${({ theme, $following }) => ($following ? `${theme.accent}14` : theme.accentHover)};
  }
`;

const Glyph = styled.span`
  font-weight: 700;
`;

const FollowButton = ({ kind = 'topic', id, label, size = 'md', className }) => {
  const dispatch = useDispatch();
  const followed = useSelector(SELECTORS[kind] ?? SELECTORS.topic);
  if (!id) return null;

  const isFollowing = followed.includes(id);
  const name = label || id;

  const onClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const action = ACTIONS[kind] ?? ACTIONS.topic;
    dispatch(action(id));
    dispatch(
      showToast({
        message: isFollowing
          ? `Unfollowed ${name}`
          : `Following ${name} — updates appear in “Since your last visit”`,
      })
    );
  };

  return (
    <Btn
      type="button"
      className={className}
      $following={isFollowing}
      $size={size}
      aria-pressed={isFollowing}
      aria-label={
        isFollowing
          ? `Unfollow ${NOUN[kind] ?? 'item'} ${name}`
          : `Follow ${NOUN[kind] ?? 'item'} ${name}`
      }
      onClick={onClick}
    >
      <Glyph aria-hidden="true">{isFollowing ? '✓' : '+'}</Glyph>
      {isFollowing ? 'Following' : 'Follow'}
    </Btn>
  );
};

export default FollowButton;
