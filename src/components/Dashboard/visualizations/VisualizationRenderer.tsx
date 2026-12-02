import React from 'react';
import { WidgetResultDone, WidgetVisualization } from 'types/dashboard';
import { isVisualizationSupported } from 'utils/visualizationSupport';
import ChartVisualization from './ChartVisualization';
import TableVisualization from './TableVisualization';
import CounterVisualization from './CounterVisualization';

export interface VisualizationRendererProps {
  visualization: WidgetVisualization;
  data: WidgetResultDone;
  language: string;
  onError: (error: unknown) => void;
  unsupportedPlaceholder: React.ReactNode;
}

export default function VisualizationRenderer({
  visualization, data, language, onError, unsupportedPlaceholder,
}: Readonly<VisualizationRendererProps>) {
  if (!isVisualizationSupported(visualization)) {
    return unsupportedPlaceholder as React.ReactElement;
  }
  switch (visualization.type) {
    case 'TABLE':
      return <TableVisualization visualization={visualization} data={data} />;
    case 'COUNTER':
      return <CounterVisualization visualization={visualization} data={data} />;
    default:
      return <ChartVisualization visualization={visualization} data={data} language={language} onError={onError} />;
  }
}
