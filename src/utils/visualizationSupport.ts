import { Widget, WidgetVisualization } from 'types/dashboard';

/** `CHART` subtypes that the portal renders (plotly.js basic bundle: scatter, bar, pie traces). */
export const SUPPORTED_CHART_TYPES = ['line', 'area', 'column', 'scatter', 'bubble', 'pie'];

/** Support matrix of the design (§7.5.4): TABLE, COUNTER and the CHART subtypes above. */
export function isVisualizationSupported(visualization?: WidgetVisualization): boolean {
  if (!visualization) {
    return false;
  }
  switch (visualization.type) {
    case 'TABLE':
    case 'COUNTER':
      return true;
    case 'CHART':
      return SUPPORTED_CHART_TYPES.includes(visualization.options?.globalSeriesType || 'column');
    default:
      return false;
  }
}

/** The BFF marks unsupported widgets with `supported: false`; the client applies the same matrix as a safeguard. */
export function isWidgetSupported(widget: Widget): boolean {
  return widget.supported !== false && isVisualizationSupported(widget.visualization);
}
