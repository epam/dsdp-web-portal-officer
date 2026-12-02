import DOMPurify from 'dompurify';

// A separate DOMPurify instance: the hook below must not affect other users of the global instance.
const purifier = DOMPurify(window);

purifier.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A') {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer');
  }
});

const SANITIZE_CONFIG = {
  FORBID_TAGS: [
    'style', 'script', 'iframe', 'frame', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select',
    'link', 'meta', 'base',
  ],
  // only http(s), mailto and relative links; everything else (javascript:, data: …) is dropped
  ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
  ADD_ATTR: ['target'],
};

/** Sanitizes HTML coming from Redash (text widgets, table cells with `allowHTML`). */
export default function sanitizeHtml(html: string): string {
  return purifier.sanitize(html, SANITIZE_CONFIG) as string;
}
