import React from 'react';
import SourceInfoPopover from './news/SourceInfoPopover';

// Thin wrapper kept for backwards compatibility — every call site already
// passes `sourceId`. Provenance interactivity (clickable profile popover) is
// handled by SourceInfoPopover and gated behind the sourceProvenance flag.
const BiasLabel = ({ sourceId, sourceName }) => (
  <SourceInfoPopover sourceId={sourceId} sourceName={sourceName} />
);

export default BiasLabel;
