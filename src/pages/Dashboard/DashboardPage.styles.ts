import { createStyles, Theme } from '@material-ui/core';

const styles = ({ spacing, colors }: Theme) => createStyles({
  root: {
    width: '100%',
  },
  fullscreen: {
    padding: spacing(3),
    overflow: 'auto',
    backgroundColor: colors.layout.backgroundSecondary,
  },
  toolbar: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing(2),
    marginBottom: spacing(3),
  },
  message: {
    marginBottom: spacing(3),
  },
  compatibilityList: {
    margin: 0,
    paddingLeft: spacing(3),
  },
});

export default styles;
