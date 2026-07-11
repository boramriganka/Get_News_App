// Stable publication identity shared by the follow system, source icons, and
// "Since your last visit" matching. A publication's id is its explicit source
// id when present, otherwise a slug derived from its display name. Keep this in
// sync with SourceIcon's slug derivation so icons and follow state agree.

export function publicationId(source) {
  if (!source) return '';
  if (typeof source === 'object' && source.id) return source.id;
  const name = typeof source === 'string' ? source : source.name || '';
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function publicationName(source) {
  if (!source) return '';
  return typeof source === 'string' ? source : source.name || '';
}
