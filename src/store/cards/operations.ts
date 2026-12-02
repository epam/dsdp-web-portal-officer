import { Action } from '@reduxjs/toolkit';
import { of, Observable as ActionsObservable } from 'rxjs';
import {
  filter,
  map,
  mergeMap,
} from 'rxjs/operators';
import * as api from 'api/cards';
import { catchError, getCriticalErrorProps } from '#shared/utils/apiHelpers';
import { forbiddenErrorProps, notFoundErrorProps } from 'constants/errorProps';
import i18n from 'localization';
import {
  getCardError,
  getCardRequest,
  getCardSuccess,
  getCardListError,
  getCardListRequest,
  getCardListSuccess,
} from './slice';

export const getCardListEpic = (
  action$: ActionsObservable<Action>,
) => {
  return action$
    .pipe(
      filter(getCardListRequest.match),
      mergeMap(() => {
        return api.getCardList().pipe(
          map((response) => {
            return getCardListSuccess(response.response);
          }),
          catchError((serverResponse) => of(
            getCardListError(getCriticalErrorProps({ serverResponse, i18n })),
          )),
        );
      }),
    );
};

export const getCardEpic = (action$: ActionsObservable<Action>) => {
  return action$.pipe(
    filter(getCardRequest.match),
    mergeMap(({ payload }) => {
      return api.getCard(payload).pipe(
        map((response) => {
          return getCardSuccess(response.response);
        }),
        catchError((serverResponse) => {
          if (serverResponse.status === 404) {
            return of(getCardError(notFoundErrorProps()));
          }
          if (serverResponse.status === 403) {
            return of(getCardError(forbiddenErrorProps()));
          }
          return of(getCardError(getCriticalErrorProps({ serverResponse, i18n })));
        }),
      );
    }),
  );
};
