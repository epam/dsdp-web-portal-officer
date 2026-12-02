import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  spacing, colors, borders, typography, breakpoints,
}: Theme) => createStyles({
  search: {
    maxWidth: spacing(80),
    marginBottom: spacing(4),
  },
  list: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: spacing(3),
    [breakpoints.down('tabletS')]: {
      gridTemplateColumns: '1fr',
    },
  },
  item: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing(1),
    padding: spacing(3),
    border: `1px solid ${colors.layout.divider300}`,
    borderRadius: borders.radius2,
    backgroundColor: colors.layout.backgroundPrimary,
    color: colors.text.primary,
    textDecoration: 'none',
    '&:hover, &:focus-visible': {
      borderColor: colors.text.accent,
    },
  },
  name: {
    ...typography.h5,
  },
  tags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: spacing(1),
  },
  meta: {
    ...typography.textSmall,
    color: colors.text.secondary,
  },
});

export default styles;
