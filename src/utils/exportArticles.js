const EXPORT_VERSION = '1';

export function buildJsonExport(articles, type) {
  return JSON.stringify(
    {
      version: EXPORT_VERSION,
      format: 'journal-export',
      exportedAt: new Date().toISOString(),
      type,
      counts: { total: articles.length },
      items: articles.map((a) => ({
        _id: a._id ?? null,
        title: a.title ?? '',
        url: a.url ?? '',
        source: { name: a.source?.name ?? '' },
        description: a.description ?? '',
        publishedAt: a.publishedAt ?? null,
        savedAt: a.savedAt ?? null,
        category: a.category ?? null,
        bias: a.bias ?? null,
      })),
    },
    null,
    2
  );
}

export function buildMarkdownExport(articles) {
  const dateStr = new Date().toLocaleDateString();
  const items = articles
    .map((a) => {
      const date = a.publishedAt
        ? new Date(a.publishedAt).toLocaleDateString()
        : '';
      return [
        `## ${a.title ?? 'Untitled'}`,
        `> ${a.source?.name ?? 'Unknown'} · ${date}`,
        `[Read article](${a.url ?? ''})`,
        '',
        a.description ? a.description.trim() : '',
        '',
        '---',
        '',
      ].join('\n');
    })
    .join('\n');

  return `# Journal Export\nExported: ${dateStr}\n\n---\n\n${items}`;
}

export function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
