import { createAction, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ErrorInfo } from '#shared/types/common';
import { Form } from '#web-components/components/Form/types';

export interface CardsState {
  list: Array<{ id: string, name: string }>;
  card: Form | null;
}

const initialState: CardsState = {
  list: [],
  card: null,
};

const ACTION_PREFIX = 'cards';

export const getCardListRequest = createAction(`${ACTION_PREFIX}/getCardListRequest`);
export const getCardListError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getCardListError`);

export const getCardRequest = createAction<string>(`${ACTION_PREFIX}/getCardRequest`);
export const getCardError = createAction<ErrorInfo>(`${ACTION_PREFIX}/getCardError`);

const CardsSlice = createSlice({
  name: ACTION_PREFIX,
  initialState,
  reducers: {
    getCardListSuccess(state, action: PayloadAction<Array<{ id: string, name: string }>>) {
      return {
        ...state,
        list: action.payload,
      };
    },
    getCardSuccess(state, action: PayloadAction<Form>) {
      return {
        ...state,
        card: action.payload,
      };
    },
  },
});

export const {
  getCardListSuccess,
  getCardSuccess,
} = CardsSlice.actions;
export default CardsSlice.reducer;
