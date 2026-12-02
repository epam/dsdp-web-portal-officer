/* eslint-disable @typescript-eslint/no-explicit-any, no-param-reassign, no-underscore-dangle */
// Port of viz-lib/src/visualizations/chart/Renderer/initChart.ts (Redash v26.3.0, BSD-2-Clause, see NOTICE).
// Changes: Plotly is injected (dist bundle), click-through links (`enableLink`) are not ported (phase 2),
// resize is observed with the native ResizeObserver.
import isArray from 'lodash/isArray';
import isObject from 'lodash/isObject';
import isString from 'lodash/isString';
import isFunction from 'lodash/isFunction';
import startsWith from 'lodash/startsWith';
import reduce from 'lodash/reduce';
import merge from 'lodash/merge';
import map from 'lodash/map';
import each from 'lodash/each';
import prepareData from './plotly/prepareData';
import prepareLayout from './plotly/prepareLayout';
import updateData from './plotly/updateData';
import updateAxes from './plotly/updateAxes';
import updateChartSize from './plotly/updateChartSize';
import type { ChartSeries } from './getChartData';

export interface PlotlyApi {
  newPlot(element: HTMLElement, data: any[], layout?: any, config?: any): Promise<any>;
  relayout(element: HTMLElement, update: any): Promise<any>;
  purge(element: HTMLElement): void;
}

export interface InitChartOptions {
  hidePlotlyModeBar?: boolean;
  locale?: string;
}

function createErrorHandler(errorHandler: (error: unknown) => void) {
  return (error: unknown) => {
    // This error happens only when chart width is 20px and looks that
    // it's safe to just ignore it: 1px less or more and chart will get fixed.
    if (isString(error) && startsWith(error, 'ax.dtick error')) {
      return;
    }
    errorHandler(error);
  };
}

// This utility is intended to reduce amount of plot updates when multiple Plotly.relayout
// calls needed in order to compute/update the plot.
// `.append()` method takes an array of two element: first one is a object with updates for layout,
// and second is an optional function that will be called when plot is updated. That function may
// return an array with same structure if further updates needed.
// `.process()` merges all updates into a single object and calls `Plotly.relayout()`. After that
// it calls all callbacks, collects their return values and does another loop if needed.
function initPlotUpdater(Plotly: PlotlyApi) {
  let actions: any[] = [];

  const updater = {
    append(action: any) {
      if (isArray(action) && isObject(action[0])) {
        actions.push(action);
      }
      return updater;
    },
    process(plotlyElement: HTMLElement): Promise<void> {
      if (actions.length > 0) {
        const updates = reduce(actions, (result, action) => merge(result, action[0]), {});
        const handlers = map(actions, (action) => (isFunction(action[1]) ? action[1] : () => null));
        actions = [];
        return Plotly.relayout(plotlyElement, updates).then(() => {
          each(handlers, (handler) => updater.append(handler()));
          return updater.process(plotlyElement);
        });
      }
      return Promise.resolve();
    },
  };

  return updater;
}

export default function initChart(
  Plotly: PlotlyApi,
  container: any,
  options: any,
  data: ChartSeries[],
  additionalOptions: InitChartOptions,
  onError: (error: unknown) => void,
) {
  const handleError = createErrorHandler(onError);

  const plotlyOptions: Record<string, unknown> = {
    showLink: false,
    displaylogo: false,
    responsive: false,
  };

  if (additionalOptions.hidePlotlyModeBar) {
    plotlyOptions.displayModeBar = false;
  }
  if (additionalOptions.locale) {
    plotlyOptions.locale = additionalOptions.locale;
  }

  const plotlyData = prepareData(data, options);
  const plotlyLayout = prepareLayout(container, options, plotlyData);

  let isDestroyed = false;

  const updater = initPlotUpdater(Plotly);

  function createSafeFunction<T extends (...args: any[]) => any>(fn: T) {
    return (...args: Parameters<T>): ReturnType<T> | undefined => {
      if (!isDestroyed) {
        try {
          return fn(...args);
        } catch (error) {
          handleError(error);
        }
      }
      return undefined;
    };
  }

  let unwatchResize = () => {};

  const promise = Promise.resolve()
    .then(() => Plotly.newPlot(container, plotlyData, plotlyLayout, plotlyOptions))
    .then(
      createSafeFunction(() => updater
        .append(updateAxes(container, plotlyData, plotlyLayout, options))
        .append(updateChartSize(container, plotlyLayout, options))
        .process(container)),
    )
    .then(
      createSafeFunction(() => {
        container.on(
          'plotly_restyle',
          createSafeFunction((updates: any) => {
            // This event is triggered if some plotly data/layout has changed.
            // We need to catch only changes of traces visibility to update stacking
            if (isArray(updates) && isObject(updates[0]) && (updates[0] as any).visible) {
              updateData(plotlyData, options);
              updater.append(updateAxes(container, plotlyData, plotlyLayout, options)).process(container);
            }
          }),
        );

        if (typeof ResizeObserver !== 'undefined') {
          const observer = new ResizeObserver(createSafeFunction(() => {
            updater.append(updateChartSize(container, plotlyLayout, options)).process(container);
          }));
          observer.observe(container);
          unwatchResize = () => observer.disconnect();
        }
      }),
    )
    .catch(handleError);

  const result: {
    initialized: Promise<unknown>,
    setZoomEnabled: (allowZoom: boolean) => Promise<unknown> | undefined,
    destroy: () => void,
  } = {
    initialized: promise.then(() => result),
    setZoomEnabled: createSafeFunction((allowZoom: boolean) => {
      const layoutUpdates = { dragmode: allowZoom ? 'zoom' : false };
      return Plotly.relayout(container, layoutUpdates);
    }),
    destroy: createSafeFunction(() => {
      isDestroyed = true;
      if (isFunction(container.removeAllListeners)) {
        container.removeAllListeners('plotly_restyle');
      }
      unwatchResize();
      delete container.__previousSize; // added by `updateChartSize`
      Plotly.purge(container);
    }),
  };

  return result;
}
