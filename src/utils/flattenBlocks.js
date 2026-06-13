/**
 * Flatten typed blog-post block arrays to a plain text string.
 * Node-safe: no React imports, no browser globals.
 */
export function flattenBlocks(blocks) {
  if (!Array.isArray(blocks)) return '';
  return blocks
    .map((block) => {
      switch (block.type) {
        case 'p':
        case 'paragraph':
          return block.text ?? block.content ?? '';
        case 'h2':
        case 'h3':
        case 'heading':
          return block.text ?? block.content ?? '';
        case 'code':
          return block.text ?? block.content ?? '';
        case 'ul':
        case 'list':
          return (block.items ?? []).join('\n');
        case 'quote':
          return block.text ?? block.content ?? '';
        case 'image':
          return block.alt ?? '';
        default:
          return block.text ?? block.content ?? '';
      }
    })
    .filter(Boolean)
    .join('\n\n');
}
