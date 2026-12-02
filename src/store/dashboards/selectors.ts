import { createSelector } from 'reselect';
import type { RootState } from 'store/rootReducer';
import { WidgetResultState } from 'types/dashboard';
import {
  createAsyncActionErrorSelector,
  createAsyncActionIsLoadingSelector,
} from '../asyncAction';
import {
  DashboardsState,
  getDashboardListRequest,
  getDashboardRequest,
} from './slice';

export const selectDashboardsState = (state: RootState): DashboardsState => state.dashboards;

export const selectDashboardList = createSelector(selectDashboardsState, (dashboards) => dashboards.list);
export const selectDashboardListTotal = createSelector(selectDashboardsState, (dashboards) => dashboards.total);
export const selectDashboard = createSelector(selectDashboardsState, (dashboards) => dashboards.current);
export const selectParameterValues = createSelector(
  selectDashboardsState,
  (dashboards) => dashboards.parameterValues,
);
export const selectAppliedParameterValues = createSelector(
  selectDashboardsState,
  (dashboards) => dashboards.appliedParameterValues,
);
export const selectWidgetParameterValues = createSelector(
  selectDashboardsState,
  (dashboards) => dashboards.widgetParameterValues,
);
export const selectWidgetResults = createSelector(selectDashboardsState, (dashboards) => dashboards.widgetResults);
export const selectParameterOptions = createSelector(
  selectDashboardsState,
  (dashboards) => dashboards.parameterOptions,
);

export const selectWidgetResult = (widgetId: number) => createSelector(
  selectWidgetResults,
  (results): WidgetResultState | undefined => results[widgetId],
);

export const selectDashboardListIsLoading = createAsyncActionIsLoadingSelector(getDashboardListRequest.type);
export const selectDashboardListError = createAsyncActionErrorSelector(getDashboardListRequest.type);
export const selectDashboardIsLoading = createAsyncActionIsLoadingSelector(getDashboardRequest.type);
export const selectDashboardError = createAsyncActionErrorSelector(getDashboardRequest.type);
