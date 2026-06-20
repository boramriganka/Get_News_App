// Primitive + semantic colour tokens for Journal.
// Existing primitive names are kept verbatim for backwards-compat with
// components that haven't been migrated to semantic names yet.
export const lightTheme = {
  // ── primitives (kept for compat) ──────────────────────────────────────
  body:           '#f3efe7',
  surface:        '#ece7dc',
  text:           '#16140f',
  textSecondary:  '#6c665a',
  accent:         '#a8331f',
  border:         '#d8d2c4',
  toggleBorder:   '#16140f',
  background:     '#f3efe7',

  // ── semantic additions (PRD §1.1) ─────────────────────────────────────
  paper:          '#f3efe7',
  paperSoft:      '#f8f5f0',
  surfaceRaised:  '#ece7dc',
  ink:            '#16140f',
  textMuted:      '#6c665a',
  textFaint:      '#7a7469',   // adjusted from PRD #9c9284 to meet 4.5:1 on paper
  textInverse:    '#f1ece2',
  accentHover:    '#8b2918',
  borderStrong:   '#c0b9ae',
  headerBg:       '#f3efe7',
  focus:          '#a8331f',
  success:        '#3a6e44',
  warning:        '#8a6214',
  danger:         '#b53d2a',
};

export const darkTheme = {
  // ── primitives (kept for compat) ──────────────────────────────────────
  body:           '#100f0d',
  surface:        '#191713',
  text:           '#f1ece2',
  textSecondary:  '#928b7d',
  accent:         '#e2674a',
  border:         '#2a2722',
  toggleBorder:   '#f1ece2',
  background:     '#100f0d',

  // ── semantic additions (PRD §1.1) ─────────────────────────────────────
  paper:          '#100f0d',
  paperSoft:      '#141210',
  surfaceRaised:  '#1e1b17',
  ink:            '#f1ece2',
  textMuted:      '#928b7d',
  textFaint:      '#6e6860',
  textInverse:    '#16140f',
  accentHover:    '#e87a60',
  borderStrong:   '#3a3530',
  headerBg:       '#100f0d',
  focus:          '#e2674a',
  success:        '#4a8f59',
  warning:        '#c09230',
  danger:         '#d45840',
};
