// @vitest-environment jsdom
// happy-dom does not provide what DOMPurify needs to sanitize, so real sanitization is checked in jsdom.
import { describe, it, expect } from 'vitest';
import sanitizeHtml from '../sanitizeHtml';
import renderMarkdown from '../markdown';

describe('sanitizeHtml', () => {
  it('should remove scripts, event handlers, iframes and javascript links', () => {
    const html = sanitizeHtml(
      '<b onclick="alert(1)">bold</b><script>alert(1)</script><iframe src="https://x"></iframe>'
      + '<a href="javascript:alert(1)">x</a><style>body{}</style>',
    );
    expect(html).toContain('<b>bold</b>');
    expect(html).not.toMatch(/script|onclick|iframe|javascript:|<style/i);
  });

  it('should open links in a new tab with noopener', () => {
    const html = sanitizeHtml('<a href="https://example.com">link</a>');
    expect(html).toBe('<a href="https://example.com" target="_blank" rel="noopener noreferrer">link</a>');
  });
});

describe('renderMarkdown', () => {
  it('should render markdown and sanitize embedded HTML', () => {
    const html = renderMarkdown('## Summary\n\n<img src=x onerror="alert(1)"> [link](https://example.com)');
    expect(html).toContain('<h2>Summary</h2>');
    expect(html).not.toContain('onerror');
    expect(html).toContain('rel="noopener noreferrer"');
  });
});
