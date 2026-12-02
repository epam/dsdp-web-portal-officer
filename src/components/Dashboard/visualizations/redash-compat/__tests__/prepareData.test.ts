// Port of viz-lib/src/visualizations/chart/plotly/prepareData.test.ts (Redash v26.3.0, BSD-2-Clause, see NOTICE).
// Heatmap cases are not ported: heatmap is not supported in the portal.
import { describe, test, expect } from 'vitest';
import loadFixture from './fixtures';
import prepareData from '../chart/plotly/prepareData';

const load = (name: string) => loadFixture(`prepareData/${name}`);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function cleanSeries(series: any[]) {
  return series.map(({ sourceData, ...rest }) => rest);
}

describe('Visualizations', () => {
  describe('Chart', () => {
    describe('prepareData', () => {
      test.each([
        ['pie: default', 'pie/default'],
        ['pie: without X mapped', 'pie/without-x'],
        ['pie: without labels', 'pie/without-labels'],
        ['pie: custom tooltip', 'pie/custom-tooltip'],
        ['bar (column): default', 'bar/default'],
        ['bar (column): stacked', 'bar/stacked'],
        ['bar (column): normalized values', 'bar/normalized'],
        ['lines & area: default', 'line-area/default'],
        ['lines & area: stacked', 'line-area/stacked'],
        ['lines & area: normalized values', 'line-area/normalized'],
        ['lines & area: stacked & normalized values', 'line-area/normalized-stacked'],
        ['lines & area: keep missing values', 'line-area/keep-missing-values'],
        ['lines & area: convert missing values to 0', 'line-area/missing-values-0'],
        ['scatter: default', 'scatter/default'],
        ['scatter: without labels', 'scatter/without-labels'],
        ['bubble: default', 'bubble/default'],
        ['box: default', 'box/default'],
        ['box: with points', 'box/with-points'],
      ])('%s', (_title, name) => {
        const { input, output } = load(name);
        const series = cleanSeries(prepareData(input.data, input.options));
        expect(series).toEqual(output.series);
      });
    });
  });
});
