import { createSelector } from 'reselect';
import type { RootState } from 'store/rootReducer';

import {
  createAsyncActionErrorSelector,
  createAsyncActionIsLoadingSelector,
} from '../asyncAction';
import {
  FormsState,
  getFormRequest,
} from './slice';

export const selectFormsState = (state: RootState): FormsState => state.forms;

export const selectForm = createSelector(
  selectFormsState,
  (forms) => forms.form,
);

export const selectFormLoading = createSelector(
  createAsyncActionIsLoadingSelector(getFormRequest.type),
  (isLoading) => isLoading,
);

export const selectFormError = createAsyncActionErrorSelector(getFormRequest.type);
