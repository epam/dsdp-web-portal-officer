import { Action } from '@reduxjs/toolkit';
import {
  EMPTY, from, merge, Observable, of, timer,
} from 'rxjs';
import {
  catchError as rxCatchError,
  debounceTime,
  filter,
  map,
  mergeMap,
  takeUntil,
} from 'rxjs/operators';
import { StateObservable } from 'redux-observable';
import { AjaxError } from 'rxjs/ajax';

import * as api from 'api/dashboards';
import { catchError } from '#shared/utils/apiHelpers';
import i18n from 'localization';
import { WidgetErrorInfo, WidgetResult } from 'types/dashboard';
import {
  getChangedParameterNames,
  getDependentWidgets,
  getInitialParameterValues,
  getWidgetExecutionParameters,
  isLoadableWidget,
} from 'utils/dashboardParameters';
import { getDashboardsPageError } from 'utils/dashboardErrors';
import type { RootState } from '../rootReducer';
import {
  getDashboardError,
  getDashboardListError,
  getDashboardListRequest,
  getDashboardListSuccess,
  getDashboardRequest,
  getDashboardSuccess,
  getParameterOptionsError,
  getParameterOptionsRequest,
  getParameterOptionsSuccess,
  getWidgetResultError,
  getWidgetResultPending,
  getWidgetResultRequest,
  getWidgetResultSuccess,
  leaveDashboard,
  parameterValuesApplied,
  refreshDashboard,
  setParameterValues,
  setWidgetParameterValues,
} from './slice';

export const PARAMETERS_DEBOUNCE_MS = 300;
/** Polling backoff for long-running queries: 1 s → 2 s → 4 s (then every 4 s), 60 s in total. */
export const POLL_INITIAL_DELAY_MS = 1000;
export const POLL_MAX_DELAY_MS = 4000;
export const POLL_TIMEOUT_MS = 60000;
export const POLL_TIMEOUT_ERROR_CODE = 'POLL_TIMEOUT';

const toWidgetError = (serverResponse: Partial<AjaxError>): WidgetErrorInfo => {
  const response = (serverResponse?.response || {}) as { code?: string, errorCode?: string };
  return {
    status: serverResponse?.status,
    code: response.code || response.errorCode,
  };
};

export const getDashboardListEpic = (action$: Observable<Action>) => action$.pipe(
  filter(getDashboardListRequest.match),
  mergeMap(({ payload }) => api.getDashboardList(payload || {}).pipe(
    map((response) => getDashboardListSuccess({
      items: response.response?.items || [],
      total: response.response?.total || 0,
    })),
    catchError((serverResponse) => of(getDashboardListError(getDashboardsPageError(serverResponse, i18n)))),
  )),
);

export const getDashboardEpic = (action$: Observable<Action>) => action$.pipe(
  filter(getDashboardRequest.match),
  mergeMap(({ payload }) => api.getDashboard(payload.slug).pipe(
    mergeMap((response) => {
      const dashboard = response.response;
      const parameterValues = getInitialParameterValues(
        dashboard.parameters || [],
        new URLSearchParams(payload.search || ''),
      );
      return from([
        getDashboardSuccess({ dashboard: { ...dashboard, parameters: dashboard.parameters || [] }, parameterValues }),
        ...dashboard.widgets
          .filter(isLoadableWidget)
          .map((widget) => getWidgetResultRequest({ widgetId: widget.id })),
      ]);
    }),
    catchError((serverResponse) => of(getDashboardError(getDashboardsPageError(serverResponse, i18n)))),
    takeUntil(action$.pipe(filter(leaveDashboard.match))),
  )),
);

const pollResult = (
  action$: Observable<Action>,
  slug: string,
  widgetId: number,
  resultToken: string,
  attempt: number,
  elapsed: number,
): Observable<Action> => {
  const delay = Math.min(POLL_INITIAL_DELAY_MS * (2 ** attempt), POLL_MAX_DELAY_MS);
  if (elapsed + delay > POLL_TIMEOUT_MS) {
    return of(getWidgetResultError({ widgetId, error: { code: POLL_TIMEOUT_ERROR_CODE } }));
  }
  return timer(delay).pipe(
    mergeMap(() => api.pollWidgetResult(slug, resultToken)),
    mergeMap((response) => {
      const result = response.response as WidgetResult;
      if (result.status === 'done') {
        return of(getWidgetResultSuccess({ widgetId, result }));
      }
      return pollResult(action$, slug, widgetId, result.resultToken || resultToken, attempt + 1, elapsed + delay);
    }),
  );
};

