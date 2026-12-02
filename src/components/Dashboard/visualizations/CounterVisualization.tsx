import React, { useMemo } from 'react';
import clsx from 'clsx';
import { makeStyles } from '@material-ui/core';
import { WidgetResultDone, WidgetVisualization } from 'types/dashboard';
import { getCounterData } from './redash-compat/counter/utils';
import styles from './Visualization.styles';

const useStyles = makeStyles(styles, { name: 'CounterVisualization' });

export interface CounterVisualizationProps {
  visualization: WidgetVisualization;
  data: WidgetResultDone;
}

export default function CounterVisualization({ visualization, data }: Readonly<CounterVisualizationProps>) {
  const classes = useStyles();
  const {
    showTrend, trendPositive, counterValue, counterValueTooltip, targetValue, targetValueTooltip, counterLabel,
  } = useMemo(
    () => getCounterData(data.rows, visualization.options || {}, visualization.name),
    [data.rows, visualization.options, visualization.name],
  );

  return (
    <div className={classes.counter}>
      <div
        className={clsx(classes.counterValue, {
          [classes.trendPositive]: showTrend && trendPositive,
          [classes.trendNegative]: showTrend && !trendPositive,
        })}
        title={counterValueTooltip}
      >
        {counterValue}
      </div>
      {targetValue && (
        <div className={classes.counterTarget} title={targetValueTooltip}>
          {`(${targetValue})`}
        </div>
      )}
      <div className={classes.counterLabel}>{counterLabel}</div>
    </div>
  );
}
