import { describe, it, expect } from 'vitest';
import { Dashboard, WidgetResultStatus } from 'types/dashboard';
import reducer, {
  getDashboardListSuccess,
  getDashboardSuccess,
  getParameterOptionsSuccess,
  getWidgetResultError,
  getWidgetResultPending,
  getWidgetResultRequest,
  getWidgetResultSuccess,
  initialState,
  leaveDashboard,
  parameterValuesApplied,
  setParameterValues,
  setWidgetParameterValues,
} from '../slice';

const dashboard: Dashboard = {
  slug: 'd', name: 'D', parameters: [], widgets: [],
};
const listItems = [{ slug: 'd', name: 'D', tags: [] }];
const result = {
  status: 'done' as const, retrievedAt: '2026-11-20T08:00:00Z', columns: [], rows: [{ a: 1 }],
};

describe('dashboards slice', () => {
  it('should store the list', () => {
    const state = reducer(initialState, getDashboardListSuccess({ items: listItems, total: 1 }));
    expect(state.list).toHaveLength(1);
    expect(state.total).toBe(1);
  });

  it('should reset dashboard state when a dashboard is loaded', () => {
    const dirty = {
      ...initialState,
      widgetResults: { 1: { status: WidgetResultStatus.done } },
      parameterOptions: { x: [] },
    };
    const state = reducer(dirty, getDashboardSuccess({ dashboard, parameterValues: { p: 1 } }));
    expect(state.current).toEqual(dashboard);
    expect(state.parameterValues).toEqual({ p: 1 });
    expect(state.appliedParameterValues).toEqual({ p: 1 });
    expect(state.widgetResults).toEqual({});
    expect(state.parameterOptions).toEqual({});
  });

  it('should merge edited and applied parameter values separately', () => {
    let state = reducer(initialState, getDashboardSuccess({ dashboard, parameterValues: { p: 1, q: 'a' } }));
    state = reducer(state, setParameterValues({ p: 2 }));
    expect(state.parameterValues).toEqual({ p: 2, q: 'a' });
    expect(state.appliedParameterValues).toEqual({ p: 1, q: 'a' });
    state = reducer(state, parameterValuesApplied({ p: 2, q: 'a' }));
    expect(state.appliedParameterValues).toEqual({ p: 2, q: 'a' });
  });

  it('should track the widget result lifecycle and keep previous data while reloading', () => {
    let state = reducer(initialState, getWidgetResultRequest({ widgetId: 1 }));
    expect(state.widgetResults[1].status).toBe(WidgetResultStatus.loading);
    state = reducer(state, getWidgetResultPending({ widgetId: 1, resultToken: 't' }));
    expect(state.widgetResults[1].status).toBe(WidgetResultStatus.pending);
    state = reducer(state, getWidgetResultSuccess({ widgetId: 1, result }));
    expect(state.widgetResults[1]).toEqual({
      status: WidgetResultStatus.done, data: result, retrievedAt: result.retrievedAt,
    });
    state = reducer(state, getWidgetResultRequest({ widgetId: 1, refresh: true }));
    expect(state.widgetResults[1].status).toBe(WidgetResultStatus.loading);
    expect(state.widgetResults[1].data).toEqual(result);
    state = reducer(state, getWidgetResultError({ widgetId: 1, error: { status: 500 } }));
    expect(state.widgetResults[1].status).toBe(WidgetResultStatus.error);
    expect(state.widgetResults[1]).toEqual(expect.objectContaining({ error: { status: 500 } }));
  });

  it('should store widget parameter values and dropdown options', () => {
    let state = reducer(initialState, setWidgetParameterValues({ widgetId: 5, values: { w: 'x' } }));
    expect(state.widgetParameterValues[5]).toEqual({ w: 'x' });
    state = reducer(state, getParameterOptionsSuccess({ name: 'w', options: [{ name: 'X', value: 'x' }] }));
    expect(state.parameterOptions.w).toHaveLength(1);
  });

  it('should clear the dashboard when the user leaves it but keep the list', () => {
    let state = reducer(initialState, getDashboardListSuccess({ items: listItems, total: 1 }));
    state = reducer(state, getDashboardSuccess({ dashboard, parameterValues: {} }));
    state = reducer(state, leaveDashboard());
    expect(state.current).toBeNull();
    expect(state.list).toHaveLength(1);
  });
});
