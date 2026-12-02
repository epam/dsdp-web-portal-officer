import { describe, it, expect } from 'vitest';
import { getWidgetExportUrl } from '../dashboards';

const queryOf = (url: string) => new URLSearchParams(url.split('?')[1]);

describe('getWidgetExportUrl', () => {
  it('repeats the key for multi-value parameters', () => {
    const query = queryOf(getWidgetExportUrl('ops', 7, 'csv', { region: ['north', 'south'] }));

    expect(query.getAll('p_region')).toEqual(['north', 'south']);
  });

  it('serializes scalars and date ranges', () => {
    const query = queryOf(getWidgetExportUrl('ops', 7, 'xlsx', {
      status: 'open',
      limit: 10,
      period: { start: '2026-01-01', end: '2026-01-31' },
      empty: null,
    }));

    expect(query.get('format')).toBe('xlsx');
    expect(query.get('p_status')).toBe('open');
    expect(query.get('p_limit')).toBe('10');
    expect(query.get('p_period')).toBe('2026-01-01--2026-01-31');
    expect(query.has('p_empty')).toBe(false);
  });
});
