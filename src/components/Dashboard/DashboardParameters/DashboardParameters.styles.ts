import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  root: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: spacing(2),
    marginBottom: spacing(3),
  },
  compact: {
    marginBottom: spacing(1),
    gap: spacing(1),
  },
  parameter: {
    display: 'flex',
    gap: spacing(1),
    alignItems: 'flex-end',
    minWidth: spacing(30),
    [breakpoints.down('tabletS')]: {
      minWidth: '100%',
      flexWrap: 'wrap',
    },
  },
  control: {
    minWidth: spacing(30),
    [breakpoints.down('tabletS')]: {
      minWidth: '100%',
    },
  },
  dynamicSelect: {
    minWidth: spacing(25),
  },
});

export default styles;
