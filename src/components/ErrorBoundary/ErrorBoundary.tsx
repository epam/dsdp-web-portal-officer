import React from 'react';
import { WithTranslation } from 'react-i18next';
import { APP_URL_PREFIX, ROUTES } from 'constants/routes';
import { defaultCriticalErrorProps } from 'constants/errorProps';
import LogoIcon from 'components/LogoImage';
import ErrorLayoutCommon from '#web-components/components/Layouts/Error';
import { getRegistryTitle, getRegistryTitleFull } from '#shared/utils/registrySettings';
import ErrorNavLink from './components';

type ErrorBoundaryProps = WithTranslation;

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps> {
  state = {
    hasError: false,
  };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  // eslint-disable-next-line class-methods-use-this
  handleBackLinkClick = (path?: string) => {
    window.location.assign(APP_URL_PREFIX.concat(path || ROUTES.HOME));
  };

  render() {
    const { hasError } = this.state;
    const { children, t, i18n } = this.props;
    const registryTitle = getRegistryTitle(REGISTRY_SETTINGS, i18n);
    const registryTitleFull = getRegistryTitleFull(REGISTRY_SETTINGS, i18n);

    if (hasError) {
      return (
        <ErrorLayoutCommon
          registryName={registryTitle}
          registryFullName={registryTitleFull}
          error={defaultCriticalErrorProps}
          reloadButtonCaption={t('errorLayout.reloadPage')}
          defaultErrorTitle={t('errorLayout.errorTitle')}
          defaultBackLinkTitle={t('errorLayout.backToHome')}
          defaultMessage={t('errorLayout.smthWentWrong')}
          defaultDescription={t('errorLayout.reloadPageAndContactAdministrator')}
          homePath={APP_URL_PREFIX.concat(ROUTES.HOME)}
          navLinkComponent={ErrorNavLink}
          appTitle={t('text:appTitle')}
          onBackLinkClick={this.handleBackLinkClick}
          logoIcon={<LogoIcon />}
        />
      );
    }
    return children;
  }
}
