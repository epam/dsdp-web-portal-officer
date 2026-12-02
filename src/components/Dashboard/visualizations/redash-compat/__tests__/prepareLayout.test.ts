// Port of viz-lib/src/visualizations/chart/plotly/prepareLayout.test.ts (Redash v26.3.0, BSD-2-Clause, see NOTICE).
import { describe, test, expect } from 'vitest';
import loadFixture from './fixtures';
import getOptions from '../chart/getOptions';
import prepareLayout from '../chart/plotly/prepareLayout';

const load = (name: string) => loadFixture(`prepareLayout/${name}`);

const fakeElement = { offsetWidth: 400, offsetHeight: 300 };

describe('Visualizations', () => {
  describe('Chart', () => {
    describe('prepareLayout', () => {
      test.each([
        ['Pie', 'pie'],
        ['Pie without annotations', 'pie-without-annotations'],
        ['Pie with multiple series', 'pie-multiple-series'],
        ['Box with single Y axis', 'box-single-axis'],
        ['Box with second Y axis', 'box-with-second-axis'],
        ['Default with single Y axis', 'default-single-axis'],
        ['Default with second Y axis', 'default-with-second-axis'],
        ['Default without legend', 'default-without-legend'],
        ['Default with stacking', 'default-with-stacking'],
      ])('%s', (_title, name) => {
        const { input, output } = load(name);
        const layout = prepareLayout(fakeElement, getOptions(input.options), input.series);
        expect(layout).toEqual(output.layout);
      });
    });
  });
});
