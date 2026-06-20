// Lightweight inline-SVG icons replacing @mui/icons-material.
//
// Removing MUI also removes its Emotion runtime — a prerequisite for clean
// styled-components SSR (the app must not ship two CSS-in-JS runtimes). Each
// icon keeps the small slice of the MUI icon API the app actually used:
// `sx={{ fontSize }}` for sizing, plus className/style/aria-* pass-through.
import React from 'react';

const Svg = ({ sx, size, children, ...rest }) => {
  const fontSize = (sx && sx.fontSize) || size || 24;
  return (
    <svg
      width={fontSize}
      height={fontSize}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden={rest['aria-label'] ? undefined : true}
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
};

export const SearchIcon = (p) => (
  <Svg {...p}><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z" /></Svg>
);

export const BookmarkIcon = (p) => (
  <Svg {...p}><path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z" /></Svg>
);

export const BookmarkBorderIcon = (p) => (
  <Svg {...p}><path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2zm0 15-5-2.18L7 18V5h10z" /></Svg>
);

export const CloseIcon = (p) => (
  <Svg {...p}><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" /></Svg>
);

export const MenuIcon = (p) => (
  <Svg {...p}><path d="M3 18h18v-2H3zm0-5h18v-2H3zm0-7v2h18V6z" /></Svg>
);

export const MoreVertIcon = (p) => (
  <Svg {...p}><path d="M12 8a2 2 0 1 0-2-2 2 2 0 0 0 2 2zm0 2a2 2 0 1 0 2 2 2 2 0 0 0-2-2zm0 6a2 2 0 1 0 2 2 2 2 0 0 0-2-2z" /></Svg>
);

export const AccessTimeIcon = (p) => (
  <Svg {...p}><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" /></Svg>
);

export const WatchLaterIcon = (p) => (
  <Svg {...p}><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm4.2 14.2L11 13V7h1.5v5.25l4.5 2.67z" /></Svg>
);

export const WatchLaterOutlinedIcon = (p) => (
  <Svg {...p}><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" /></Svg>
);

export const DeleteOutlineIcon = (p) => (
  <Svg {...p}><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zm2.46-7.12 1.41-1.41L12 12.59l2.12-2.12 1.41 1.41L13.41 14l2.12 2.12-1.41 1.41L12 15.41l-2.12 2.12-1.41-1.41L10.59 14zM15.5 4l-1-1h-5l-1 1H5v2h14V4z" /></Svg>
);

export const EditNoteIcon = (p) => (
  <Svg {...p}><path d="M3 10h11v2H3zm0-4h11v2H3zm0 8h7v2H3zm17.59-1.41L22 14l-6 6h-2v-2zM21.04 9.13l1.83 1.83-1.13 1.13-1.83-1.83z" /></Svg>
);

export const FileDownloadIcon = (p) => (
  <Svg {...p}><path d="M19 9h-4V3H9v6H5l7 7zM5 18v2h14v-2z" /></Svg>
);

export const UploadFileIcon = (p) => (
  <Svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm1 11v4h-2v-4h-3l4-4 4 4zM13 9V3.5L18.5 9z" /></Svg>
);

export const FilterListIcon = (p) => (
  <Svg {...p}><path d="M10 18h4v-2h-4zM3 6v2h18V6zm3 7h12v-2H6z" /></Svg>
);

export const FormatQuoteIcon = (p) => (
  <Svg {...p}><path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z" /></Svg>
);

export const InfoIcon = (p) => (
  <Svg {...p}><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 15h-2v-6h2zm0-8h-2V7h2z" /></Svg>
);

export const RemoveCircleOutlineIcon = (p) => (
  <Svg {...p}><path d="M7 11v2h10v-2zm5-9a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" /></Svg>
);

export const ShareIcon = (p) => (
  <Svg {...p}><path d="M18 16a3 3 0 0 0-2.4 1.2l-7-4.07a3 3 0 0 0 0-2.26l7-4.07a3 3 0 1 0-.86-2.13l-7.1 4.13a3 3 0 1 0 0 4.46l7.1 4.13A3 3 0 1 0 18 16z" /></Svg>
);

export const SortIcon = (p) => (
  <Svg {...p}><path d="M3 18h6v-2H3zM3 6v2h18V6zm0 7h12v-2H3z" /></Svg>
);

// Theme toggle — Brightness4 (dark) / Brightness7 (light)
export const Brightness4Icon = (p) => (
  <Svg {...p}><path d="M20 8.69V4h-4.69L12 .69 8.69 4H4v4.69L.69 12 4 15.31V20h4.69L12 23.31 15.31 20H20v-4.69L23.31 12zM12 18a6 6 0 1 1 0-12 6 6 0 0 1 0 12zm0-10a4 4 0 1 0 0 8z" /></Svg>
);

export const Brightness7Icon = (p) => (
  <Svg {...p}><path d="M12 7a5 5 0 1 0 5 5 5 5 0 0 0-5-5zM2 13h2a1 1 0 0 0 0-2H2a1 1 0 0 0 0 2zm18 0h2a1 1 0 0 0 0-2h-2a1 1 0 0 0 0 2zM11 2v2a1 1 0 0 0 2 0V2a1 1 0 0 0-2 0zm0 18v2a1 1 0 0 0 2 0v-2a1 1 0 0 0-2 0zM5.99 4.58a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41zm12.37 12.37a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 0 0 1.41-1.41zM20 5.99a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41zM7.05 18.36a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 0 0 1.41 1.41z" /></Svg>
);
