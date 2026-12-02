import { createSelector } from 'reselect';
import type { RootState } from 'store/rootReducer';

import {
  createAsyncActionErrorSelector,
  createAsyncActionIsLoadingSelector,
} from '../asyncAction';
import {
  CardsState,
  getCardRequest,
  getCardListRequest,
} from './slice';

export const selectCardsState = (state: RootState): CardsState => state.cards;

export const selectCardList = createSelector(
  selectCardsState,
  (cards) => cards.list,
);

export const selectCard = createSelector(
  selectCardsState,
  (cards) => cards.card,
);

export const selectCardListLoading = createSelector(
  createAsyncActionIsLoadingSelector(getCardListRequest.type),
  (isLoading) => isLoading,
);

export const selectCardLoading = createSelector(
  createAsyncActionIsLoadingSelector(getCardRequest.type),
  (isLoading) => isLoading,
);

export const selectCardError = createAsyncActionErrorSelector(getCardRequest.type);
