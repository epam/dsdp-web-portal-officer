import {
  describe, it, expect, beforeEach, vi,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import { throwError } from 'rxjs';
import { StateObservable } from 'redux-observable';
import * as api from 'api/dashboards';
import { ERROR_TYPE } from '#shared/types/common';
import type { RootState } from 'store/rootReducer';
import { Dashboard } from 'types/dashboard';
import {
  getDashboardEpic,
  getDashboardListEpic,
  getParameterOptionsEpic,
  getWidgetResultEpic,
  POLL_TIMEOUT_ERROR_CODE,
  refreshDashboardEpic,
  setParameterValuesEpic,
} from '../operations';
import {
  getDashboardError,
  getDashboardListError,
  getDashboardListRequest,
  getDashboardListSuccess,
  getDashboardRequest,
  getDashboardSuccess,
  getParameterOptionsRequest,
  getParameterOptionsSuccess,
  getWidgetResultError,
  getWidgetResultPending,
  getWidgetResultRequest,
  getWidgetResultSuccess,
  initialState,
  leaveDashboard,
  parameterValuesApplied,
  refreshDashboard,
  setParameterValues,
} from '../slice';

vi.mock('api/dashboards', () => ({
  getDashboardList: vi.fn(),
  getDashboard: vi.fn(),
  getWidgetResult: vi.fn(),
  pollWidgetResult: vi.fn(),
  getParameterOptions: vi.fn(),
}));

const getDashboardListMock = vi.mocked(api.getDashboardList);
const getDashboardMock = vi.mocked(api.getDashboard);
const getWidgetResultMock = vi.mocked(api.getWidgetResult);
const pollWidgetResultMock = vi.mocked(api.pollWidgetResult);
const getParameterOptionsMock = vi.mocked(api.getParameterOptions);

const dashboard: Dashboard = {
  slug: 'declarations-analytics',
  name: 'Declarations analytics',
  parameters: [
    { name: 'period', type: 'date-range', value: { start: '2026-01-01', end: '2026-01-31' } },
    {
      name: 'region', type: 'enum', value: 'north', enumOptions: 'north\nsouth',
    },
  ],
  widgets: [
    {
      id: 1,
      kind: 'text',
      text: '## Summary',
      position: {
        col: 0, row: 0, sizeX: 12, sizeY: 2,
      },
    },
    {
      id: 2,
      kind: 'visualization',
      position: {
        col: 0, row: 2, sizeX: 6, sizeY: 8,
      },
      visualization: { type: 'TABLE', options: {} },
      parameterMapping: { period: 'dashboard' },
      supported: true,
    },
    {
      id: 3,
      kind: 'visualization',
      position: {
        col: 6, row: 2, sizeX: 6, sizeY: 8,
      },
      visualization: { type: 'CHART', options: { globalSeriesType: 'column' } },
      parameterMapping: { region: 'dashboard' },
      supported: true,
    },
    {
      id: 4,
      kind: 'visualization',
      position: {
        col: 0, row: 10, sizeX: 6, sizeY: 8,
      },
      visualization: { type: 'SANKEY', options: {} },
      supported: false,
    },
  ],
};

const done = {
  status: 'done' as const, retrievedAt: '2026-11-20T08:00:00Z', columns: [], rows: [], truncated: false,
};

const getState = (overrides: Partial<RootState['dashboards']> = {}) => ({
  value: {
    dashboards: {
      ...initialState,
      current: dashboard,
      appliedParameterValues: { period: { start: '2026-01-01', end: '2026-01-31' }, region: 'north' },
      ...overrides,
    },
  },
} as unknown as StateObservable<RootState>);

let testScheduler: TestScheduler;

describe('dashboards operations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getDashboardListEpic', () => {
    it('should call success action', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getDashboardListMock.mockReturnValue(cold('--a', {
          a: { response: { items: [{ slug: 's', name: 'n', tags: [] }], total: 1 } },
        }) as never);
        const action$ = hot('-a', { a: getDashboardListRequest({ search: 'n' }) });
        expectObservable(getDashboardListEpic(action$)).toBe('---a', {
          a: getDashboardListSuccess({ items: [{ slug: 's', name: 'n', tags: [] }], total: 1 }),
        });
      });
      expect(getDashboardListMock).toHaveBeenCalledWith({ search: 'n' });
    });

    it('should call error action with a component error', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getDashboardListMock.mockImplementation(() => throwError({ status: 500, response: {} }));
        const action$ = hot('-a', { a: getDashboardListRequest() });
        expectObservable(getDashboardListEpic(action$)).toBe('-a', {
          a: expect.objectContaining({
            type: getDashboardListError.type,
            payload: expect.objectContaining({ type: ERROR_TYPE.COMPONENT }),
          }),
        });
      });
    });
  });

  describe('getDashboardEpic', () => {
    it('should store the dashboard with parameters from the URL and request supported widgets', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getDashboardMock.mockReturnValue(cold('-a', { a: { response: dashboard } }) as never);
        const action$ = hot('-a', { a: getDashboardRequest({ slug: dashboard.slug, search: '?p_region=south' }) });
        expectObservable(getDashboardEpic(action$)).toBe('--(abc)', {
          a: getDashboardSuccess({
            dashboard,
            parameterValues: { period: { start: '2026-01-01', end: '2026-01-31' }, region: 'south' },
          }),
          b: getWidgetResultRequest({ widgetId: 2 }),
          c: getWidgetResultRequest({ widgetId: 3 }),
        });
      });
    });

    it('should mark 404 errors', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getDashboardMock.mockImplementation(() => throwError({ status: 404, response: {} }));
        const action$ = hot('-a', { a: getDashboardRequest({ slug: 'missing' }) });
        expectObservable(getDashboardEpic(action$)).toBe('-a', {
          a: expect.objectContaining({
            type: getDashboardError.type,
            payload: expect.objectContaining({ httpStatus: 404, type: ERROR_TYPE.COMPONENT }),
          }),
        });
      });
    });
  });

  describe('getWidgetResultEpic', () => {
    it('should return the result with mapped parameters only', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getWidgetResultMock.mockReturnValue(cold('-a', { a: { response: done } }) as never);
        const action$ = hot('-a', { a: getWidgetResultRequest({ widgetId: 2 }) });
        expectObservable(getWidgetResultEpic(action$, getState())).toBe('--a', {
          a: getWidgetResultSuccess({ widgetId: 2, result: done }),
        });
      });
      expect(getWidgetResultMock).toHaveBeenCalledWith(
        dashboard.slug,
        2,
        { period: { start: '2026-01-01', end: '2026-01-31' } },
        undefined,
      );
    });

    it('should poll a pending result with backoff until it is done', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getWidgetResultMock.mockReturnValue(cold('-a', {
          a: { response: { status: 'pending', resultToken: 't1' } },
        }) as never);
        pollWidgetResultMock
          .mockReturnValueOnce(cold('a', { a: { response: { status: 'pending', resultToken: 't2' } } }) as never)
          .mockReturnValueOnce(cold('a', { a: { response: done } }) as never);
        const action$ = hot('-a', { a: getWidgetResultRequest({ widgetId: 3 }) });
        // pending at 2 ms, first poll after 1 s, second poll 2 s later
        expectObservable(getWidgetResultEpic(action$, getState())).toBe('--a 2999ms b', {
          a: getWidgetResultPending({ widgetId: 3, resultToken: 't1' }),
          b: getWidgetResultSuccess({ widgetId: 3, result: done }),
        });
      });
      expect(pollWidgetResultMock).toHaveBeenNthCalledWith(1, dashboard.slug, 't1');
      expect(pollWidgetResultMock).toHaveBeenNthCalledWith(2, dashboard.slug, 't2');
    });

    it('should stop polling with a timeout error after 60 seconds', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getWidgetResultMock.mockReturnValue(cold('a', {
          a: { response: { status: 'pending', resultToken: 't' } },
        }) as never);
        pollWidgetResultMock.mockImplementation(() => cold('a', {
          a: { response: { status: 'pending', resultToken: 't' } },
        }) as never);
        const action$ = hot('a', { a: getWidgetResultRequest({ widgetId: 3 }) });
        // 1 + 2 + 4 * 14 = 59 s of polling, the next 4 s step would exceed 60 s
        expectObservable(getWidgetResultEpic(action$, getState())).toBe('a 58999ms b', {
          a: getWidgetResultPending({ widgetId: 3, resultToken: 't' }),
          b: getWidgetResultError({ widgetId: 3, error: { code: POLL_TIMEOUT_ERROR_CODE } }),
        });
      });
    });

    it('should cancel polling when the user leaves the dashboard', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getWidgetResultMock.mockReturnValue(cold('a', {
          a: { response: { status: 'pending', resultToken: 't' } },
        }) as never);
        pollWidgetResultMock.mockReturnValue(cold('a', { a: { response: done } }) as never);
        const action$ = hot('a 500ms b', { a: getWidgetResultRequest({ widgetId: 3 }), b: leaveDashboard() });
        expectObservable(getWidgetResultEpic(action$, getState())).toBe('a', {
          a: getWidgetResultPending({ widgetId: 3, resultToken: 't' }),
        });
      });
      expect(pollWidgetResultMock).not.toHaveBeenCalled();
    });

    it('should cancel the previous request of the same widget', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getWidgetResultMock
          .mockReturnValueOnce(cold('---a', { a: { response: { ...done, retrievedAt: 'old' } } }) as never)
          .mockReturnValueOnce(cold('---a', { a: { response: done } }) as never);
        const action$ = hot('ab', {
          a: getWidgetResultRequest({ widgetId: 2 }),
          b: getWidgetResultRequest({ widgetId: 2 }),
        });
        expectObservable(getWidgetResultEpic(action$, getState())).toBe('----a', {
          a: getWidgetResultSuccess({ widgetId: 2, result: done }),
        });
      });
    });

    it('should return a widget error with the BFF error code', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getWidgetResultMock.mockImplementation(() => throwError({
          status: 400, response: { code: 'PARAM_VALUE_REJECTED' },
        }));
        const action$ = hot('-a', { a: getWidgetResultRequest({ widgetId: 2 }) });
        expectObservable(getWidgetResultEpic(action$, getState())).toBe('-a', {
          a: getWidgetResultError({ widgetId: 2, error: { status: 400, code: 'PARAM_VALUE_REJECTED' } }),
        });
      });
    });

    it('should not request unsupported widgets', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        const action$ = hot('-a', { a: getWidgetResultRequest({ widgetId: 4 }) });
        expectObservable(getWidgetResultEpic(action$, getState())).toBe('');
      });
      expect(getWidgetResultMock).not.toHaveBeenCalled();
    });
  });

  describe('setParameterValuesEpic', () => {
    it('should debounce changes and reload only dependent widgets', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        const parameterValues = { period: { start: '2026-01-01', end: '2026-01-31' }, region: 'south' };
        const action$ = hot('a 100ms b', {
          a: setParameterValues({ region: 'west' }),
          b: setParameterValues({ region: 'south' }),
        });
        // 300 ms after the last change
        expectObservable(setParameterValuesEpic(action$, getState({ parameterValues }))).toBe('401ms (ab)', {
          a: parameterValuesApplied(parameterValues),
          b: getWidgetResultRequest({ widgetId: 3 }),
        });
      });
    });

    it('should do nothing when values did not change', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        const values = { period: { start: '2026-01-01', end: '2026-01-31' }, region: 'north' };
        const action$ = hot('a', { a: setParameterValues(values) });
        expectObservable(setParameterValuesEpic(action$, getState({ parameterValues: values }))).toBe('');
      });
    });
  });

  describe('refreshDashboardEpic', () => {
    it('should reload all supported widgets bypassing the cache', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        const action$ = hot('a', { a: refreshDashboard() });
        expectObservable(refreshDashboardEpic(action$, getState())).toBe('(ab)', {
          a: getWidgetResultRequest({ widgetId: 2, refresh: true }),
          b: getWidgetResultRequest({ widgetId: 3, refresh: true }),
        });
      });
    });
  });

  describe('getParameterOptionsEpic', () => {
    it('should load dropdown options', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        getParameterOptionsMock.mockReturnValue(cold('a', {
          a: { response: [{ name: 'North', value: 'north' }] },
        }) as never);
        const action$ = hot('a', { a: getParameterOptionsRequest({ name: 'region' }) });
        expectObservable(getParameterOptionsEpic(action$, getState())).toBe('a', {
          a: getParameterOptionsSuccess({ name: 'region', options: [{ name: 'North', value: 'north' }] }),
        });
      });
      expect(getParameterOptionsMock).toHaveBeenCalledWith(dashboard.slug, 'region');
    });
  });
});
