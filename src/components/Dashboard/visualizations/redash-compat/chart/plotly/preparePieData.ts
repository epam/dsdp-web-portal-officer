/* eslint-disable @typescript-eslint/no-explicit-any, no-param-reassign */
// Port of viz-lib/src/visualizations/chart/plotly/preparePieData.ts (Redash v26.3.0, BSD-2-Clause, see NOTICE).
import isString from 'lodash/isString';
import each from 'lodash/each';
import extend from 'lodash/extend';
import includes from 'lodash/includes';
import map from 'lodash/map';
import reduce from 'lodash/reduce';
import range from 'lodash/range';
import chooseTextColorForBackground from '../../lib/chooseTextColorForBackground';
import { AllColorPaletteArrays, ColorPaletteTypes } from '../../ColorPalette';

import { cleanNumber, normalizeValue } from './utils';

/**
 * Replacement of `d3.scale.ordinal()` (d3 v3): maps domain values to the range in order of first use;
 * values that are not in the domain are added to it, the range is cycled.
 */
function ordinalScale(domainValues: any[], rangeValues: any[]) {
  const index = new Map<any, number>();
  domainValues.forEach((value) => {
    if (!index.has(value)) {
      index.set(value, index.size);
    }
  });
  return (value: any) => {
    if (!index.has(value)) {
      index.set(value, index.size);
    }
    return rangeValues[(index.get(value) as number) % rangeValues.length];
  };
}

export function getPieDimensions(series: any) {
  const rows = series.length > 2 ? 2 : 1;
  const cellsInRow = Math.ceil(series.length / rows);
  const cellWidth = 1 / cellsInRow;
  const cellHeight = 1 / rows;
  const xPadding = 0.02;
  const yPadding = 0.1;

  return {
    rows, cellsInRow, cellWidth, cellHeight, xPadding, yPadding,
  };
}

function getPieHoverInfoPattern(options: any) {
  const hasX = /{{\s*@@x\s*}}/.test(options.textFormat);
  let result = 'text';
  if (!hasX) result += '+label';
  return result;
}

function prepareSeries(series: any, options: any, additionalOptions: any) {
  const {
    cellWidth,
    cellHeight,
    xPadding,
    yPadding,
    cellsInRow,
    hasX,
    index,
    hoverInfoPattern,
    getValueColor,
  } = additionalOptions;
  const seriesOptions = extend({ type: options.globalSeriesType, yAxis: 0 }, options.seriesOptions[series.name]);

  const xPosition = (index % cellsInRow) * cellWidth;
  const yPosition = Math.floor(index / cellsInRow) * cellHeight;

  const labelsValuesMap = new Map();

  const sourceData = new Map();
  const seriesTotal = reduce(
    series.data,
    (result, row) => {
      const y = cleanNumber(row.y);
      return result + Math.abs(y);
    },
    0,
  );
  each(series.data, (row) => {
    const x = hasX ? normalizeValue(row.x, options.xAxis.type) : `Slice ${index}`;
    const y = cleanNumber(row.y);

    if (labelsValuesMap.has(x)) {
      labelsValuesMap.set(x, labelsValuesMap.get(x) + y);
    } else {
      labelsValuesMap.set(x, y);
    }
    const aggregatedY = labelsValuesMap.get(x);

    sourceData.set(x, {
      x,
      y: aggregatedY,
      yPercent: (aggregatedY / seriesTotal) * 100,
      row,
    });
  });

  const markerColors = map(Array.from(sourceData.values()), (data) => getValueColor(data.row.x));
  const textColors = map(markerColors, (c) => chooseTextColorForBackground(c));

  const labels = Array.from(labelsValuesMap.keys());
  const values = Array.from(labelsValuesMap.values());

  return {
    visible: true,
    values,
    labels,
    type: 'pie',
    hole: 0.4,
    marker: {
      colors: markerColors,
    },
    hoverinfo: hoverInfoPattern,
    text: [],
    textinfo: options.showDataLabels ? 'percent' : 'none',
    textposition: 'inside',
    textfont: {
      color: textColors,
    },
    name: seriesOptions.name || series.name,
    direction: options.direction.type,
    domain: {
      x: [xPosition, xPosition + cellWidth - xPadding],
      y: [yPosition, yPosition + cellHeight - yPadding],
    },
    sourceData,
    sort: options.piesort,
    color_scheme: options.color_scheme,
  };
}

export default function preparePieData(seriesList: any, options: any) {
  const palette = AllColorPaletteArrays[options.color_scheme];
  const valuesColors: Record<string, any> = {};
  let getDefaultColor: (value: any) => any;

  if (typeof (seriesList[0]) !== 'undefined' && ColorPaletteTypes[options.color_scheme] === 'continuous') {
    const uniqueXValues = Array.from(new Set(seriesList[0].data.map((d: any) => d.x)));
    const step = (palette.length - 1) / (uniqueXValues.length - 1 || 1);
    const colorIndices = range(uniqueXValues.length).map((i) => Math.round(step * i));
    getDefaultColor = ordinalScale(uniqueXValues, colorIndices.map((index) => palette[index]));
  } else {
    getDefaultColor = ordinalScale([], palette);
  }

  each(options.valuesOptions, (item, key) => {
    if (isString(item.color) && item.color !== '') {
      valuesColors[key] = item.color;
    }
  });

  const additionalOptions = {
    ...getPieDimensions(seriesList),
    hasX: includes(options.columnMapping, 'x'),
    hoverInfoPattern: getPieHoverInfoPattern(options),
    getValueColor: (v: any) => valuesColors[v] || getDefaultColor(v),
  };

  return map(seriesList, (series, index) => prepareSeries(series, options, { ...additionalOptions, index }));
}
