import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ErrorInfo, ERROR_TYPE } from '#shared/types/common';
import StandardLayoutCommon from '#web-components/components/Layouts/Standard';
import { getRegistryTitle, getRegistryTitleFull } from '#shared/utils/registrySettings';
import LogoLink from '#web-components/components/Navbar/components/LogoLink';
import LanguageSwitcher from '#web-components/components/LanguageSwitcher';
import { selectorAsyncActionCriticalErrors } from 'store/asyncAction/selectors';
import NavLinks from 'components/Navbar/components/NavLinks';
import Menu from 'components/Menu';
import Loader from 'components/Loader';
import LogoIcon from 'components/LogoImage';
import useAuthentication from 'hooks/useAuthentication';
import ErrorLayout from '../Error';

interface Props {
  title: string;
  children?: React.ReactNode;
  description?: string;
  titleVariant?: string;
  isLoading?: boolean;
  error?: ErrorInfo;
  backLink?: {
    title: string,
    path: string,
    RouterNavLink: React.ElementType,
  };
  className?: string;
}

export default function StandardLayout({
  title,
  description,
  error,
  backLink,
  titleVariant,
  isLoading = false,
  children,
  className,
}: Props) {
  const { t, i18n } = useTranslation('text');
  const criticalError = useSelector(selectorAsyncActionCriticalErrors);
  const hasError = criticalError || (error && (!error.type || error.type === ERROR_TYPE.CRITICAL));
  const registryTitle = getRegistryTitle(REGISTRY_SETTINGS, i18n);
  const registryTitleFull = getRegistryTitleFull(REGISTRY_SETTINGS, i18n);
  const authentication = useAuthentication();
  const languageList = ENVIRONMENT_VARIABLES.supportedLanguages;

  const handleChangeLanguage = useCallback((lang: string) => {
    i18n.changeLanguage(lang);
  }, [i18n]);

  if (hasError) {
    return (
      <ErrorLayout
        error={criticalError || error}
      />
    );
  }

  return (
    <StandardLayoutCommon
      title={title}
      titleVariant={titleVariant}
      registryName={registryTitle}
      registryFullName={registryTitleFull}
      description={description}
      backLink={backLink}
      loader={<Loader show={isLoading} />}
      showNavigation={authentication?.authenticated}
      sidebar={{
        logo: <LogoLink appTitle={t('appTitle')} homePath="/" logoIcon={<LogoIcon />} navLinkComponent={RouterLink} />,
        navLinks: <NavLinks />,
        menu: <Menu />,
      }}
      topbar={(
        languageList.length && (
          <LanguageSwitcher
            language={i18n.language}
            languageList={languageList}
            onChange={handleChangeLanguage}
          />
        )
      )}
      className={className}
    >
      {children}
    </StandardLayoutCommon>
  );
}
