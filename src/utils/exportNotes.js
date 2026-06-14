const EXPORT_VERSION = '1';

// JSON export of the memory layer (notes + highlights), designed to be read
// back by the Phase 5 importer. Mirrors the journal-export envelope shape.
export function buildNotesJsonExport(notes, highlights) {
  return JSON.stringify(
    {
      version: EXPORT_VERSION,
      format: 'journal-export',
      exportedAt: new Date().toISOString(),
      type: 'memory',
      counts: { notes: notes.length, highlights: highlights.length },
      notes: notes.map((n) => ({
        id: n.id,
        articleId: n.articleId,
        articleTitle: n.articleTitle,
        articleUrl: n.articleUrl,
        source: { name: n.source?.name ?? '' },
        body: n.body,
        createdAt: n.createdAt,
        updatedAt: n.updatedAt,
      })),
      highlights: highlights.map((h) => ({
        id: h.id,
        articleId: h.articleId,
        articleTitle: h.articleTitle,
        articleUrl: h.articleUrl,
        source: { name: h.source?.name ?? '' },
        text: h.text,
        createdAt: h.createdAt,
      })),
    },
    null,
    2
  );
}

// Human-readable markdown grouped by article, notes then highlights.
export function buildNotesMarkdownExport(notes, highlights) {
  const byArticle = new Map();
  const ensure = (id, title, url, source) => {
    if (!byArticle.has(id)) {
      byArticle.set(id, { title, url, source, notes: [], highlights: [] });
    }
    return byArticle.get(id);
  };

  notes.forEach((n) =>
    ensure(n.articleId, n.articleTitle, n.articleUrl, n.source?.name).notes.push(n)
  );
  highlights.forEach((h) =>
    ensure(h.articleId, h.articleTitle, h.articleUrl, h.source?.name).highlights.push(h)
  );

  const sections = [...byArticle.values()].map((a) => {
    const lines = [`## ${a.title || 'Untitled'}`];
    if (a.source) lines.push(`> ${a.source}`);
    if (a.url) lines.push(`[Read article](${a.url})`);
    lines.push('');
    if (a.highlights.length) {
      lines.push('**Highlights**', '');
      a.highlights.forEach((h) => lines.push(`> ${h.text}`, ''));
    }
    if (a.notes.length) {
      lines.push('**Notes**', '');
      a.notes.forEach((n) => lines.push(n.body.trim(), ''));
    }
    lines.push('---', '');
    return lines.join('\n');
  });

  return `# Journal — Notes & Highlights\nExported: ${new Date().toLocaleDateString()}\n\n---\n\n${sections.join('\n')}`;
}
