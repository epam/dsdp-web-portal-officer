import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  root: {
    marginTop: spacing(8),
    width: spacing(100),
    [breakpoints.up('desktopL')]: {
      width: spacing(123),
    },
    [breakpoints.up('desktopMax')]: {
      width: spacing(156),
    },

    [breakpoints.down('tabletL')]: {
      marginTop: spacing(6),
      width: '100%',
    },
  },
  file: {
    marginBottom: spacing(2),
  },
  box: {
    marginTop: spacing(3),

    [breakpoints.down('tabletL')]: {
      marginTop: spacing(4),
    },
  },
});

export default styles;
