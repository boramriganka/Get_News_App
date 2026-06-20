# localStorage Inventory (actual)

Captured by grepping `src/` and inspecting each slice. **This corrects the key
names assumed in the PRD's Phase 0 §0.6 table**, which used logical names
(`readQueue`, `readingHistory`, …) rather than the real, namespaced keys.

## Keys actually written

| Real key | Writer | Format | Versioned envelope? | Notes |
|---|---|---|---|---|
| `journal_bookmarks` | `reducers/bookmarks_reducer.js` | array | **No** (plain array) | Saved articles. Migrated to add `_id` by `store.js`. |
| `journal_read_queue` | `store.js`, `store/readQueueSlice.js` | array | **No** (plain array) | Read-later queue. Migrated to add `_id`. |
| `journal_read_history` | `store/readingHistorySlice.js` | `{_version,data}` | **Yes** | via `createVersionedStorage` |
| `journal_mute_filters` | `store/muteFiltersSlice.js` | `{_version,data}` | **Yes** | |
| `journal_notes` | `store/notesSlice.js` | `{_version,data}` | **Yes** | Article-linked notes |
| `journal_highlights` | `store/highlightsSlice.js` | `{_version,data}` | **Yes** | |
| `journal_user_prefs` | `store/userPrefsSlice.js` | `{_version,data}` | **Yes** | Sort/length prefs |
| `theme` | `components/useDarkMode.js` | `'light'`/`'dark'` string | No | Manual theme choice only |
| `journal_reader_mode` | `components/explainers/ExplainerPage.js` | string | No | Reader-mode toggle |
| `journal_vue_migration` | `interactives/VueMigration.js` | widget state | No | Demo-local state |
| `journal_pr_checklist` | `interactives/PRChecklist.js` | widget state | No | Demo-local state |

## Two storage disciplines coexist (important)

1. **Versioned envelope** (`src/utils/versionedStorage.js`): `{_version, data}`,
   debounced writes, `QuotaExceededError` → dispatches `journal:storage-quota-exceeded`
   custom event (surfaced by `components/ui/StorageWarningBanner.js`), `migrate()` hook,
   optional `maxItems` trimming. Used by history, mute, notes, highlights, prefs.
2. **Plain array, hand-rolled** (`bookmarks_reducer.js`, `readQueueSlice.js`):
   no version field, no quota handling. `journal_bookmarks` and `journal_read_queue`
   are the legacy pair.

## Existing migration already in the codebase

`src/store/store.js` runs `migratePrePhase0LocalStorage()` at module load: for
`journal_bookmarks` and `journal_read_queue` it adds a derived `_id`
(`utils/articleId.deriveArticleId`) to each item if missing. It is idempotent
(`items[0]?._id` guard). This is the existing "Phase 0" migration and **must not
be broken** by any new migration.

## PRD slices that do NOT yet exist

`followSlice` (followedTopics/publications/stories) and `contextFeedbackSlice`
(dismissedIds) referenced in the PRD are **not present** — they are net-new and
carry no migration. The `studio`/radar feature already exists (PRD calls it "Studio").
