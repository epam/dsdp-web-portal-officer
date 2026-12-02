/* eslint-disable @typescript-eslint/no-explicit-any, no-param-reassign */
// Port of viz-lib/src/visualizations/chart/plotly/utils.ts (Redash v26.3.0, BSD-2-Clause, see NOTICE).
// `moment` is replaced with luxon (see lib/dateTime.ts).
import isUndefined from 'lodash/isUndefined';
import { DateTime } from 'luxon';
import plotlyCleanNumber from './cleanNumber';
import { formatDateTime, toDateTime } from '../../lib/dateTime';

export function cleanNumber(value: any): any {
  return isUndefined(value) ? value : plotlyCleanNumber(value);
}

export function getSeriesAxis(series: any, options: any) {
  const seriesOptions = options.seriesOptions[series.name] || { type: options.globalSeriesType };
  if (seriesOptions.yAxis === 1 && (!options.series.stacking || seriesOptions.type === 'line')) {
    return 'y2';
  }
  return 'y';
}

export function normalizeValue(value: any, axisType: any, dateTimeFormat = 'YYYY-MM-DD HH:mm:ss') {
  if (axisType === 'datetime') {
    const parsed = toDateTime(value, true);
    if (parsed.isValid) {
      value = parsed;
    }
  }
  if (DateTime.isDateTime(value)) {
    return formatDateTime(value, dateTimeFormat);
  }
  return value;
}
