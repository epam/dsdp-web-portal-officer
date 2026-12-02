import isNil from 'lodash/isNil';
import isPlainObject from 'lodash/isPlainObject';
import {
  Dashboard,
  DashboardParameter,
  DateRangeValue,
  ParameterValue,
  ParameterValues,
  Widget,
} from 'types/dashboard';
import { isWidgetSupported } from './visualizationSupport';
import { toExecutionValues } from './dynamicDates';

/** Query string prefix of dashboard parameters, the same as in Redash (`?p_<name>=`). */
export const PARAMETER_QUERY_PREFIX = 'p_';

const RANGE_SEPARATOR = '--';

export const RANGE_PARAMETER_TYPES = ['date-range', 'datetime-range', 'datetime-range-with-seconds'];

export const isRangeParameter = (parameter: Pick<DashboardParameter, 'type'>) => (
  RANGE_PARAMETER_TYPES.includes(parameter.type)
);

export const isDynamicDateValue = (value: unknown): boolean => (
  typeof value === 'string' && value.startsWith('d_')
);

const isDateRangeValue = (value: unknown): value is DateRangeValue => (
  isPlainObject(value) && typeof (value as DateRangeValue).start === 'string'
  && typeof (value as DateRangeValue).end === 'string'
);

/**
 * Serializes a parameter value for a URL query string, following Redash conventions:
 * scalars as is, date ranges as `start--end`, multi-values as a JSON array.
 */
export const serializeParameterValue = (value: ParameterValue): string | null => {
  if (isNil(value)) {
    return null;
  }
  if (Array.isArray(value)) {
    return JSON.stringify(value);
  }
  if (isDateRangeValue(value)) {
    return `${value.start}${RANGE_SEPARATOR}${value.end}`;
  }
  return String(value);
};

export const parseParameterValue = (parameter: DashboardParameter, raw: string): ParameterValue => {
  if (isRangeParameter(parameter) && !isDynamicDateValue(raw)) {
    const [start, end] = raw.split(RANGE_SEPARATOR);
    return start && end ? { start, end } : null;
  }
  if (parameter.multi) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(String);
      }
    } catch {
      // not a JSON array: treat as a single value
    }
    return [raw];
  }
  if (parameter.type === 'number') {
    const numeric = Number(raw);
    return raw !== '' && Number.isFinite(numeric) ? numeric : null;
  }
  return raw;
};

/** Default values of dashboard parameters, overridden by `p_<name>` values from the URL. */
export const getInitialParameterValues = (
  parameters: DashboardParameter[],
  search: URLSearchParams,
): ParameterValues => parameters.reduce<ParameterValues>((values, parameter) => {
  const raw = search.get(`${PARAMETER_QUERY_PREFIX}${parameter.name}`);
  return {
    ...values,
    [parameter.name]: raw !== null ? parseParameterValue(parameter, raw) : (parameter.value ?? null),
  };
}, {});

/** Returns the query string with the `p_*` entries replaced by the given values. */
export const buildParametersSearch = (current: URLSearchParams, values: ParameterValues): URLSearchParams => {
  const next = new URLSearchParams();
  current.forEach((value, key) => {
    if (!key.startsWith(PARAMETER_QUERY_PREFIX)) {
      next.append(key, value);
    }
  });
  Object.entries(values).forEach(([name, value]) => {
    const serialized = serializeParameterValue(value);
    if (serialized !== null) {
      next.set(`${PARAMETER_QUERY_PREFIX}${name}`, serialized);
    }
  });
  return next;
};

const getMappedNames = (widget: Widget, type: 'dashboard' | 'widget') => Object.entries(widget.parameterMapping || {})
  .filter(([, mappingType]) => mappingType === type)
  .map(([name]) => name);

/**
 * Parameters sent to the BFF for a widget: values of `dashboard`-mapped parameters from the dashboard
 * and values of `widget`-level parameters from the widget itself. `static` mappings are resolved
 * by the BFF from the Redash definition. A widget without a mapping receives all dashboard values.
 */
export const getWidgetParameters = (
  widget: Widget,
  dashboardValues: ParameterValues,
  widgetValues: ParameterValues = {},
): ParameterValues => {
  if (!widget.parameterMapping) {
    return { ...dashboardValues };
  }
  const result: ParameterValues = {};
  getMappedNames(widget, 'dashboard').forEach((name) => {
    if (name in dashboardValues) {
      result[name] = dashboardValues[name];
    }
  });
  getMappedNames(widget, 'widget').forEach((name) => {
    const definition = widget.parameters?.find((parameter) => parameter.name === name);
    result[name] = widgetValues[name] ?? definition?.value ?? null;
  });
  return result;
};

export function isLoadableWidget(widget: Widget): boolean {
  return widget.kind === 'visualization' && isWidgetSupported(widget);
}

/** Widgets whose data depends on at least one of the changed dashboard parameters. */
export const getDependentWidgets = (dashboard: Dashboard, changed: string[]): Widget[] => (
  dashboard.widgets.filter((widget) => isLoadableWidget(widget) && (
    !widget.parameterMapping
      ? changed.length > 0 && dashboard.parameters.length > 0
      : getMappedNames(widget, 'dashboard').some((name) => changed.includes(name))
  ))
);

export const getChangedParameterNames = (previous: ParameterValues, next: ParameterValues): string[] => (
  Object.keys({ ...previous, ...next })
    .filter((name) => serializeParameterValue(previous[name] ?? null) !== serializeParameterValue(next[name] ?? null))
);

/** Splits Redash `enumOptions` (newline-separated string) into a list of options. */
export const getEnumOptions = (parameter: DashboardParameter): string[] => {
  if (Array.isArray(parameter.enumOptions)) {
    return parameter.enumOptions;
  }
  return (parameter.enumOptions || '').split('\n').map((option) => option.trim()).filter(Boolean);
};

/** Parameters of a widget as sent to the BFF (results and export): mapped values with dynamic dates resolved. */
export const getWidgetExecutionParameters = (
  dashboard: Dashboard,
  widget: Widget,
  dashboardValues: ParameterValues,
  widgetValues: ParameterValues = {},
): ParameterValues => toExecutionValues(
  [...dashboard.parameters, ...(widget.parameters || [])],
  getWidgetParameters(widget, dashboardValues, widgetValues),
);
