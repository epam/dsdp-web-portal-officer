import { describe, test, expect } from 'vitest';
import {
  createDateTimeFormatter,
  createNumberFormatter,
  createTextFormatter,
  formatSimpleTemplate,
} from '../lib/valueFormat';

describe('formatSimpleTemplate', () => {
  test('replaces known keys and keeps unknown ones', () => {
    expect(formatSimpleTemplate('{{ @@x }}: {{@@y}} ({{ missing }})', { '@@x': 'A', '@@y': 2 }))
      .toBe('A: 2 ({{ missing }})');
  });

  test('keeps keys with undefined values and returns an empty string for non-strings', () => {
    expect(formatSimpleTemplate('{{ a }}', { a: undefined })).toBe('{{ a }}');
    expect(formatSimpleTemplate(undefined, {})).toBe('');
  });

  test('does not resolve inherited properties', () => {
    expect(formatSimpleTemplate('{{ toString }}', {})).toBe('{{ toString }}');
  });

  test('handles many unclosed placeholders quickly', () => {
    const value = `{{ a${' '.repeat(20000)}`.repeat(5);
    const started = Date.now();

    expect(formatSimpleTemplate(value, { a: 1 })).toBe(value);
    expect(Date.now() - started).toBeLessThan(500);
  });
});

describe('value formatters', () => {
  test('text formatter highlights links only when asked', () => {
    expect(createTextFormatter(false)('see https://example.com')).toBe('see https://example.com');
    expect(createTextFormatter(true)('see https://example.com/a?b=1'))
      .toBe('see <a href="https://example.com/a?b=1" target="_blank" rel="noopener noreferrer">'
        + 'https://example.com/a?b=1</a>');
    expect(createTextFormatter(true)(5)).toBe('5');
  });

  test('number formatter applies the numeral format', () => {
    const format = createNumberFormatter('0,0.00');

    expect(format(1234.5)).toBe('1,234.50');
    expect(format('')).toBe('');
    expect(format(null)).toBe('');
    expect(createNumberFormatter()(7)).toBe('7');
  });

  test('date formatter formats valid dates and keeps invalid values', () => {
    const format = createDateTimeFormatter('YYYY-MM-DD');

    expect(format('2026-03-05T10:00:00')).toBe('2026-03-05');
    expect(format('not a date')).toBe('not a date');
    expect(createDateTimeFormatter('')('x')).toBe('x');
  });
});
