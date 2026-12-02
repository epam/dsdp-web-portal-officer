/* eslint-disable @typescript-eslint/no-explicit-any, no-param-reassign */
// Port of viz-lib/src/visualizations/chart/getOptions.ts (Redash v26.3.0, BSD-2-Clause, see NOTICE).
import merge from 'lodash/merge';
import { visualizationsSettings } from '../settings';

const DEFAULT_OPTIONS = {
  globalSeriesType: 'column',
  sortX: true,
  legend: { enabled: true, placement: 'auto', traceorder: 'normal' },
  xAxis: { type: '-', labels: { enabled: true } },
  yAxis: [{ type: 'linear' }, { type: 'linear', opposite: true }],
  alignYAxesAtZero: false,
  error_y: { type: 'data', visible: true },
  series: { stacking: null, error_y: { type: 'data', visible: true } },
  seriesOptions: {},
  valuesOptions: {},
  columnMapping: {},
  direction: { type: 'counterclockwise' },
  sizemode: 'diameter',
  coefficient: 1,
  piesort: true,
  color_scheme: 'Redash',
  lineShape: 'linear',

  // showDataLabels: false, // depends on chart type
  numberFormat: '0,0[.]00000',
  percentFormat: '0[.]00%',
  // dateTimeFormat: 'DD/MM/YYYY HH:mm', // will be set from visualizationsSettings
  textFormat: '', // default: combination of {{ @@yPercent }} ({{ @@y }} ± {{ @@yError }})

  enableLink: false,
  linkOpenNewTab: true,
  linkFormat: '', // template like a textFormat

  missingValuesAsZero: true,
};

export default function getOptions(options: any) {
  const result = merge(
    {},
    DEFAULT_OPTIONS,
    {
      showDataLabels: options.globalSeriesType === 'pie',
      dateTimeFormat: visualizationsSettings.dateTimeFormat,
    },
    options,
  );

  // Backward compatibility
  if (['normal', 'percent'].indexOf(result.series.stacking) >= 0) {
    result.series.percentValues = result.series.stacking === 'percent';
    result.series.stacking = 'stack';
  }

  return result;
}
