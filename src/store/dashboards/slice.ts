import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ErrorInfo } from '#shared/types/common';
import {
  Dashboard,
  DashboardListQuery,
  DashboardSummary,
  ParameterOption,
  ParameterValues,
  WidgetErrorInfo,
  WidgetResultDone,
  WidgetResultState,
  WidgetResultStatus,
} from 'types/dashboard';

const ACTION_PREFIX = 'dashboards';

export interface DashboardsState {
  list: DashboardSummary[];
  total: number;
  current: Dashboard | null;
  /** Values shown in the parameters panel. */
  parameterValues: ParameterValues;
  /** Values the widget results were requested with (after "Apply" and debounce). */
  appliedParameterValues: ParameterValues;
  widgetParameterValues: Record<number, ParameterValues>;
  widgetResults: Record<number, WidgetResultState>;
  parameterOptions: Record<string, ParameterOption[]>;
}

export const initialState: DashboardsState = {
  list: [],
  total: 0,
  current: null,
  parameterValues: {},
  appliedParameterValues: {},
  widgetParameterValues: {},
  widgetResults: {},
  parameterOptions: {},
};

export const getDashboardListRequest = createAction<DashboardListQuery | undefined>(
  `${ACTION_PREFIX}/getDashboardListRequest`,
);
export const getDashboardListError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getDashboardListError`);

export const getDashboardRequest = createAction<{ slug: string, search?: string }>(
  `${ACTION_PREFIX}/getDashboardRequest`,
);
export const getDashboardError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getDashboardError`);

export const getWidgetResultRequest = createAction<{ widgetId: number, refresh?: boolean }>(
  `${ACTION_PREFIX}/getWidgetResultRequest`,
);
export const getWidgetResultError = createAction<{ widgetId: number, error: WidgetErrorInfo }>(
  `${ACTION_PREFIX}/getWidgetResultError`,
);

export const getParameterOptionsRequest = createAction<{ name: string }>(
  `${ACTION_PREFIX}/getParameterOptionsRequest`,
);
export const getParameterOptionsError = createAction<{ name: string }>(
  `${ACTION_PREFIX}/getParameterOptionsError`,
);

/** Reloads all widgets bypassing the Redash result cache. */
export const refreshDashboard = createAction(`${ACTION_PREFIX}/refreshDashboard`);

const DashboardsSlice = createSlice({
  name: ACTION_PREFIX,
  initialState,
  reducers: {
    getDashboardListSuccess(state, action: PayloadAction<{ items: DashboardSummary[], total: number }>) {
      return {
        ...state,
        list: action.payload.items,
        total: action.payload.total,
      };
    },
    getDashboardSuccess(state, action: PayloadAction<{ dashboard: Dashboard, parameterValues: ParameterValues }>) {
      const { dashboard, parameterValues } = action.payload;
      return {
        ...state,
        current: dashboard,
        parameterValues,
        appliedParameterValues: parameterValues,
        widgetParameterValues: {},
        widgetResults: {},
        parameterOptions: {},
      };
    },
    setParameterValues(state, action: PayloadAction<ParameterValues>) {
      return {
        ...state,
        parameterValues: { ...state.parameterValues, ...action.payload },
      };
    },
    parameterValuesApplied(state, action: PayloadAction<ParameterValues>) {
      return {
        ...state,
        appliedParameterValues: action.payload,
      };
    },
    setWidgetParameterValues(state, action: PayloadAction<{ widgetId: number, values: ParameterValues }>) {
      const { widgetId, values } = action.payload;
      return {
        ...state,
        widgetParameterValues: {
          ...state.widgetParameterValues,
          [widgetId]: { ...state.widgetParameterValues[widgetId], ...values },
        },
      };
    },
    getWidgetResultSuccess(state, action: PayloadAction<{ widgetId: number, result: WidgetResultDone }>) {
      const { widgetId, result } = action.payload;
      return {
        ...state,
        widgetResults: {
          ...state.widgetResults,
          [widgetId]: { status: WidgetResultStatus.done, data: result, retrievedAt: result.retrievedAt },
        },
      };
    },
    getWidgetResultPending(state, action: PayloadAction<{ widgetId: number, resultToken: string }>) {
      const { widgetId } = action.payload;
      return {
        ...state,
        widgetResults: {
          ...state.widgetResults,
          [widgetId]: { ...state.widgetResults[widgetId], status: WidgetResultStatus.pending },
        },
      };
    },
    getParameterOptionsSuccess(state, action: PayloadAction<{ name: string, options: ParameterOption[] }>) {
      const { name, options } = action.payload;
      return {
        ...state,
        parameterOptions: { ...state.parameterOptions, [name]: options },
      };
    },
    leaveDashboard(state) {
      return {
        ...state,
        current: null,
        parameterValues: {},
        appliedParameterValues: {},
        widgetParameterValues: {},
        widgetResults: {},
        parameterOptions: {},
      };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getWidgetResultRequest, (state, action) => {
      const { widgetId } = action.payload;
      return {
        ...state,
        widgetResults: {
          ...state.widgetResults,
          // keep the previous data visible while the new result is loading
          [widgetId]: { ...state.widgetResults[widgetId], status: WidgetResultStatus.loading, error: undefined },
        },
      };
    });
    builder.addCase(getWidgetResultError, (state, action) => {
      const { widgetId, error } = action.payload;
      return {
        ...state,
        widgetResults: {
          ...state.widgetResults,
          [widgetId]: { ...state.widgetResults[widgetId], status: WidgetResultStatus.error, error },
        },
      };
    });
  },
});

export const {
  getDashboardListSuccess,
  getDashboardSuccess,
  setParameterValues,
  parameterValuesApplied,
  setWidgetParameterValues,
  getWidgetResultSuccess,
  getWidgetResultPending,
  getParameterOptionsSuccess,
  leaveDashboard,
} = DashboardsSlice.actions;

export default DashboardsSlice.reducer;
