import React from 'react';
import { ROUTES } from 'constants/routes';
import { NavLink as RouterNavLink, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { makeStyles, Box } from '@material-ui/core';
import { Book, Dashboard as DashboardIcon } from '@material-ui/icons';
import useAuthentication from 'hooks/useAuthentication';
import { X_PATH } from 'constants/xPath';
import { ROLES } from 'constants/roles';
import { isDashboardsEnabled } from 'utils/features';
import NavLink from '#web-components/components/Navbar/components/NavLink';
import {
  EmailUnreadIcon, FolderOpenIcon, FolderSharedIcon, GridIcon, InventoryIcon, TaskIcon,
} from '#web-components/components/Icons';
import styles from './NavLinks.styles';

const useStyles = makeStyles(styles, { name: 'HeaderLinks' });

type NavLinkFeature = 'dashboards' | 'legacyReports';

/** Menu item type, extended locally (the shared type is not changed) with role and feature-flag gating. */
interface HeaderLink {
  title: string;
  path: string;
  icon: React.ReactElement;
  ariaHidden?: string;
  roles?: string[];
  feature?: NavLinkFeature;
}

const HEADER_LINKS: HeaderLink[] = [
  {
    title: 'components:header.home',
    path: ROUTES.HOME,
    ariaHidden: 'true',
    icon: <GridIcon />,
  },
  {
    title: 'appSections.myNotifications.title',
    path: ROUTES.NOTIFICATION_LIST,
    icon: <EmailUnreadIcon />,
  },
  {
    title: 'appSections.cardList.title',
    path: ROUTES.CARD_LIST,
    icon: <Book />,
  },
  {
    title: 'appSections.processDefinition.title',
    path: ROUTES.PROCESS_LIST,
    icon: <FolderOpenIcon />,
  },
  {
    title: 'appSections.processActive.title',
    path: ROUTES.PROCESS_INSTANCE_LIST,
    icon: <FolderSharedIcon />,
  },
  {
    title: 'appSections.task.title',
    path: ROUTES.USER_TASK_LIST,
    icon: <TaskIcon />,
  },
  {
    title: 'appSections.report.title',
    path: ROUTES.REPORTS_LIST,
    icon: <InventoryIcon />,
    feature: 'legacyReports',
  },
  {
    title: 'appSections.dashboards.title',
    path: ROUTES.DASHBOARD_LIST,
    icon: <DashboardIcon />,
    roles: [ROLES.OFFICER],
    feature: 'dashboards',
  },
];

const isFeatureVisible = (feature?: NavLinkFeature) => {
  switch (feature) {
    case 'dashboards':
      return isDashboardsEnabled();
    case 'legacyReports':
      return !isDashboardsEnabled();
    default:
      return true;
  }
};

export default function HeaderLinks() {
  const authentication = useAuthentication();
  const location = useLocation();
  const { t } = useTranslation('domains');
  const classes = useStyles();

  if (!(authentication.authenticated)) {
    return null;
  }

  return (
    <div data-xpath={X_PATH.headerLinks}>
      {HEADER_LINKS.filter((link) => isFeatureVisible(link.feature)
        && (!link.roles || link.roles.some((role) => authentication.hasRealmRole(role)))).map((link) => (
          <Box key={link.path} className={classes.link}>
            <NavLink
              name={t(link.title)}
              icon={link.icon}
              component={RouterNavLink}
              to={link.path}
              selected={location.pathname.startsWith(link.path)}
            />
          </Box>
      ))}
    </div>
  );
}
