import { describe, test, expect } from 'vitest';
import { Dashboard, DashboardParameter, Widget } from 'types/dashboard';
import {
  buildParametersSearch,
  getChangedParameterNames,
  getDependentWidgets,
  getEnumOptions,
  getInitialParameterValues,
  getWidgetExecutionParameters,
  getWidgetParameters,
  isDynamicDateValue,
  isLoadableWidget,
  isRangeParameter,
  parseParameterValue,
  serializeParameterValue,
} from '../dashboardParameters';

const parameter = (name: string, type: DashboardParameter['type'], extra: Partial<DashboardParameter> = {}) => ({
  name, type, ...extra,
});

const widget = (id: number, extra: Partial<Widget> = {}): Widget => ({
  id,
  kind: 'visualization',
  position: {
    col: 0, row: 0, sizeX: 6, sizeY: 4,
  },
  visualization: { type: 'TABLE', options: {} },
  ...extra,
});

describe('dashboardParameters', () => {
  test('serializes values the Redash way', () => {
    expect(serializeParameterValue(null)).toBeNull();
    expect(serializeParameterValue(['a', 'b'])).toBe('["a","b"]');
    expect(serializeParameterValue({ start: '2026-01-01', end: '2026-01-31' })).toBe('2026-01-01--2026-01-31');
    expect(serializeParameterValue(5)).toBe('5');
  });

  test('parses URL values by parameter type', () => {
    expect(parseParameterValue(parameter('p', 'date-range'), '2026-01-01--2026-01-31'))
      .toEqual({ start: '2026-01-01', end: '2026-01-31' });
    expect(parseParameterValue(parameter('p', 'date-range'), 'broken')).toBeNull();
    expect(parseParameterValue(parameter('p', 'date-range'), 'd_last_7_days')).toBe('d_last_7_days');
    expect(parseParameterValue(parameter('p', 'enum', { multi: true }), '["a",1]')).toEqual(['a', '1']);
    expect(parseParameterValue(parameter('p', 'enum', { multi: true }), '{"a":1}')).toEqual(['{"a":1}']);
    expect(parseParameterValue(parameter('p', 'enum', { multi: true }), 'plain')).toEqual(['plain']);
    expect(parseParameterValue(parameter('p', 'number'), '12.5')).toBe(12.5);
    expect(parseParameterValue(parameter('p', 'number'), '')).toBeNull();
    expect(parseParameterValue(parameter('p', 'number'), 'x')).toBeNull();
    expect(parseParameterValue(parameter('p', 'text'), 'hello')).toBe('hello');
  });

  test('recognizes range parameters and dynamic values', () => {
    expect(isRangeParameter({ type: 'datetime-range' })).toBe(true);
    expect(isRangeParameter({ type: 'date' })).toBe(false);
    expect(isDynamicDateValue('d_now')).toBe(true);
    expect(isDynamicDateValue('now')).toBe(false);
    expect(isDynamicDateValue(5)).toBe(false);
  });

  test('takes initial values from the URL, then from the defaults', () => {
    const parameters = [
      parameter('region', 'enum', { value: 'N' }),
      parameter('limit', 'number', { value: 10 }),
      parameter('search', 'text'),
    ];

    expect(getInitialParameterValues(parameters, new URLSearchParams('p_limit=25&other=1')))
      .toEqual({ region: 'N', limit: 25, search: null });
  });

  test('replaces only p_* entries of the query string', () => {
    const next = buildParametersSearch(
      new URLSearchParams('tab=2&p_old=1'),
      { region: ['N', 'S'], empty: null, limit: 5 },
    );

    expect(next.toString()).toBe('tab=2&p_region=%5B%22N%22%2C%22S%22%5D&p_limit=5');
  });

  test('maps dashboard, widget and unmapped parameters of a widget', () => {
    const mapped = widget(1, {
      parameterMapping: {
        region: 'dashboard', missing: 'dashboard', top: 'widget', fixed: 'static',
      },
      parameters: [parameter('top', 'number', { value: 3 })],
    });

    expect(getWidgetParameters(widget(2), { region: 'N' })).toEqual({ region: 'N' });
    expect(getWidgetParameters(mapped, { region: 'N', other: 'x' })).toEqual({ region: 'N', top: 3 });
    expect(getWidgetParameters(mapped, { region: 'N' }, { top: 7 })).toEqual({ region: 'N', top: 7 });
    expect(getWidgetParameters(widget(3, { parameterMapping: { top: 'widget' } }), {})).toEqual({ top: null });
  });

  test('loads only supported visualization widgets', () => {
    expect(isLoadableWidget(widget(1))).toBe(true);
    expect(isLoadableWidget(widget(2, { kind: 'text', visualization: undefined }))).toBe(false);
    expect(isLoadableWidget(widget(3, { supported: false }))).toBe(false);
    expect(isLoadableWidget(widget(4, { visualization: { type: 'MAP', options: {} } }))).toBe(false);
  });

  test('finds the widgets that depend on changed parameters', () => {
    const unmapped = widget(1);
    const byRegion = widget(2, { parameterMapping: { region: 'dashboard' } });
    const byLimit = widget(3, { parameterMapping: { limit: 'dashboard' } });
    const text = widget(4, { kind: 'text', visualization: undefined });
    const dashboard: Dashboard = {
      slug: 'ops',
      name: 'Ops',
      parameters: [parameter('region', 'text')],
      widgets: [unmapped, byRegion, byLimit, text],
    };

    expect(getDependentWidgets(dashboard, ['region'])).toEqual([unmapped, byRegion]);
    expect(getDependentWidgets(dashboard, [])).toEqual([]);
    expect(getDependentWidgets({ ...dashboard, parameters: [] }, ['limit'])).toEqual([byLimit]);
  });

  test('detects changed parameter names', () => {
    expect(getChangedParameterNames(
      { a: 1, b: ['x'], c: null },
      { a: 1, b: ['y'], d: 'new' },
    )).toEqual(['b', 'd']);
  });

  test('splits enum options', () => {
    expect(getEnumOptions(parameter('p', 'enum', { enumOptions: ['a', 'b'] }))).toEqual(['a', 'b']);
    expect(getEnumOptions(parameter('p', 'enum', { enumOptions: ' a \n\nb ' }))).toEqual(['a', 'b']);
    expect(getEnumOptions(parameter('p', 'enum'))).toEqual([]);
  });

  test('resolves dynamic dates in execution parameters', () => {
    const dashboard: Dashboard = {
      slug: 'ops', name: 'Ops', parameters: [parameter('from', 'date')], widgets: [],
    };
    const values = getWidgetExecutionParameters(dashboard, widget(1), { from: 'd_now' });

    expect(values.from).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
