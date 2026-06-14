// Parse and validate a Journal export file (JSON). Returns a normalised
// descriptor of what's inside so the import UI can offer per-type restore.
// Accepts the shapes produced by exportArticles.js (bookmarks / readQueue)
// and exportNotes.js (memory: notes + highlights).

export function parseArchive(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'File is not valid JSON.' };
  }

  if (!data || typeof data !== 'object') {
    return { ok: false, error: 'File is empty or malformed.' };
  }
  if (data.format !== 'journal-export') {
    return { ok: false, error: 'Not a Journal export file (missing format marker).' };
  }

  const result = {
    ok: true,
    version: data.version ?? '1',
    exportedAt: data.exportedAt ?? null,
    type: data.type ?? 'unknown',
    bookmarks: [],
    readQueue: [],
    notes: [],
    highlights: [],
  };

  // Article-list exports: { type: 'bookmarks' | 'readQueue', items: [...] }
  if (Array.isArray(data.items)) {
    if (data.type === 'readQueue') result.readQueue = data.items;
    else result.bookmarks = data.items; // default bucket for article lists
  }

  // Memory export: { notes: [...], highlights: [...] }
  if (Array.isArray(data.notes)) result.notes = data.notes;
  if (Array.isArray(data.highlights)) result.highlights = data.highlights;

  const counts = {
    bookmarks: result.bookmarks.length,
    readQueue: result.readQueue.length,
    notes: result.notes.length,
    highlights: result.highlights.length,
  };
  result.counts = counts;

  if (Object.values(counts).every((n) => n === 0)) {
    return { ok: false, error: 'No restorable items found in this file.' };
  }

  return result;
}
