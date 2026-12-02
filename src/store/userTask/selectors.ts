import { createSelector } from '@reduxjs/toolkit';

import { RootState } from 'store/rootReducer';
import { formatFormSubmissionToTaskData, formatTaskDataToFormSubmission } from '#shared/utils/formData';

import {
  createAsyncActionErrorSelector,
  createAsyncActionValidationErrorsSelector,
  createAsyncActionIsLoadingSelector,
  createAsyncActionIsLoadedSelector,
} from '../asyncAction';
import {
  getTaskRequest,
  completeTaskRequest,
  signTaskRequest,
  saveTaskRequest,
} from './slice';

export const selectUserTaskState = (state: RootState) => state.userTask;
export const selectUserTask = createSelector(
  selectUserTaskState,
  (state) => state.data,
);
export const selectUserTaskForm = createSelector(
  selectUserTaskState,
  (state) => state.form,
);

export const selectUserTaskFormSubmissionData = createSelector(
  selectUserTask,
  (task) => formatTaskDataToFormSubmission(task?.data),
);

export const selectTaskData = createSelector(
  selectUserTaskFormSubmissionData,
  (taskSubmissionData) => formatFormSubmissionToTaskData(taskSubmissionData).data,
);

export const selectUserTaskIsLoading = createSelector(
  createAsyncActionIsLoadingSelector(getTaskRequest.type),
  createAsyncActionIsLoadingSelector(completeTaskRequest.type),
  createAsyncActionIsLoadingSelector(signTaskRequest.type),
  createAsyncActionIsLoadingSelector(saveTaskRequest.type),
  (
    getLoading,
    completeLoading,
    signLoading,
    saveLoading,
  ) => getLoading || completeLoading || signLoading || saveLoading,
);

export const selectUserTaskError = (
  createAsyncActionErrorSelector(getTaskRequest.type)
);

export const selectUserTaskValidationErrors = (
  createAsyncActionValidationErrorsSelector(completeTaskRequest.type)
);

export const selectSignUserTaskValidationErrors = (
  createAsyncActionValidationErrorsSelector(signTaskRequest.type)
);

export const selectSaveUserTaskDataSuccess = createSelector(
  createAsyncActionIsLoadedSelector(saveTaskRequest.type),
  (done: boolean) => done,
);
