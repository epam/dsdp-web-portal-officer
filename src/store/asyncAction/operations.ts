import { Action } from 'redux';
import { filter, mergeMap } from 'rxjs/operators';
import { of, Observable as ActionsObservable } from 'rxjs';
import { notify } from 'reapop';
import isArray from 'lodash/isArray';

import { ERROR_TYPE } from '#shared/types/common';
import { defaultNotificationErrorProps } from 'constants/errorProps';
import { resolveI18nField } from 'utils/resolveI18n';
import { isErrorAction } from './utils';

export const handleNonCriticalErrorsEpic = (action$: ActionsObservable<Action>) => {
  return action$.pipe(
    filter(isErrorAction),
    filter(({ payload }) => {
      const errors = isArray(payload) ? payload : [payload];
      return !!errors.find((error) => error.type === ERROR_TYPE.NOTIFICATION);
    }),
    mergeMap(({ payload }) => {
      const errors = isArray(payload) ? payload : [payload];
      return of(
        ...errors
          .filter(({ type }) => type === ERROR_TYPE.NOTIFICATION)
          .map((errorInfo) => {
            const { componentProps, notifyType, message: defaultMessage } = defaultNotificationErrorProps();
            const message = resolveI18nField(errorInfo.message) || defaultMessage;
            const title = resolveI18nField(errorInfo.componentProps?.title) || componentProps.title;
            const status = errorInfo.notifyType || notifyType;
            const traceId = errorInfo?.traceId;
            return notify(message, status, {
              title,
              traceId,
            });
          }),
      );
    }),
  );
};
