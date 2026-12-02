import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, colors, typography, breakpoints,
}: Theme) => createStyles({
  chart: {
    width: '100%',
    height: '100%',
    minHeight: spacing(20),
  },
  counter: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center',
    overflow: 'hidden',
  },
  counterValue: {
    ...typography.h1,
    color: colors.text.primary,
    wordBreak: 'break-word',
    [breakpoints.down('tabletS')]: {
      ...typography.h2,
    },
  },
  counterTarget: {
    ...typography.textRegular,
    color: colors.text.secondary,
  },
  counterLabel: {
    ...typography.textRegular,
    color: colors.text.secondary,
    marginTop: spacing(1),
  },
  trendPositive: {
    color: colors.additional.green500,
  },
  trendNegative: {
    color: colors.text.error,
  },
  table: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: 0,
  },
  tableSearch: {
    marginBottom: spacing(1),
  },
  tableContainer: {
    flex: 1,
    minHeight: 0,
    overflow: 'auto',
  },
  headCell: {
    ...typography.textSmall,
    fontWeight: 'bold',
    color: colors.text.secondary,
    whiteSpace: 'nowrap',
    backgroundColor: colors.layout.backgroundPrimary,
  },
  cell: {
    ...typography.textSmall,
    color: colors.text.primary,
    verticalAlign: 'top',
  },
  nullValue: {
    color: colors.text.subtle,
  },
  descriptionIcon: {
    fontSize: spacing(2),
    marginRight: spacing(0.5),
    verticalAlign: 'middle',
    color: colors.icon.secondary,
  },
  pagination: {
    flexShrink: 0,
  },
  placeholder: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center',
    color: colors.text.secondary,
    ...typography.textRegular,
  },
});

export default styles;
