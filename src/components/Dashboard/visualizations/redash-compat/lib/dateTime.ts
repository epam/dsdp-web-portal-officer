import { DateTime } from 'luxon';
import isFinite from 'lodash/isFinite';
import toString from 'lodash/toString';

// Redash format strings use moment.js tokens. They are converted to luxon tokens here,
// so that options saved in Redash (`dateTimeFormat`, column formats) keep working without moment.

const MOMENT_TO_LUXON: Record<string, string> = {
  YYYY: 'yyyy',
  YY: 'yy',
  Y: 'y',
  MMMM: 'LLLL',
  MMM: 'LLL',
  MM: 'LL',
  M: 'L',
  Do: 'd',
  DDDD: 'ooo',
  DDD: 'o',
  DD: 'dd',
  D: 'd',
  dddd: 'cccc',
  ddd: 'ccc',
  dd: 'ccc',
  d: 'c',
  HH: 'HH',
  H: 'H',
  hh: 'hh',
  h: 'h',
  kk: 'HH',
  k: 'H',
  mm: 'mm',
  m: 'm',
  ss: 'ss',
  s: 's',
  SSS: 'SSS',
  SS: 'SSS',
  S: 'S',
  A: 'a',
  a: 'a',
  ZZ: 'ZZZ',
  Z: 'ZZ',
  X: 'X',
  x: 'x',
  Q: 'q',
  WW: 'WW',
  W: 'W',
};

const MOMENT_TOKEN = new RegExp([
  '\\[[^\\]]*\\]',
  'YYYY|YY|Y|MMMM|MMM|MM|M|Do|DDDD|DDD|DD|D|dddd|ddd|dd|d',
  'HH|H|hh|h|kk|k|mm|m|ss|s|SSS|SS|S|A|a|ZZ|Z|X|x|Q|WW|W',
  '[\\s\\S]',
].join('|'), 'g');

const formatCache = new Map<string, string>();

const quoteLiteral = (literal: string) => (literal ? `'${literal.replace(/'/g, "''")}'` : '');

/** Converts a moment.js format string (as stored in Redash) to a luxon format string. */
export function momentToLuxonFormat(format: string): string {
  const cached = formatCache.get(format);
  if (cached !== undefined) {
    return cached;
  }
  let result = '';
  let literal = '';
  (format.match(MOMENT_TOKEN) || []).forEach((token) => {
    if (token.startsWith('[') && token.endsWith(']')) {
      literal += token.slice(1, -1);
    } else if (MOMENT_TO_LUXON[token]) {
      result += quoteLiteral(literal) + MOMENT_TO_LUXON[token];
      literal = '';
    } else if (/[a-zA-Z']/.test(token)) {
      literal += token;
    } else {
      result += quoteLiteral(literal) + token;
      literal = '';
    }
  });
  result += quoteLiteral(literal);
  formatCache.set(format, result);
  return result;
}

let formatLocale = 'en';

/** Sets the locale used for month and weekday names in formatted dates. */
export function setDateTimeLocale(locale: string) {
  formatLocale = locale || 'en';
}

/**
 * Parses a value like `moment(value)` / `moment.utc(value)` does: numbers are epoch milliseconds,
 * strings are ISO 8601 or RFC 2822 (with a fallback to the `Date` constructor, as moment does).
 */
export function toDateTime(value: unknown, utc = false): DateTime {
  const options = utc ? { zone: 'utc' } : {};
  if (DateTime.isDateTime(value)) {
    return value;
  }
  if (value instanceof Date) {
    return DateTime.fromJSDate(value, options);
  }
  if (isFinite(value)) {
    return DateTime.fromMillis(value as number, options);
  }
  const text = toString(value);
  if (text === '') {
    return DateTime.invalid('empty');
  }
  let result = DateTime.fromISO(text, options);
  if (!result.isValid) {
    result = DateTime.fromRFC2822(text, options);
  }
  if (!result.isValid) {
    result = DateTime.fromSQL(text, options);
  }
  if (!result.isValid) {
    result = DateTime.fromJSDate(new Date(text), options);
  }
  return result;
}

export function formatDateTime(value: DateTime, momentFormat: string): string {
  return value.setLocale(formatLocale).toFormat(momentToLuxonFormat(momentFormat));
}
