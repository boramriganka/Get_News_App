// The small amount of markup explainers use: blank lines separate paragraphs,
// ``` fences hold code, `backticks` mark inline code, and [text](/path) links
// to another page on this site. Shared by the React page
// and the prerender script.

const MARKS = /(\[[^\]]+\]\(\/[^)\s]*\)|`[^`]+`)/;

export const parseInline = (text) =>
  text.split(MARKS).filter(Boolean).map((part) => {
    const link = /^\[([^\]]+)\]\((\/[^)\s]*)\)$/.exec(part);
    if (link) return { text: link[1].replace(/`/g, ''), href: link[2] };
    if (/^`[^`]+`$/.test(part)) return { code: part.slice(1, -1) };
    return { text: part };
  });

export const parseBlocks = (content) =>
  content.split(/```\n?([\s\S]*?)\n?```/).flatMap((chunk, i) => {
    if (i % 2) return [{ type: 'code', text: chunk }];
    return chunk.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
      .map((p) => ({ type: 'p', parts: parseInline(p) }));
  });
