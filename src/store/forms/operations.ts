import { Action } from '@reduxjs/toolkit';
import { of, Observable as ActionsObservable } from 'rxjs';
import {
  filter,
  map,
  mergeMap,
} from 'rxjs/operators';
import * as api from 'api/formInteraction';
import { catchError, getCriticalErrorProps } from '#shared/utils/apiHelpers';
import { forbiddenErrorProps, notFoundErrorProps } from 'constants/errorProps';
import i18n from 'localization';
import {
  getFormError,
  getFormRequest,
  getFormSuccess,
} from './slice';

export const getFormEpic = (action$: ActionsObservable<Action>) => {
  return action$.pipe(
    filter(getFormRequest.match),
    mergeMap(({ payload }) => {
      return api.getForm(payload).pipe(
        map((response) => {
          return getFormSuccess(response.response);
        }),
        catchError((serverResponse) => {
          if (serverResponse.status === 404) {
            return of(getFormError(notFoundErrorProps()));
          }
          if (serverResponse.status === 403) {
            return of(getFormError(forbiddenErrorProps()));
          }
          return of(getFormError(getCriticalErrorProps({ serverResponse, i18n })));
        }),
      );
    }),
  );
};
