// Port of viz-lib/src/visualizations/chart/plotly/prepareData.ts (Redash v26.3.0, BSD-2-Clause, see NOTICE).
// Heatmap is not supported in the portal, so `prepareHeatmapData` is not ported.
import preparePieData from './preparePieData';
import prepareDefaultData from './prepareDefaultData';
import updateData from './updateData';
import type { ChartSeries } from '../getChartData';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function prepareData(seriesList: ChartSeries[], options: any) {
  switch (options.globalSeriesType) {
    case 'pie':
      return updateData(preparePieData(seriesList, options), options);
    default:
      return updateData(prepareDefaultData(seriesList, options), options);
  }
}
