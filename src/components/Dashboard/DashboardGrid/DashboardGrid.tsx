import React, { useMemo } from 'react';
import { makeStyles, Theme, useMediaQuery } from '@material-ui/core';
import sortBy from 'lodash/sortBy';
import { Widget } from 'types/dashboard';
import styles, { GRID_COLUMNS } from './DashboardGrid.styles';

const useStyles = makeStyles(styles, { name: 'DashboardGrid' });

export interface DashboardGridProps {
  widgets: Widget[];
  renderWidget: (widget: Widget) => React.ReactNode;
}

/**
 * Read-only grid of dashboard widgets placed by `widget.position` (`col`, `row`, `sizeX`, `sizeY`) like in Redash.
 * Below the tablet breakpoint widgets are shown in one column ordered by `row`, then `col`.
 */
export default function DashboardGrid({ widgets, renderWidget }: Readonly<DashboardGridProps>) {
  const classes = useStyles();
  const isSingleColumn = useMediaQuery((theme: Theme) => theme.breakpoints.down('tabletL'));
  const ordered = useMemo(
    () => sortBy(widgets, [(widget) => widget.position?.row ?? 0, (widget) => widget.position?.col ?? 0]),
    [widgets],
  );

  return (
    <div className={classes.root}>
      {ordered.map((widget) => {
        const {
          col = 0, row = 0, sizeX = GRID_COLUMNS / 2, sizeY = 3,
        } = widget.position || {};
        const startColumn = Math.min(col, GRID_COLUMNS - 1);
        const span = Math.max(1, Math.min(sizeX, GRID_COLUMNS - startColumn));
        const style: React.CSSProperties = isSingleColumn
          ? { gridRow: `span ${Math.max(1, sizeY)}` }
          : {
            gridColumn: `${startColumn + 1} / span ${span}`,
            gridRow: `${row + 1} / span ${Math.max(1, sizeY)}`,
          };
        return (
          <div key={widget.id} className={classes.item} style={style}>
            {renderWidget(widget)}
          </div>
        );
      })}
    </div>
  );
}
