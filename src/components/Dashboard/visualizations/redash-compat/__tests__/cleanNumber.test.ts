import { describe, test, expect } from 'vitest';
import plotlyCleanNumber from '../chart/plotly/cleanNumber';

// The regex of plotly.js `clean_number.js`, kept only to check that the linear implementation is equivalent.
const PLOTLY_JUNK = /^['"%,$#\s']+|[, ]|['"%,$#\s']+$/g;
const plotlyReference = (value: string) => {
  const cleaned = value.replace(PLOTLY_JUNK, '');
  return cleaned.trim() === '' || Number.isNaN(+cleaned) ? undefined : Number(cleaned);
};

describe('plotlyCleanNumber', () => {
  test.each([
    ['1,234', 1234],
    [' $1 234.5 ', 1234.5],
    ['"42"', 42],
    ["'7'", 7],
    ['15%', 15],
    ['#3', 3],
    ['-0.5', -0.5],
    ['1e3', 1000],
  ])('cleans %j to %d', (value, expected) => {
    expect(plotlyCleanNumber(value)).toBe(expected);
  });

  test.each(['', '   ', '%%', 'abc', '1%2', '1.2.3'])('returns undefined for %j', (value) => {
    expect(plotlyCleanNumber(value)).toBeUndefined();
  });

  test('passes numbers through and rejects other types', () => {
    expect(plotlyCleanNumber(12)).toBe(12);
    expect(plotlyCleanNumber(Number.NaN)).toBeUndefined();
    expect(plotlyCleanNumber(Infinity)).toBeUndefined();
    expect(plotlyCleanNumber(null)).toBeUndefined();
    expect(plotlyCleanNumber({})).toBeUndefined();
  });

  test('gives the same result as the plotly.js regex', () => {
    const samples = [
      '1, 000', ' , 5 % ', '\t12\n', '$1,2$', '12 %3', '%1%', ',,1,,', '1\t2', '"1 2"', '0', '00.10',
      ', ', '$ -3', '+4', '5e-2%',
    ];
    samples.forEach((value) => {
      expect(plotlyCleanNumber(value)).toBe(plotlyReference(value));
    });
  });

  test('handles long junk runs quickly', () => {
    const value = `1${'%'.repeat(50000)}x`;
    const started = Date.now();

    expect(plotlyCleanNumber(value)).toBeUndefined();
    expect(Date.now() - started).toBeLessThan(500);
  });
});
