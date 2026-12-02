import { TASK_MANAGEMENT_API_APPENDIX } from 'constants/baseUrl';
import { ENTITIES } from 'constants/entities';
import { TaskSubmissionPayload, SignTaskPayload } from '#shared/types/task';

import { ListFilterOptions } from '#shared/types/common';
import { buildURLQuery } from '#shared/utils/apiHelpers';

import { taskManagementApi } from '.';

export const getPendingTasksCount = () => {
  return taskManagementApi.get$<{ count: number }>(`${TASK_MANAGEMENT_API_APPENDIX}/${ENTITIES.TASK}/count`);
};

export const getTaskById = (id: string) => {
  return taskManagementApi.get$(`${TASK_MANAGEMENT_API_APPENDIX}/${ENTITIES.TASK}/${id}`);
};

export const completeTask = (taskId: string, payload: TaskSubmissionPayload) => {
  return taskManagementApi.post$(`${TASK_MANAGEMENT_API_APPENDIX}/${ENTITIES.TASK}/${taskId}/complete`, payload);
};

export const completeSignTask = (taskId: string, payload: SignTaskPayload) => {
  return taskManagementApi.post$(
    `${TASK_MANAGEMENT_API_APPENDIX}/officer/${ENTITIES.TASK}/${taskId}/sign-form`,
    payload,
  );
};

export const getPendingTasksList = (requestParams: ListFilterOptions, processInstanceId?: string) => {
  const urlQuery = processInstanceId
    ? buildURLQuery({ ...requestParams, processInstanceId })
    : buildURLQuery(requestParams);
  return taskManagementApi.get$(`${TASK_MANAGEMENT_API_APPENDIX}/${ENTITIES.TASK}?${urlQuery}`);
};

export const getPendingTaskIdsList = (requestParams: ListFilterOptions, rootProcessInstanceId: string) => {
  const urlQuery = buildURLQuery({ ...requestParams, rootProcessInstanceId });
  return taskManagementApi
    .get$<Array<{ id: string, assignee: string }>>(
    `${TASK_MANAGEMENT_API_APPENDIX}/${ENTITIES.TASK}/lightweight?${urlQuery}`,
  );
};

export const claimTask = (taskId: string) => {
  return taskManagementApi.post$(`${TASK_MANAGEMENT_API_APPENDIX}/${ENTITIES.TASK}/${taskId}/claim`, {});
};

export const saveTask = (taskId: string, payload: TaskSubmissionPayload) => {
  return taskManagementApi.post$(`${TASK_MANAGEMENT_API_APPENDIX}/${ENTITIES.TASK}/${taskId}/save`, payload);
};
