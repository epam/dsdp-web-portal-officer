import React, { Suspense } from 'react';
import { Box, CircularProgress } from '@material-ui/core';
import type { VisualizationRendererProps } from '../visualizations/VisualizationRenderer';

// plotly.js and the Redash viz-lib port live in a separate chunk loaded only when a visualization is shown.
const LazyVisualizationRenderer = React.lazy(() => import('../visualizations'));

const FALLBACK = (
  <Box display="flex" justifyContent="center" alignItems="center" height="100%">
    <CircularProgress />
  </Box>
);

export type { VisualizationRendererProps };

export default function VisualizationRenderer(props: Readonly<VisualizationRendererProps>) {
  return (
    <Suspense fallback={FALLBACK}>
      {/* eslint-disable-next-line react/jsx-props-no-spreading */}
      <LazyVisualizationRenderer {...props} />
    </Suspense>
  );
}
