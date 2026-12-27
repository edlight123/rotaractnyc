export interface StoryRow {
  /** Text that leads into the photo. */
  text: string;
  /** The photo beside it, if there is one. */
  figure: string;
  /** Text that follows the last photo of a section. */
  after: string;
}

/**
 * Splits a story into rows of text with the photo that belongs beside it.
 * A new row starts at every h2 and after every photo, so reading order never changes.
 */
export function storyRows(html: string): StoryRow[] {
  const rows: StoryRow[] = [];
  for (const section of html.split(/(?=<h2[\s>])/i)) {
    const parts = section.split(/(<figure[\s>][\s\S]*?<\/figure>)/i);
    const last = parts.length - 1;
    if (last === 0) {
      if (section.trim()) rows.push({ text: section, figure: '', after: '' });
      continue;
    }
    for (let i = 1; i < last; i += 2) {
      rows.push({ text: parts[i - 1], figure: parts[i], after: i + 1 === last ? parts[last].trim() : '' });
    }
  }
  return rows;
}
