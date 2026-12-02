import { createStyles, Theme } from '@material-ui/core';

const styles = ({ colors, spacing, breakpoints }: Theme) => createStyles({
  root: {
    paddingBottom: spacing(5) - 2,
    marginBottom: spacing(5),
    marginTop: spacing(6),
  },
  label: {
    color: colors.text.secondary,
    marginBottom: spacing(1),
  },
  box: {
    marginTop: spacing(1),
  },
  boxChannel: {
    width: '100%',
  },
  icon: {
    marginRight: spacing(1),
    opacity: 0.7,
    '& svg': {
      width: `${spacing(6)}px !important;`,
      height: `${spacing(6)}px !important;`,
    },
  },
  editButton: {
    lineHeight: 0,
  },
  channel: {
    marginBottom: spacing(3),
    position: 'relative',
  },
  channelName: {
    display: 'flex',
    wordBreak: 'break-all',
  },
  hint: {
    marginBottom: spacing(4) - 4,
    [breakpoints.down('tabletL')]: {
      marginLeft: spacing(-7),
    },
  },
  actionsBlock: {
    display: 'flex',
    flexWrap: 'wrap',
    rowGap: spacing(2),
    justifyContent: 'flex-start',
    columnGap: spacing(4),
    [breakpoints.down('tabletL')]: {
      marginLeft: spacing(-7),
    },
  },
});

export default styles;
