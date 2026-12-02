/* eslint-disable @typescript-eslint/no-explicit-any, no-param-reassign */
// Port of viz-lib/src/visualizations/chart/getChartData.ts (Redash v26.3.0, BSD-2-Clause, see NOTICE).
import isNil from 'lodash/isNil';
import isObject from 'lodash/isObject';
import each from 'lodash/each';
import forOwn from 'lodash/forOwn';
import sortBy from 'lodash/sortBy';
import values from 'lodash/values';

export interface ChartSeries {
  name: string;
  type: string;
  data: any[];
}

function addPointToSeries(point: any, seriesCollection: Record<string, ChartSeries>, seriesName: string) {
  if (seriesCollection[seriesName] === undefined) {
    seriesCollection[seriesName] = {
      name: seriesName,
      type: 'column',
      data: [],
    };
  }

  seriesCollection[seriesName].data.push(point);
}

export default function getChartData(data: any[], options: any): ChartSeries[] {
  const series: Record<string, ChartSeries> = {};

  const mappings = options.columnMapping;

  each(data, (row) => {
    let point: any = { $raw: row };
    let seriesName: string | null = null;
    let xValue: any = 0;
    const yValues: Record<string, any> = {};
    let eValue: any = null;
    let sizeValue: any = null;
    let zValue: any = null;

    forOwn(row, (value, definition) => {
      definition = `${definition}`;
      const definitionParts = definition.split('::') || definition.split('__');
      const name = definitionParts[0];
      const type = mappings ? mappings[definition] : definitionParts[1];

      if (type === 'unused') {
        return;
      }

      if (type === 'x') {
        xValue = value;
        point[type] = value;
      }
      if (type === 'y') {
        yValues[name] = value;
        point[type] = value;
      }
      if (type === 'yError') {
        eValue = value;
        point[type] = value;
      }

      if (type === 'series') {
        seriesName = String(value);
      }

      if (type === 'size') {
        point[type] = value;
        sizeValue = value;
      }

      if (type === 'zVal') {
        point[type] = value;
        zValue = value;
      }

      if (type === 'multiFilter' || type === 'multi-filter') {
        seriesName = String(value);
      }
    });

    if (isNil(seriesName)) {
      each(yValues, (yValue, ySeriesName) => {
        point = { x: xValue, y: yValue, $raw: point.$raw };
        if (eValue !== null) {
          point.yError = eValue;
        }

        if (sizeValue !== null) {
          point.size = sizeValue;
        }

        if (zValue !== null) {
          point.zVal = zValue;
        }
        addPointToSeries(point, series, ySeriesName);
      });
    } else {
      addPointToSeries(point, series, seriesName);
    }
  });
  return sortBy(values(series), ({ name }) => {
    const seriesOptions = options.seriesOptions[name];
    if (isObject(seriesOptions)) {
      return (seriesOptions as any).zIndex || 0;
    }
    return 0;
  });
}
