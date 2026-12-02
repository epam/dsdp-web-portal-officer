import {
  describe, test, expect, beforeEach, afterEach, vi,
} from 'vitest';
import { DateTime, Settings } from 'luxon';
import { DashboardParameter } from 'types/dashboard';
import {
  DYNAMIC_DATE_RANGES,
  DYNAMIC_DATES,
  getDynamicOptions,
  toExecutionValue,
  toExecutionValues,
} from '../dynamicDates';

const parameter = (type: DashboardParameter['type'], name = 'p'): DashboardParameter => ({ name, type });

describe('dynamicDates', () => {
  const originalZone = Settings.defaultZoneName;

  beforeEach(() => {
    Settings.defaultZoneName = 'utc';
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-18T10:20:30Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    Settings.defaultZoneName = originalZone;
  });

  test('every range ends after it starts', () => {
    Object.entries(DYNAMIC_DATE_RANGES).forEach(([, range]) => {
      const [start, end] = range();
      expect(start.toMillis()).toBeLessThanOrEqual(end.toMillis());
    });
    Object.values(DYNAMIC_DATES).forEach((date) => expect(date().isValid).toBe(true));
  });

  test('calendar ranges cover whole periods', () => {
    const format = (range: () => [DateTime, DateTime]) => range().map((value) => value.toFormat('yyyy-MM-dd'));

    expect(format(DYNAMIC_DATE_RANGES.d_today)).toEqual(['2026-03-18', '2026-03-18']);
    expect(format(DYNAMIC_DATE_RANGES.d_yesterday)).toEqual(['2026-03-17', '2026-03-17']);
    expect(format(DYNAMIC_DATE_RANGES.d_this_month)).toEqual(['2026-03-01', '2026-03-31']);
    expect(format(DYNAMIC_DATE_RANGES.d_last_month)).toEqual(['2026-02-01', '2026-02-28']);
    expect(format(DYNAMIC_DATE_RANGES.d_this_year)).toEqual(['2026-01-01', '2026-12-31']);
    expect(format(DYNAMIC_DATE_RANGES.d_last_year)).toEqual(['2025-01-01', '2025-12-31']);
    expect(format(DYNAMIC_DATE_RANGES.d_this_week)).toEqual(['2026-03-16', '2026-03-22']);
    expect(format(DYNAMIC_DATE_RANGES.d_last_week)).toEqual(['2026-03-09', '2026-03-15']);
    expect(format(DYNAMIC_DATE_RANGES.d_last_7_days)).toEqual(['2026-03-11', '2026-03-18']);
  });

  test('offers the dynamic values that match the parameter type', () => {
    expect(getDynamicOptions(parameter('date-range'))).toContain('d_last_30_days');
    expect(getDynamicOptions(parameter('datetime-local'))).toEqual(['d_now', 'd_yesterday']);
    expect(getDynamicOptions(parameter('text'))).toEqual([]);
  });

  test('resolves dynamic values to execution values', () => {
    expect(toExecutionValue(parameter('date'), 'd_now')).toBe('2026-03-18');
    expect(toExecutionValue(parameter('datetime-with-seconds'), 'd_yesterday')).toBe('2026-03-17 10:20:30');
    expect(toExecutionValue(parameter('date-range'), 'd_yesterday'))
      .toEqual({ start: '2026-03-17', end: '2026-03-17' });
    expect(toExecutionValue(parameter('datetime-range'), 'd_last_hour'))
      .toEqual({ start: '2026-03-18 09:20', end: '2026-03-18 10:20' });
  });

  test('keeps values that are not dynamic or not known', () => {
    expect(toExecutionValue(undefined, 'd_now')).toBe('d_now');
    expect(toExecutionValue(parameter('date'), '2026-01-01')).toBe('2026-01-01');
    expect(toExecutionValue(parameter('date'), 5)).toBe(5);
    expect(toExecutionValue(parameter('text'), 'd_now')).toBe('d_now');
    expect(toExecutionValue(parameter('date'), 'd_unknown')).toBe('d_unknown');
    expect(toExecutionValue(parameter('date-range'), 'd_unknown')).toBe('d_unknown');
  });

  test('resolves all values of a dashboard', () => {
    const definitions = [parameter('date', 'from'), parameter('text', 'search')];

    expect(toExecutionValues(definitions, { from: 'd_now', search: 'd_now', other: 'x' }))
      .toEqual({ from: '2026-03-18', search: 'd_now', other: 'x' });
  });
});
