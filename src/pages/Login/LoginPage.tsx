import React, { useCallback, useEffect } from 'react';
import { makeStyles, Theme, useMediaQuery } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { redirect, useLocation } from 'react-router';
import StandardLayout from 'components/Layouts/Standard';
import useAuthentication from 'hooks/useAuthentication';
import { X_PATH } from 'constants/xPath';
import useQuery from 'hooks/useQuery';
import Typography from '#web-components/components/Typography';
import Button from '#web-components/components/Button';
import FlashMessage from '#web-components/components/FlashMessage';
import { getRegistryTitle } from '#shared/utils/registrySettings';
import styles from './LoginPage.styles';

const useStyles = makeStyles(styles, { name: 'Login' });

export default function LoginPage() {
  const authentication = useAuthentication();
  const location = useLocation<{ apiStatus?: number }>();
  const query = useQuery();
  const classes = useStyles();
  const { t, i18n } = useTranslation('pages');
  const isLessThanTabletL = useMediaQuery((theme: Theme) => theme.breakpoints.down('tabletL'));
  const isLessThanDesktopS = useMediaQuery((theme: Theme) => theme.breakpoints.down('desktopS'));
  const registryTitle = getRegistryTitle(REGISTRY_SETTINGS, i18n);

  const handleLogin = useCallback((): void => {
    authentication.login();
  }, [authentication]);

  const apiStatus = location.state?.apiStatus;
  useEffect(() => {
    if (authentication.authenticated && apiStatus === 401) {
      authentication.clear();
    }
  }, [apiStatus, authentication]);

  if (authentication.authenticated) {
    if (query.has('logout')) {
      authentication.logout();
    } else {
      redirect('/');
    }
    return null;
  }

  return (
    <StandardLayout title={isLessThanDesktopS ? registryTitle : t('text:appTitle')} className={classes.container}>
      <div className={classes.root}>
        {authentication.beenAuthenticated
          ? (
            <FlashMessage
              status="warning"
              message={(
                <Typography variant={isLessThanTabletL ? 'textSmallCompact' : 'textBig'}>
                  {t('login.sessionExpired')}
                </Typography>
              )}
            />
          ) : null}
        <Button className={classes.btn} onClick={handleLogin} size="large" data-xpath={X_PATH.loginButton}>
          {t('login.authorizeButtonLabel')}
        </Button>
      </div>
    </StandardLayout>
  );
}
