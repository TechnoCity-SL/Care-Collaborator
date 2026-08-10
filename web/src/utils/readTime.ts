import { stripMarkdown } from './stripMarkdown';

const WORDS_PER_MINUTE = 200;

/**
 * Estimates reading time in whole minutes from a Strapi richtext (Markdown)
 * body, at an average adult silent-reading pace of 200 words/minute.
 */
export function calculateReadTime(markdown: string): number {
  const plainText = stripMarkdown(markdown);
  const wordCount = plainText.length === 0 ? 0 : plainText.split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}
