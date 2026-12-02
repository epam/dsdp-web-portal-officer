import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, colors, borders, typography,
}: Theme) => createStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    padding: spacing(2),
    boxSizing: 'border-box',
    backgroundColor: colors.layout.backgroundPrimary,
    border: `1px solid ${colors.layout.divider300}`,
    borderRadius: borders.radius2,
    overflow: 'hidden',
  },
  textWidget: {
    backgroundColor: 'transparent',
    border: 'none',
    padding: spacing(1),
  },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing(1),
    marginBottom: spacing(1),
  },
  title: {
    ...typography.h5,
    color: colors.text.primary,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  description: {
    ...typography.textSmall,
    color: colors.text.secondary,
  },
  body: {
    position: 'relative',
    flex: 1,
    minHeight: 0,
  },
  footer: {
    ...typography.textTiny,
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing(1),
    marginTop: spacing(1),
    color: colors.text.secondary,
  },
  truncated: {
    color: colors.text.error,
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.base.whiteTransparent800,
    zIndex: 1,
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing(1),
    height: '100%',
    textAlign: 'center',
    ...typography.textRegular,
    color: colors.text.secondary,
  },
  error: {
    color: colors.text.error,
  },
});

export default styles;
