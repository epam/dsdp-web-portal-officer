import { marked } from 'marked';
import sanitizeHtml from './sanitizeHtml';

/** Renders Markdown of a Redash text widget (HTML is allowed there) to sanitized HTML. */
export default function renderMarkdown(text: string): string {
  const html = marked.parse(text || '', { async: false, gfm: true, breaks: false }) as string;
  return sanitizeHtml(html);
}
