import React, { useState } from 'react';
import styled from 'styled-components';
import Popover from '@mui/material/Popover';
import { BIAS_MAP } from '../../data/sourceBias';
import { FEATURES } from '../../config/features';

const Pill = styled.button.withConfig({
  shouldForwardProp: (p) => !['$color', '$clickable'].includes(p),
})`
  background: ${({ $color }) => $color}26;
  color: ${({ $color }) => $color};
  border: 1px solid ${({ $color }) => $color}4D;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 500;
  white-space: nowrap;
  font-family: inherit;
  cursor: ${({ $clickable }) => ($clickable ? 'pointer' : 'default')};
  transition: filter 0.15s;

  &:hover {
    filter: ${({ $clickable }) => ($clickable ? 'brightness(0.92)' : 'none')};
  }
`;

const PopBody = styled.div`
  padding: 1rem 1.1rem;
  max-width: 280px;
`;

const PopHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.6rem;
`;

const PopDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  flex-shrink: 0;
`;

const PopLabel = styled.span`
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.text};
`;

const PopNote = styled.p`
  font-family: var(--font-read);
  font-size: 0.85rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0 0 0.75rem;
`;

const PopDisclaimer = styled.p`
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.04em;
  line-height: 1.5;
  color: ${({ theme }) => theme.textSecondary};
  opacity: 0.7;
  margin: 0;
  padding-top: 0.6rem;
  border-top: 1px solid ${({ theme }) => theme.border};
`;

// Clickable bias pill. When source provenance is enabled and the source has a
// neutral profile note, clicking opens a small popover describing what the
// organisation is. Falls back to a plain, non-interactive pill otherwise.
const SourceInfoPopover = ({ sourceId, sourceName }) => {
  const [anchor, setAnchor] = useState(null);
  const bias = BIAS_MAP[sourceId];

  if (!bias) return null;

  const interactive = FEATURES.sourceProvenance && Boolean(bias.note);

  const open = (e) => {
    e.stopPropagation();
    if (interactive) setAnchor(e.currentTarget);
  };
  const close = (e) => {
    e?.stopPropagation?.();
    setAnchor(null);
  };

  return (
    <>
      <Pill
        as={interactive ? 'button' : 'span'}
        $color={bias.color}
        $clickable={interactive}
        onClick={open}
        aria-haspopup={interactive ? 'dialog' : undefined}
        aria-label={interactive ? `About ${sourceName || 'this source'}` : undefined}
      >
        {bias.label}
      </Pill>
      {interactive && (
        <Popover
          open={Boolean(anchor)}
          anchorEl={anchor}
          onClose={close}
          onClick={(e) => e.stopPropagation()}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          PaperProps={{ sx: { borderRadius: '10px', boxShadow: '0 10px 40px rgba(0,0,0,0.18)' } }}
        >
          <PopBody>
            <PopHeader>
              <PopDot $color={bias.color} />
              <PopLabel>{sourceName || sourceId} · {bias.label}</PopLabel>
            </PopHeader>
            <PopNote>{bias.note}</PopNote>
            <PopDisclaimer>
              Positioning is an approximation for diverse-perspective context, not a
              judgment of accuracy or quality.
            </PopDisclaimer>
          </PopBody>
        </Popover>
      )}
    </>
  );
};

export default SourceInfoPopover;
