import React from 'react';
import { Link as RouterLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { X_PATH } from 'constants/xPath';
import Menu from 'components/Menu';
import LogoLink from '#web-components/components/Navbar/components/LogoLink';
import LogoIcon from 'components/LogoImage';
import NavbarContainer from '#web-components/components/Navbar';

interface NavBarProps {
  disableBackground?: boolean
}

const EGovNavbar: React.FC<NavBarProps> = ({ disableBackground }) => {
  const { t } = useTranslation('text');
  return (
    <NavbarContainer disableBackground={disableBackground} data-xpath={X_PATH.header}>
      <LogoLink
        direction="left"
        homePath="/"
        appTitle={t('appTitle')}
        logoIcon={<LogoIcon />}
        navLinkComponent={RouterLink}
      />
      <Menu />
    </NavbarContainer>
  );
};

export default EGovNavbar;