/**
 * Loads data of one widget. A new request for the same widget, the Refresh button or leaving
 * the page cancel the previous request and its polling.
 */
export const getWidgetResultEpic = (action$: Observable<Action>, state$: StateObservable<RootState>) => action$.pipe(
  filter(getWidgetResultRequest.match),
  mergeMap(({ payload }) => {
    const { widgetId, refresh } = payload;
    const {
      current, appliedParameterValues, widgetParameterValues,
    } = state$.value.dashboards;
    const widget = current?.widgets.find((item) => item.id === widgetId);
    if (!current || !widget || !isLoadableWidget(widget)) {
      return EMPTY;
    }
    const parameters = getWidgetExecutionParameters(
      current,
      widget,
      appliedParameterValues,
      widgetParameterValues[widgetId],
    );
    const cancel$ = merge(
      action$.pipe(filter((action) => getWidgetResultRequest.match(action) && action.payload.widgetId === widgetId)),
      action$.pipe(filter(refreshDashboard.match)),
      action$.pipe(filter(leaveDashboard.match)),
    );

    return api.getWidgetResult(current.slug, widgetId, parameters, refresh).pipe(
      mergeMap((response) => {
        const result = response.response as WidgetResult;
        if (result.status === 'done') {
          return of(getWidgetResultSuccess({ widgetId, result }));
        }
        return merge(
          of(getWidgetResultPending({ widgetId, resultToken: result.resultToken })),
          pollResult(action$, current.slug, widgetId, result.resultToken, 0, 0),
        );
      }),
      // widget errors are local to the widget: no critical / notification error types here
      rxCatchError((serverResponse) => of(getWidgetResultError({ widgetId, error: toWidgetError(serverResponse) }))),
      takeUntil(cancel$),
    );
  }),
);

/** Applies changed dashboard parameters after a debounce and reloads only the dependent widgets. */
export const setParameterValuesEpic = (action$: Observable<Action>, state$: StateObservable<RootState>) => action$.pipe(
  filter(setParameterValues.match),
  debounceTime(PARAMETERS_DEBOUNCE_MS),
  mergeMap(() => {
    const { current, parameterValues, appliedParameterValues } = state$.value.dashboards;
    if (!current) {
      return EMPTY;
    }
    const changed = getChangedParameterNames(appliedParameterValues, parameterValues);
    if (!changed.length) {
      return EMPTY;
    }
    return from([
      parameterValuesApplied(parameterValues),
      ...getDependentWidgets(current, changed).map((widget) => getWidgetResultRequest({ widgetId: widget.id })),
    ]);
  }),
);

export const setWidgetParameterValuesEpic = (action$: Observable<Action>) => action$.pipe(
  filter(setWidgetParameterValues.match),
  debounceTime(PARAMETERS_DEBOUNCE_MS),
  map(({ payload }) => getWidgetResultRequest({ widgetId: payload.widgetId })),
);

export const refreshDashboardEpic = (action$: Observable<Action>, state$: StateObservable<RootState>) => action$.pipe(
  filter(refreshDashboard.match),
  mergeMap(() => {
    const { current } = state$.value.dashboards;
    return from((current?.widgets || [])
      .filter(isLoadableWidget)
      .map((widget) => getWidgetResultRequest({ widgetId: widget.id, refresh: true })));
  }),
);

export const getParameterOptionsEpic = (
  action$: Observable<Action>,
  state$: StateObservable<RootState>,
) => action$.pipe(
  filter(getParameterOptionsRequest.match),
  mergeMap(({ payload }) => {
    const { current } = state$.value.dashboards;
    if (!current) {
      return EMPTY;
    }
    return api.getParameterOptions(current.slug, payload.name).pipe(
      map((response) => getParameterOptionsSuccess({ name: payload.name, options: response.response || [] })),
      rxCatchError(() => of(getParameterOptionsError({ name: payload.name }))),
      takeUntil(action$.pipe(filter(leaveDashboard.match))),
    );
  }),
);
