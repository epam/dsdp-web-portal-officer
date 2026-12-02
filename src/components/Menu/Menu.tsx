import React, { useCallback } from 'react';
import { NavLink as RouterNavLink, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ROUTES } from 'constants/routes';
import { X_PATH } from 'constants/xPath';
import useAuthentication from 'hooks/useAuthentication';
import AccountMenu from '#web-components/components/AccountMenu';

export default function Menu() {
  const authentication = useAuthentication();
  const navigate = useNavigate();
  const userInfo = authentication.info;
  const { t } = useTranslation('components');

  const handleLogout = useCallback((): void => {
    authentication.logout();
  }, [authentication]);

  const handleNavigateTo = useCallback((path: string) => () => {
    navigate(path);
  }, [navigate]);

  if (!(authentication.authenticated)) {
    return null;
  }

  const shortName = `${userInfo?.given_name} ${userInfo?.family_name && userInfo?.family_name.charAt(0)}.`;

  return (
    <AccountMenu
      name={userInfo?.name}
      shortName={shortName}
      profilePath={ROUTES.PROFILE}
      linkComponent={RouterNavLink}
      onLogoutClick={handleLogout}
      onProfileClick={handleNavigateTo(ROUTES.PROFILE)}
      profileLabel={t('header.profile')}
      logoutLabel={t('header.logout')}
      xPath={{
        logout: X_PATH.logout,
      }}
    />
  );
}
