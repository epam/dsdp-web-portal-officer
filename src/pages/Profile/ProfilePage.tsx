import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { makeStyles, useMediaQuery, Theme } from '@material-ui/core';

import StandardLayout from 'components/Layouts/Standard';
import { selectCurrentUserInfo } from 'store/currentUser';
import {
  deactivateChannelRequest,
  getSettingsClean,
  getSettingsRequest,
  selectChannelEmail,
  selectSettingsError,
  selectSettingsIsLoading,
} from 'store/settings';
import { ROUTES } from 'constants/routes';
import { ChannelType } from 'types/settings';

import { EmailIcon, PointUpIcon } from '#web-components/components/Icons';
import FlashMessage, { ViewType } from '#web-components/components/FlashMessage';
import Typography from '#web-components/components/Typography';
import InlineButton from '#web-components/components/InlineButton';
import EntityInfo from '#web-components/components/EntityInfo';
import Grid from '#web-components/components/Grid';

import { useNavigate } from 'react-router';
import styles from './ProfilePage.styles';
import ChannelItem from './components/ChannelItem';
import ModalDiactivateChannel from './components/ModalDiactivateChannel';

const useStyles = makeStyles(styles, { name: 'ProfilePage' });

export default function ProfilePage() {
  const isUaRegion = ENVIRONMENT_VARIABLES.region === 'ua';
  const { t } = useTranslation('pages');
  const classes = useStyles();
  const navigate = useNavigate();
  const currentUser = useSelector(selectCurrentUserInfo);
  const settingsEmail = useSelector(selectChannelEmail);
  const isLoading = useSelector(selectSettingsIsLoading);
  const getSettingsError = useSelector(selectSettingsError);
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [profileChannel, setProfileChannel] = useState<{
    channel: ChannelType,
    value?: string,
  }>({ channel: ChannelType.EMAIL, value: '' });
  const isLessThanTabletL = useMediaQuery(({ breakpoints }: Theme) => breakpoints.down('tabletL'));

  const onEditEmail = useCallback(() => {
    navigate(ROUTES.PROFILE_EDIT, { state: { isEditEmail: true } });
  }, [navigate]);

  const onCreateEmail = useCallback(() => {
    navigate(ROUTES.PROFILE_EDIT);
  }, [navigate]);

  const handleSubmit = useCallback(() => {
    setOpen(false);
    const { channel } = profileChannel;
    dispatch(deactivateChannelRequest({ channel }));
  }, [dispatch, profileChannel]);

  const handleDeactivate = useCallback((channel: ChannelType, value?: string) => () => {
    setOpen(true);
    setProfileChannel({ channel, value });
  }, []);

  const handleActivate = useCallback((channel: ChannelType, address?: string) => () => {
    const route = ROUTES.PROFILE_CONFIRM_CHANNEL.replace(':channel', channel);
    const query = channel === ChannelType.EMAIL ? `?address=${address}` : '';

    navigate(`${route}${query}`);
  }, [navigate]);

  useEffect(() => {
    dispatch(getSettingsRequest());
    return () => {
      dispatch(getSettingsClean());
    };
  }, [dispatch]);

  return (
    <StandardLayout
      title={t('profile.title')}
      isLoading={isLoading}
    >
      <Grid container>
        <Grid item xs={12} tabletL={8}>
          <EntityInfo
            title={currentUser?.fullName || currentUser?.name || ''}
            data={[
              ...((isUaRegion && currentUser?.drfo)
                ? [{
                  label: t('domains:user.rnokpp'),
                  value: currentUser?.drfo,
                  dataXpath: { text: 'user.rnokpp.value' },
                }]
                : []),
              ...((isUaRegion && currentUser?.edrpou)
                ? [{
                  label: t('domains:user.edrpou'),
                  value: currentUser?.edrpou,
                  dataXpath: { text: 'user.edrpou.value' },
                }]
                : []),
            ]}
          />

          <div className={classes.settingsTitle}>
            <Typography variant="h2">
              {t('profile.settings.title')}
            </Typography>
          </div>
          <FlashMessage
            status="info"
            customIcon={PointUpIcon}
            viewType={ViewType.plain}
            message={t('profile.settings.notification')}
            size={isLessThanTabletL ? 'small' : 'large'}
          />
          {
            getSettingsError && (
              <FlashMessage
                status="error"
                title={t('errors:notification.default.title')}
                message={t('profile.settings.errorNotification')}
                viewType={ViewType.plain}
                size={isLessThanTabletL ? 'small' : 'large'}
                className={classes.mt4}
              />
            )
          }

          <ChannelItem
            label={t('profile.settings.email')}
            channel={settingsEmail?.address}
            placeholder={getSettingsError
              ? (
                <Typography
                  variant="h7"
                  component="span"
                  className={classes.emailMessage}
                >
                  {t('profile.settings.errorReading')}
                </Typography>
              )
              : (
                <InlineButton
                  size="medium"
                  leftIcon={<EmailIcon />}
                  onLinkClick={onCreateEmail}
                  data-xpath="profile.settings.enterEmailAddress"
                >
                  {t('profile.settings.enterEmailAddress')}
                </InlineButton>
              )}
            icon={EmailIcon}
            text={{
              hint: t('profile.settings.hintEmail'),
              hintActive: t('profile.settings.hintEmailActive'),
            }}
            isActive={!!settingsEmail?.activated}
            onEdit={onEditEmail}
            onActivate={handleActivate(ChannelType.EMAIL, settingsEmail?.address)}
            onDeactivate={handleDeactivate(ChannelType.EMAIL, settingsEmail?.address)}
          />
        </Grid>
      </Grid>

      <ModalDiactivateChannel
        channel={profileChannel.value}
        isOpen={open}
        onOpenChange={setOpen}
        onSubmit={handleSubmit}
      />

    </StandardLayout>
  );
}
