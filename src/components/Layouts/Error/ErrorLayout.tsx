import React, { useCallback, useMemo } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';

import { ErrorInfo } from '#shared/types/common';
import { ROUTES } from 'constants/routes';
import { rateLimitCriticalErrorProps } from 'constants/errorProps';
import LogoIcon from 'components/LogoImage';
import ErrorLayoutCommon from '#web-components/components/Layouts/Error';
import { getRegistryTitle, getRegistryTitleFull } from '#shared/utils/registrySettings';
import LanguageSwitcher from '#web-components/components/LanguageSwitcher';
import { resolveI18nField } from 'utils/resolveI18n';

type ErrorLayoutProps = {
  error: ErrorInfo
};

export default function ErrorLayout({ error: errorProps }: ErrorLayoutProps) {
  const { t, i18n } = useTranslation('components');
  const navigate = useNavigate();
  const registryTitle = getRegistryTitle(REGISTRY_SETTINGS, i18n);
  const registryTitleFull = getRegistryTitleFull(REGISTRY_SETTINGS, i18n);
  const languageList = ENVIRONMENT_VARIABLES.supportedLanguages;

  const handleChangeLanguage = useCallback((lang: string) => {
    i18n.changeLanguage(lang);
  }, [i18n]);

  const handleBackLinkClick = useCallback((path?: string) => {
    if (path) {
      navigate(path);
    }
  }, [navigate]);

  const effectiveError: ErrorInfo = errorProps.httpStatus === 429 ? rateLimitCriticalErrorProps() : errorProps;

  const error = useMemo(() => {
    const { componentProps } = effectiveError;
    return {
      ...effectiveError,
      message: resolveI18nField(effectiveError.message),
      componentProps: componentProps ? {
        ...componentProps,
        title: resolveI18nField(componentProps.title),
        description: resolveI18nField(componentProps.description),
        backLinkTitle: resolveI18nField(componentProps.backLinkTitle),
      } : undefined,
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveError, t]);

  const systemError = useMemo(() => {
    if (!error.isSystemError) {
      return undefined;
    }

    const errorInfoFields = [{
      name: t('errorLayout.pageUrl'),
      value: window.location.href,
    }];

    if (error.traceId) {
      errorInfoFields.unshift({
        name: t('errorLayout.traceId'),
        value: error.traceId,
      });
    }

    return {
      title: t('errorLayout.systemErrorDescription'),
      fields: errorInfoFields,
    };
  }, [error.isSystemError, error.traceId, t]);

  return (
    <ErrorLayoutCommon
      registryName={registryTitle}
      registryFullName={registryTitleFull}
      error={error}
      reloadButtonCaption={t('errorLayout.reloadPage')}
      defaultErrorTitle={t('errorLayout.errorTitle')}
      defaultBackLinkTitle={t('errorLayout.backToHome')}
      defaultMessage={t('errorLayout.smthWentWrong')}
      defaultDescription={t('errorLayout.reloadPageAndContactAdministrator')}
      homePath={ROUTES.HOME}
      navLinkComponent={RouterLink}
      appTitle={t('text:appTitle')}
      onBackLinkClick={handleBackLinkClick}
      systemError={systemError}
      logoIcon={<LogoIcon />}
      supportEmail={{
        title: t('errorLayout.needHelp'),
        description: t('errorLayout.copySystemErrorDescription'),
        email: REGISTRY_ENVIRONMENT_VARIABLES.supportEmail,
        subject: t('errors:supportEmail.subject'),
        body: t('errors:supportEmail.body'),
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
    />
  );
}
