import { createStyles, Theme } from '@material-ui/core';

// Layout constants of the Redash dashboard grid (client/app/config/dashboard-grid-options.js, v26.3.0):
// 12 columns, row height 50 px including the 15 px margin. Kept as is so that layouts match Redash.
export const GRID_COLUMNS = 12;
export const GRID_ROW_HEIGHT = 35;
export const GRID_MARGIN = 15;

const styles = ({ breakpoints }: Theme) => createStyles({
  root: {
    display: 'grid',
    gridTemplateColumns: `repeat(${GRID_COLUMNS}, minmax(0, 1fr))`,
    gridAutoRows: GRID_ROW_HEIGHT,
    gap: GRID_MARGIN,
    width: '100%',
    [breakpoints.down('tabletL')]: {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },
  item: {
    minWidth: 0,
    minHeight: 0,
  },
});

export default styles;
