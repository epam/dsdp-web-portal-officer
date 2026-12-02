import {
  describe, test, expect, afterEach,
} from 'vitest';
import { DateTime } from 'luxon';
import {
  formatDateTime,
  momentToLuxonFormat,
  setDateTimeLocale,
  toDateTime,
} from '../lib/dateTime';

describe('momentToLuxonFormat', () => {
  test.each([
    ['DD/MM/YYYY HH:mm', 'dd/LL/yyyy HH:mm'],
    ['YY-M-D h:m:s A', 'yy-L-d h:m:s a'],
    ['MMMM Do, dddd', 'LLLL d, cccc'],
    ['MMM ddd dd d', 'LLL ccc ccc c'],
    ['DDDD DDD', 'ooo o'],
    ['kk:mm:ss.SSS', 'HH:mm:ss.SSS'],
    ['k SS S', 'H SSS S'],
    ['ZZ Z X x', 'ZZZ ZZ X x'],
    ['Q WW W Y', 'q WW W y'],
  ])('converts %j', (moment, luxon) => {
    expect(momentToLuxonFormat(moment)).toBe(luxon);
  });

  test('quotes literals in brackets and bare letters', () => {
    expect(momentToLuxonFormat('[Week] W [of] YYYY')).toBe("'Week' W 'of' yyyy");
    expect(momentToLuxonFormat('YYYY [it\'s]')).toBe("yyyy 'it''s'");
    expect(momentToLuxonFormat('HH \\T')).toBe("HH \\'T'");
  });

  test('returns the cached result for the same format', () => {
    expect(momentToLuxonFormat('YYYY')).toBe(momentToLuxonFormat('YYYY'));
    expect(momentToLuxonFormat('')).toBe('');
  });
});

describe('toDateTime', () => {
  test('accepts luxon values, dates and epoch milliseconds', () => {
    const value = DateTime.fromISO('2026-01-02T03:04:05Z');

    expect(toDateTime(value)).toBe(value);
    expect(toDateTime(new Date('2026-01-02T03:04:05Z'), true).toISO()).toBe('2026-01-02T03:04:05.000Z');
    expect(toDateTime(0, true).toISO()).toBe('1970-01-01T00:00:00.000Z');
  });

  test('parses ISO, RFC 2822, SQL and Date-compatible strings', () => {
    expect(toDateTime('2026-01-02T03:04:05Z', true).toISO()).toBe('2026-01-02T03:04:05.000Z');
    expect(toDateTime('Fri, 02 Jan 2026 03:04:05 +0000', true).toISO()).toBe('2026-01-02T03:04:05.000Z');
    expect(toDateTime('2026-01-02 03:04:05', true).toISO()).toBe('2026-01-02T03:04:05.000Z');
    expect(toDateTime('January 2, 2026').isValid).toBe(true);
  });

  test('returns invalid values for empty and unparsable input', () => {
    expect(toDateTime('').isValid).toBe(false);
    expect(toDateTime(null).isValid).toBe(false);
    expect(toDateTime('not a date').isValid).toBe(false);
  });
});

describe('formatDateTime', () => {
  afterEach(() => setDateTimeLocale('en'));

  test('formats with the configured locale', () => {
    const value = DateTime.fromISO('2026-03-05T10:00:00', { zone: 'utc' });

    expect(formatDateTime(value, 'D MMMM YYYY')).toBe('5 March 2026');
    setDateTimeLocale('fr');
    expect(formatDateTime(value, 'D MMMM YYYY')).toBe('5 mars 2026');
    setDateTimeLocale('');
    expect(formatDateTime(value, 'MMM')).toBe('Mar');
  });
});
