import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  container: {
    [breakpoints.down('tabletL')]: {
      '& h1': {
        textAlign: 'center',
      },
    },
    [breakpoints.down('desktopS')]: {
      '& h1': {
        marginTop: spacing(8),
      },
    },
  },
  root: {
    width: spacing(100),
    marginTop: spacing(8),
    [breakpoints.down('tabletL')]: {
      width: '100%',
      marginTop: 0,
    },
  },
  btn: {
    marginTop: spacing(6),
    [breakpoints.down('tabletL')]: {
      marginTop: spacing(6),
      textAlign: 'center',
    },
  },
});

export default styles;
