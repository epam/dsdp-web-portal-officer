// Port of plotly.js `src/lib/clean_number.js` and `fast-isnumeric` (MIT License, Copyright (c) Plotly, Inc.).
// The dist bundles of plotly.js do not expose `src/*`, so the function is ported here. See ../../NOTICE.

// plotly.js strips junk with /^['"%,$#\s']+|[, ]|['"%,$#\s']+$/g. The trailing alternative backtracks
// (quadratic on long junk runs), so the same result is computed with linear scans.
const isJunk = (char: string) => '\'"%,$#'.includes(char) || /\s/.test(char);

function stripJunk(value: string): string {
  let start = 0;
  let end = value.length;
  while (start < end && isJunk(value[start])) {
    start += 1;
  }
  while (end > start && isJunk(value[end - 1])) {
    end -= 1;
  }
  return value.slice(start, end).replace(/[, ]/g, '');
}

function isNumeric(value: unknown): boolean {
  if (typeof value === 'string') {
    const numeric = +value;
    // whitespace strings cast to zero - filter them out
    if (numeric === 0 && value.trim() === '') {
      return false;
    }
    return numeric - numeric < 1;
  }
  if (typeof value !== 'number') {
    return false;
  }
  return value - value < 1;
}

/**
 * Cleans a value the same way plotly.js does before plotting it:
 * strips junk characters, returns `undefined` for non-numbers.
 */
export default function plotlyCleanNumber(value: unknown): number | undefined {
  const cleaned = typeof value === 'string' ? stripJunk(value) : value;
  return isNumeric(cleaned) ? Number(cleaned) : undefined;
}
