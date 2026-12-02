import React, {
  useCallback, useEffect, useState, useMemo,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import NotificationsSystem, {
  dismissNotification,
  POSITIONS,
  STATUSES,
  Notification,
} from 'reapop';
import { useLocation } from 'react-router';
import Box from '@material-ui/core/Box';
import { Theme, useMediaQuery, useTheme } from '@material-ui/core';

import { selectNotifications } from 'store/notifications';
import FlashMessage, { ViewType, theme as notificationTheme } from '#web-components/components/FlashMessage';
import Modal from '#web-components/components/Modal';
import Typography from '#web-components/components/Typography';
import ErrorInfoBox from '#web-components/components/ErrorInfoBox';

const Notifications: React.FC = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { t } = useTranslation('errors');
  const notifications = useSelector(selectNotifications);
  const [isModalOpen, setModalOpen] = useState<boolean>(false);
  const [currentNotification, setCurrentNotification] = useState<Notification | null>(null);
  const isLessThanTabletL = useMediaQuery((appTheme: Theme) => appTheme.breakpoints.down('tabletL'));
  const theme = useTheme();
  const preparedNotifications = useMemo(() => notifications.map(
    (n) => ({
      ...n,
      dismissAfter: 8000,
      position: isLessThanTabletL ? POSITIONS.bottomCenter : POSITIONS.topRight,
    }),
  ), [isLessThanTabletL, notifications]);

  const handleNotification = useCallback((id: string) => {
    dispatch(dismissNotification(id));
  }, [dispatch]);

  const handleClose = useCallback((id: string) => () => {
    dispatch(dismissNotification(id));
  }, [dispatch]);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const handleOpenModal = useCallback((id: string) => () => {
    const notification = notifications.find((n: Notification) => n.id === id);
    setCurrentNotification(notification || null);
    setModalOpen(true);
    handleClose(id)();
  }, [handleClose, notifications]);

  useEffect(() => {
    const dismissErrorNotification = () => {
      notifications.forEach((notification: Notification) => {
        if (notification.status === STATUSES.error) {
          dispatch(dismissNotification(notification.id));
        }
      });
    };
    dismissErrorNotification();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, dispatch]);

  // TODO: Declare this component outside parent component "Notifications" or memoize it
  // eslint-disable-next-line react/no-unstable-nested-components
  function NotificationComponent({ notification }: { notification: Notification }) {
    return (
      <FlashMessage
        status={notification.status}
        title={notification.title}
        message={notification.message}
        onClose={handleClose(notification.id)}
        viewType={ViewType.notification}
        hasButton={notification.status === 'error'}
        buttonTitle={t('notification.helpButton')}
        buttonHandler={handleOpenModal(notification.id)}
      />
    );
  }

  return (
    <>
      <NotificationsSystem
        notifications={preparedNotifications}
        dismissNotification={handleNotification}
        theme={notificationTheme(theme, isLessThanTabletL)}
        components={{
          Notification: NotificationComponent,
        }}
      />
      <Modal
        isOpen={isModalOpen}
        cancelText={t('notification.errorModal.closeButton')}
        onOpenChange={handleCloseModal}
        title={t('notification.errorModal.title')}
        scroll="body"
        fullScreen={isLessThanTabletL}
        hasCloseBtn
      >
        <Box mt={6}>
          <Typography variant="textRegular">{t('notification.errorModal.writeMail')}</Typography>
        </Box>
        <Box mt={1}>
          <ErrorInfoBox>
            <Typography variant="h5">{REGISTRY_ENVIRONMENT_VARIABLES.supportEmail}</Typography>
          </ErrorInfoBox>
        </Box>
        <Box mt={4}>
          <Typography variant="textRegular">{t('notification.errorModal.copyTraceId')}</Typography>
        </Box>
        <Box mt={1}>
          <ErrorInfoBox>
            <Typography variant="textSmall">
              {
                currentNotification?.traceId
                  ? `Trace ID: ${currentNotification?.traceId}`
                  : t('notification.errorModal.emptyTraceId')
              }
            </Typography>
          </ErrorInfoBox>
        </Box>
        <Box mt={4}>
          <Typography variant="textRegular">{t('notification.errorModal.description')}</Typography>
        </Box>
        <Box mt={2}>
          <Typography variant="textRegular">{t('notification.errorModal.thanks')}</Typography>
        </Box>
      </Modal>
    </>
  );
};

export default Notifications;
