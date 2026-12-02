// Static index of the Redash fixtures (copied from viz-lib v26.3.0, see ../../NOTICE).
/* eslint-disable import/extensions, camelcase */
import getChartData_multiple_series_grouped from './getChartData/multiple-series-grouped.json';
import getChartData_multiple_series_multiple_y from './getChartData/multiple-series-multiple-y.json';
import getChartData_multiple_series_sorted from './getChartData/multiple-series-sorted.json';
import getChartData_single_series from './getChartData/single-series.json';
import prepareData_bar_default from './prepareData/bar/default.json';
import prepareData_bar_normalized from './prepareData/bar/normalized.json';
import prepareData_bar_stacked from './prepareData/bar/stacked.json';
import prepareData_box_default from './prepareData/box/default.json';
import prepareData_box_with_points from './prepareData/box/with-points.json';
import prepareData_bubble_default from './prepareData/bubble/default.json';
import prepareData_line_area_default from './prepareData/line-area/default.json';
import prepareData_line_area_keep_missing_values from './prepareData/line-area/keep-missing-values.json';
import prepareData_line_area_missing_values_0 from './prepareData/line-area/missing-values-0.json';
import prepareData_line_area_normalized_stacked from './prepareData/line-area/normalized-stacked.json';
import prepareData_line_area_normalized from './prepareData/line-area/normalized.json';
import prepareData_line_area_stacked from './prepareData/line-area/stacked.json';
import prepareData_pie_custom_tooltip from './prepareData/pie/custom-tooltip.json';
import prepareData_pie_default from './prepareData/pie/default.json';
import prepareData_pie_without_labels from './prepareData/pie/without-labels.json';
import prepareData_pie_without_x from './prepareData/pie/without-x.json';
import prepareData_scatter_default from './prepareData/scatter/default.json';
import prepareData_scatter_without_labels from './prepareData/scatter/without-labels.json';
import prepareLayout_box_single_axis from './prepareLayout/box-single-axis.json';
import prepareLayout_box_with_second_axis from './prepareLayout/box-with-second-axis.json';
import prepareLayout_default_single_axis from './prepareLayout/default-single-axis.json';
import prepareLayout_default_with_second_axis from './prepareLayout/default-with-second-axis.json';
import prepareLayout_default_with_stacking from './prepareLayout/default-with-stacking.json';
import prepareLayout_default_without_legend from './prepareLayout/default-without-legend.json';
import prepareLayout_pie_multiple_series from './prepareLayout/pie-multiple-series.json';
import prepareLayout_pie_without_annotations from './prepareLayout/pie-without-annotations.json';
import prepareLayout_pie from './prepareLayout/pie.json';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fixtures: Record<string, any> = {
  'getChartData/multiple-series-grouped': getChartData_multiple_series_grouped,
  'getChartData/multiple-series-multiple-y': getChartData_multiple_series_multiple_y,
  'getChartData/multiple-series-sorted': getChartData_multiple_series_sorted,
  'getChartData/single-series': getChartData_single_series,
  'prepareData/bar/default': prepareData_bar_default,
  'prepareData/bar/normalized': prepareData_bar_normalized,
  'prepareData/bar/stacked': prepareData_bar_stacked,
  'prepareData/box/default': prepareData_box_default,
  'prepareData/box/with-points': prepareData_box_with_points,
  'prepareData/bubble/default': prepareData_bubble_default,
  'prepareData/line-area/default': prepareData_line_area_default,
  'prepareData/line-area/keep-missing-values': prepareData_line_area_keep_missing_values,
  'prepareData/line-area/missing-values-0': prepareData_line_area_missing_values_0,
  'prepareData/line-area/normalized-stacked': prepareData_line_area_normalized_stacked,
  'prepareData/line-area/normalized': prepareData_line_area_normalized,
  'prepareData/line-area/stacked': prepareData_line_area_stacked,
  'prepareData/pie/custom-tooltip': prepareData_pie_custom_tooltip,
  'prepareData/pie/default': prepareData_pie_default,
  'prepareData/pie/without-labels': prepareData_pie_without_labels,
  'prepareData/pie/without-x': prepareData_pie_without_x,
  'prepareData/scatter/default': prepareData_scatter_default,
  'prepareData/scatter/without-labels': prepareData_scatter_without_labels,
  'prepareLayout/box-single-axis': prepareLayout_box_single_axis,
  'prepareLayout/box-with-second-axis': prepareLayout_box_with_second_axis,
  'prepareLayout/default-single-axis': prepareLayout_default_single_axis,
  'prepareLayout/default-with-second-axis': prepareLayout_default_with_second_axis,
  'prepareLayout/default-with-stacking': prepareLayout_default_with_stacking,
  'prepareLayout/default-without-legend': prepareLayout_default_without_legend,
  'prepareLayout/pie-multiple-series': prepareLayout_pie_multiple_series,
  'prepareLayout/pie-without-annotations': prepareLayout_pie_without_annotations,
  'prepareLayout/pie': prepareLayout_pie,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function loadFixture(name: string): any {
  if (!fixtures[name]) {
    throw new Error(`Unknown fixture: ${name}`);
  }
  return fixtures[name];
}
