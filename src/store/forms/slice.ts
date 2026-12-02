import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ErrorInfo } from '#shared/types/common';
import { Form } from '#web-components/components/Form/types';

export interface FormsState {
  form: Form | null;
}

const initialState: FormsState = {
  form: null,
};

const ACTION_PREFIX = 'forms';

export const getFormRequest = createAction<string>(`${ACTION_PREFIX}/getFormRequest`);
export const getFormError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getFormError`);

const FormsSlice = createSlice({
  name: ACTION_PREFIX,
  initialState,
  reducers: {
    getFormSuccess(state, action: PayloadAction<Form>) {
      return {
        ...state,
        form: action.payload,
      };
    },
  },
});

export const {
  getFormSuccess,
} = FormsSlice.actions;
export default FormsSlice.reducer;
