# Data-Migration Risk Register

Preserving existing user data (localStorage) is a hard requirement. This register
is based on the real keys in `storage-inventory.md`, not the PRD's assumed names.

| Key | Schema today | Versioned? | Migration risk | Why |
|---|---|---|---|---|
| `journal_bookmarks` | plain array of articles + derived `_id` | No | **High** | No version envelope. `_id` is derived by `deriveArticleId` (`utils/articleId.js`); if that derivation or the article shape changes, saved items orphan. Any card-shape refactor (Phase 4) must keep `_id` stable. |
| `journal_read_queue` | plain array + `_id` | No | **High** | Same as bookmarks; also written from two places (`store.js` subscribe + `readQueueSlice`). |
| `journal_notes` | `{_version,data}` | Yes | **High** | Notes are keyed by article id. If the article-id format changes, notes detach from their articles. Keep id derivation frozen or write a paired migration. |
| `journal_highlights` | `{_version,data}` | Yes | **High** | Highlights anchor into rendered article text; re-render/DOM changes can break anchoring (PRD §6.4 already flags this — keep deferred until tested). |
| `journal_read_history` | `{_version,data}` | Yes | Low | Append-only log; tolerant of shape drift. |
| `journal_mute_filters` | `{_version,data}` | Yes | Low | Small, self-contained. |
| `journal_user_prefs` | `{_version,data}` | Yes | Low | Small. |
| `theme` | string | No | None | `'light'`/`'dark'`. |
| `journal_reader_mode` | string | No | None | Local UI toggle. |
| `journal_vue_migration`, `journal_pr_checklist` | widget state | No | None | Demo-local; disposable. |

## Cross-cutting risks

1. **Two storage disciplines.** Versioned envelope vs hand-rolled plain arrays
   (`journal_bookmarks`, `journal_read_queue`). Any "migrate everything" script
   must branch on format. Recommended Phase 1 task: bring the two plain-array keys
   under `createVersionedStorage` **with a migration that reads the legacy array**,
   so future changes are versioned — but only after the existing
   `migratePrePhase0LocalStorage` `_id` backfill is preserved/re-expressed.
2. **Article-id stability is the linchpin.** Bookmarks, queue, notes, and
   highlights all key off article identity. `utils/articleId.deriveArticleId` must
   be treated as a frozen contract; changing it silently orphans four datasets.
   Add a regression test that locks current ids for a fixture set (PRD CI gate:
   "localStorage migration tests").
3. **New PRD slices carry no migration.** `followSlice`, `contextFeedbackSlice` are
   net-new; design their envelopes versioned from day one.
4. **Quota.** Versioned slices already emit `journal:storage-quota-exceeded`
   (surfaced by `StorageWarningBanner`); the two plain-array keys do **not** handle
   quota. Saving many articles could throw unhandled. Fold them into the versioned
   path during Phase 1.

## Rollback note

Before any schema change ships: capture a real export via the existing
`utils/exportArticles.js` / `exportNotes.js` and `ImportPage` round-trip, and add
a fixture of *old* data to the migration test (PRD §13.2 rollback). The
import/restore path (`utils/importArchive.js`) already exists and is the natural
recovery mechanism.
