import { createStyles, Theme } from '@material-ui/core';

const styles = ({
  colors, spacing, flags, breakpoints,
}: Theme) => createStyles({
  notificationsContainer: {
    borderTop: flags.boxStyle === 'stroke' ? `2px solid ${colors.pageElements.notificationCard.stroke}` : 'none',
  },
  pagination: {
    minHeight: 'auto',
    marginTop: spacing(6),
    '& .MuiTablePagination-spacer': {
      [breakpoints.up('tabletL')]: {
        display: 'none',
      },
    },
    '& .MuiTablePagination-toolbar': {
      [breakpoints.up('tabletL')]: {
        justifyContent: 'space-between',
      },
    },
  },
});

export default styles;
