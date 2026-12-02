import numeral from 'numeral';
import isString from 'lodash/isString';
import isUndefined from 'lodash/isUndefined';
import toString from 'lodash/toString';
import { formatDateTime, toDateTime } from './dateTime';

// Port of viz-lib/src/lib/value-format.tsx. Formatters return strings: the "null" placeholder
// and HTML rendering are handled by the MUI components of the portal.

numeral.options.scalePercentBy100 = false;

// eslint-disable-next-line no-useless-escape
const urlPattern = /(^|[\s\n]|<br\/?>)((?:https?|ftp):\/\/[\-A-Z0-9+&’@#\/%?=()~_|!:,.;]*[\-A-Z0-9+&@#\/%=~()_|])/gi;

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/** With `highlightLinks` URLs in the text are wrapped into links (HTML, to be sanitized before rendering). */
export function createTextFormatter(highlightLinks: boolean) {
  if (highlightLinks) {
    return (value: unknown) => {
      if (isString(value)) {
        return value.replace(urlPattern, (_unused, prefix, href) => (
          `${prefix}<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(href)}</a>`
        ));
      }
      return toString(value);
    };
  }
  return (value: unknown) => toString(value);
}

export function createDateTimeFormatter(format?: string) {
  if (isString(format) && format !== '') {
    return (value: unknown) => {
      const wrapped = toDateTime(value);
      return wrapped.isValid ? formatDateTime(wrapped, format) : toString(value);
    };
  }
  return (value: unknown) => toString(value);
}

export function createNumberFormatter(format?: string) {
  if (isString(format) && format !== '') {
    const n = numeral(0); // cache `numeral` instance
    return (value: unknown) => {
      if (value === '' || value === null || value === undefined) {
        return '';
      }
      return n.set(value).format(format);
    };
  }
  return (value: unknown) => toString(value);
}

const { hasOwnProperty } = Object.prototype;

export function formatSimpleTemplate(str: unknown, data: Record<string, unknown>): string {
  if (!isString(str)) {
    return '';
  }
  // Redash uses /{{\s*([^\s]+?)\s*}}/g; braces are excluded from the name so the match is linear
  // (no backtracking on unclosed `{{`). Column names with braces are not valid template keys anyway.
  return str.replace(/{{\s*([^\s{}]+)\s*}}/g, (match, prop) => {
    if (hasOwnProperty.call(data, prop) && !isUndefined(data[prop])) {
      return data[prop] as string;
    }
    return match;
  });
}
