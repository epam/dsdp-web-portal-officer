import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, breakpoints }: Theme) => createStyles({
  title: {
    marginTop: spacing(4),
    marginBottom: spacing(3),
  },
  btnGroup: {
    display: 'grid',
    marginTop: spacing(6),
    gridGap: spacing(3),
    alignItems: 'center',
    justifyContent: 'center',
    gridTemplateColumns: 'auto auto',
    [breakpoints.down('tabletL')]: {
      gridTemplateColumns: '100%',
      '& button': {
        width: '100%',
      },
    },
  },
  icon: {
    width: '100%',
  },
  paper: {
    [breakpoints.down('tabletL')]: {
      width: `calc(100% - ${spacing(6)}px)`,
      maxWidth: `calc(100% - ${spacing(6)}px)`,
    },
  },
});

export default styles;
