import React, { useEffect, useMemo, useState } from 'react';
import { makeStyles, Theme, useMediaQuery } from '@material-ui/core';
import Plotly from 'plotly.js-basic-dist-min';
import { WidgetResultDone, WidgetVisualization } from 'types/dashboard';
import getOptions from './redash-compat/chart/getOptions';
import getChartData from './redash-compat/chart/getChartData';
import initChart from './redash-compat/chart/initChart';
import { loadPlotlyLocale } from './plotlyLocales';
import styles from './Visualization.styles';

const useStyles = makeStyles(styles, { name: 'ChartVisualization' });

export interface ChartVisualizationProps {
  visualization: WidgetVisualization;
  data: WidgetResultDone;
  language: string;
  onError: (error: unknown) => void;
}

export default function ChartVisualization({
  visualization, data, language, onError,
}: Readonly<ChartVisualizationProps>) {
  const classes = useStyles();
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [locale, setLocale] = useState<string | null>(null);
  const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down('tabletS'));
  const options = useMemo(() => getOptions(visualization.options || {}), [visualization.options]);

  useEffect(() => {
    let cancelled = false;
    loadPlotlyLocale(language).then((name) => {
      if (!cancelled) {
        setLocale(name);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [language]);

  useEffect(() => {
    if (!container || !locale) {
      return undefined;
    }
    const chart = initChart(
      Plotly,
      container,
      options,
      getChartData(data.rows, options),
      { hidePlotlyModeBar: true, locale },
      onError,
    );
    chart.initialized.then(() => chart.setZoomEnabled(!isMobile));
    return () => {
      chart.destroy();
    };
  }, [container, options, data, locale, isMobile, onError]);

  return <div className={classes.chart} ref={setContainer} />;
}
