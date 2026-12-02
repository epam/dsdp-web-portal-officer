// Port of viz-lib/src/visualizations/chart/getChartData.test.ts (Redash v26.3.0, BSD-2-Clause, see NOTICE).
import { describe, test, expect } from 'vitest';
import loadFixture from './fixtures';
import getChartData from '../chart/getChartData';

const load = (name: string) => loadFixture(`getChartData/${name}`);

describe('Visualizations', () => {
  describe('Chart', () => {
    describe('getChartData', () => {
      test.each([
        ['Single series', 'single-series'],
        ['Multiple series: multiple Y mappings', 'multiple-series-multiple-y'],
        ['Multiple series: grouped', 'multiple-series-grouped'],
        ['Multiple series: sorted', 'multiple-series-sorted'],
      ])('%s', (_title, name) => {
        const { input, output } = load(name);
        const data = getChartData(input.data, input.options);
        expect(data).toEqual(output.data);
      });
    });
  });
});
