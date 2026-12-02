import { createStyles, Theme } from '@material-ui/core';

const styles = ({ colors, spacing }: Theme) => createStyles({
  root: {
    marginTop: spacing(8),
  },
  title: {
    marginTop: spacing(2),
    marginBottom: spacing(2),
  },
  message: {
    color: colors.text.secondary,
    marginBottom: spacing(4),
  },
  button: {
    marginTop: spacing(6),
  },
  supportEmail: {
    marginTop: spacing(4),
  },
});

export default styles;
