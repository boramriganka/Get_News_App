import React, { useState } from 'react';
import styled from 'styled-components';

// PRD §4.4 — publication icons with initials fallback.
// Tries /icons/sources/<slug>.webp; on 404 or error shows a 16×16 circle
// with the publication initials in a consistent hash-mapped muted color.
// Do NOT fetch favicons from third-party domains per PRD.

const PALETTE = [
  '#6c665a', '#8b7355', '#7a6b5d', '#5a6b7a',
  '#6b7a6b', '#7a6b7a', '#8a7060', '#607080',
];

function strHash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function getInitials(name) {
  if (!name) return '?';
  const words = name.replace(/[^a-zA-Z\s]/g, '').trim().split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

const InitialsCircle = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: ${({ $bg }) => $bg};
  font-family: var(--font-mono);
  font-weight: 700;
  color: #f3efe7;
  letter-spacing: 0;
  flex-shrink: 0;
`;

const SourceIcon = ({ name, id, size = 16 }) => {
  const [imgError, setImgError] = useState(false);
  const slug = id || (name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const bg = PALETTE[strHash(name || slug || '') % PALETTE.length];
  const initials = getInitials(name || '');
  const fontSize = Math.max(6, Math.round(size * 0.45));

  if (!imgError && slug) {
    return (
      <img
        src={`/icons/sources/${slug}.webp`}
        alt={name || slug}
        width={size}
        height={size}
        style={{ borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <InitialsCircle
      $bg={bg}
      style={{ width: size, height: size, fontSize }}
      title={name || slug}
      aria-label={name || slug}
      role="img"
    >
      {initials}
    </InitialsCircle>
  );
};

export default SourceIcon;
