import i18n from 'localization';
import { STATUSES } from 'reapop';
import { ERROR_TYPE } from '#shared/types/common';
import { ROUTES } from './routes';

export const processDefinitionFormNotFoundErrorProps = () => ({
  message: i18n.t('pages:startForm.errors.formNotFound.message'),
  isSystemError: true,
  componentProps: {
    description: i18n.t('pages:startForm.errors.formNotFound.description'),
    backLink: ROUTES.PROCESS_LIST,
    backLinkTitle: i18n.t('pages:startForm.errors.formNotFound.backLinkTitle'),
  },
});

export const processDefinitionNotFoundErrorProps = () => ({
  message: i18n.t('pages:startForm.errors.processNotFound.message'),
  isSystemError: true,
  componentProps: {
    description: i18n.t('pages:startForm.errors.processNotFound.description'),
    backLink: ROUTES.PROCESS_LIST,
    backLinkTitle: i18n.t('pages:startForm.errors.processNotFound.backLinkTitle'),
  },
});

export const formNotFoundErrorProps = () => ({
  message: i18n.t('pages:task.errors.formNotFound.message'),
  isSystemError: true,
  componentProps: {
    description: i18n.t('pages:task.errors.formNotFound.description'),
    backLink: ROUTES.USER_TASK_LIST,
    backLinkTitle: i18n.t('pages:task.errors.formNotFound.backLinkTitle'),
  },
});

export const taskSuspendedErrorProps = () => ({
  message: i18n.t('pages:task.errors.taskSuspended.message'),
  isSystemError: true,
  componentProps: {
    description: i18n.t('pages:task.errors.taskSuspended.description'),
    backLink: ROUTES.USER_TASK_LIST,
    backLinkTitle: i18n.t('pages:task.errors.taskSuspended.backLinkTitle'),
  },
});

export const notFoundErrorProps = () => ({
  message: i18n.t('errors:notFound.message'),
  componentProps: {
    title: '404',
    description: i18n.t('errors:notFound.description'),
  },
});

export const defaultNotificationErrorProps = () => ({
  message: i18n.t('errors:notification.default.message'),
  type: ERROR_TYPE.NOTIFICATION,
  notifyType: STATUSES?.error,
  componentProps: {
    title: i18n.t('errors:notification.default.title'),
  },
});

export const tryAgainNotificationErrorProps = () => ({
  message: i18n.t('errors:notification.tryAgain.message'),
  type: ERROR_TYPE.NOTIFICATION,
  componentProps: {
    title: i18n.t('errors:notification.default.title'),
  },
});

export const conflictNotificationErrorProps = () => ({
  type: ERROR_TYPE.NOTIFICATION,
  message: i18n.t('errors:notification.conflict.message'),
});

export const permissionNotificationErrorProps = () => ({
  type: ERROR_TYPE.NOTIFICATION,
  message: i18n.t('errors:notification.permission.message'),
});

// Same object getCriticalErrorProps falls back to, so epics and pages stay in sync
export { defaultCriticalErrorProps } from '#shared/constants/errorProps';

export const forbiddenErrorProps = () => ({
  message: i18n.t('errors:forbidden.message'),
  isSystemError: true,
  componentProps: {
    title: '403',
    description: i18n.t('errors:forbidden.description'),
    backLinkTitle: i18n.t('errors:forbidden.backToStart'),
    backLink: `${ROUTES.LOGOUT}`,
  },
});

export const rateLimitCriticalErrorProps = () => ({
  type: ERROR_TYPE.CRITICAL,
  componentProps: {
    description: i18n.t('errors:rateLimit.description'),
    hasRefreshBtn: true,
    hideNavigation: true,
  },
});
