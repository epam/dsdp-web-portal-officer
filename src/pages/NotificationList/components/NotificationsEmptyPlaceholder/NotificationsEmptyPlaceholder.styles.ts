import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  root: {
    marginTop: spacing(8),
    maxWidth: spacing(100),
    [breakpoints.down('tabletL')]: {
      marginTop: spacing(5),
    },
  },
  title: {
    marginTop: spacing(2),
  },
  message: {
    marginTop: spacing(2),
  },
  link: {
    marginTop: spacing(4),
    display: 'flex',
    width: 'fit-content',
    '& svg': {
      transform: 'rotate(180deg)',
    },
  },
});

export default styles;
