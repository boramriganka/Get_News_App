import { isClutter, withoutButtons } from '../../utils/edition';

// The whole text of an article, fetched once and kept: the front page prints the beginning of
// it, and the reader has it at once when somebody opens the story.
const kept = new Map();

export const fetchText = (url) => {
  if (!kept.has(url)) {
    kept.set(url, fetch(`/api/article?url=${encodeURIComponent(url)}`)
      .then((r) => r.json())
      .then((d) => ({ ...d, paragraphs: (d.paragraphs || []).map(withoutButtons).filter((p) => !isClutter(p)) }))
      .then((d) => (d.paragraphs.length >= 2 ? d : null))
      .catch(() => { kept.delete(url); return null; }));
  }
  return kept.get(url);
};
