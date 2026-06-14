// ─────────────────────────────────────────────────────────────────────────────
// Journal — Feature Flags
// ─────────────────────────────────────────────────────────────────────────────
// Central switchboard for every roadmap phase. Flip a flag to false to disable
// the feature's UI and side-effects without removing code. All flags are ON.
//
// Phase reference (Read → Understand → Save → Recall → Export):
//   Phase 0  Storage + Article Identity + Selectors        [shipped, always on]
//   Phase 1  Reader Control (mute, sort, length, export)   [shipped, always on]
//   Phase 2  Global search + explainer links + history     [shipped, always on]
//   Phase 3  Story clustering + provenance + radar bridge
//   Phase 4A Article-linked notes
//   Phase 4B Highlight capture + sidebar
//   Phase 5  Import / restore journal archive
// ─────────────────────────────────────────────────────────────────────────────

export const FEATURES = {
  // ── Phase 3 — Cross-source understanding ──────────────────────────────────
  storyClustering: true,   // Collapse duplicate coverage of the same story
  sourceProvenance: true,  // Clickable bias label → neutral source profile popover
  radarBridge: true,       // "In Radar" chips linking news to tracked tech topics

  // ── Phase 4A — Searchable memory: notes ───────────────────────────────────
  articleNotes: true,      // Per-article notes panel + /news/notes index

  // ── Phase 4B — Searchable memory: highlights ──────────────────────────────
  highlights: true,        // Select-to-save quotes + highlights in the notes index

  // ── Phase 5 — Open-web portability ────────────────────────────────────────
  importArchive: true,     // Restore bookmarks / queue / notes / highlights from export
};

// Convenience helper. Unknown keys default to false so a typo disables, never
// silently enables, a feature.
export function isEnabled(flag) {
  return FEATURES[flag] === true;
}

export default FEATURES;
