import { combineEpics } from 'redux-observable';
import { Action } from '@reduxjs/toolkit';

import { RootState } from './rootReducer';
import {
  getProcessDefinitionsEpic,
  getProcessDefinitionsCountEpic,
  getGroupedProcessDefinitionsEpic,
  startProcessEpic,
  startProcessWithFormEpic,
  getFormByProcessDefinitionKeyEpic,
} from './processDefinitions';
import { getProcessInstancesEpic, getProcessInstancesCountEpic } from './processInstances';
import { getProcessInstancesHistoryEpic } from './processInstancesHistory';
import { getPendingTasksCountEpic, getUserTasksListEpic, claimUserTaskEpic } from './pendingTasks';
import {
  completeSignTaskEpic, completeTaskEpic, getFormByTaskIdEpic, saveTaskEpic, getPendingTaskEpic,
} from './userTask';
import { getCompetedTasksListEpic } from './completedTasks';
import { handleNonCriticalErrorsEpic } from './asyncAction';
import { getUserInfoEpic, userLoginEpic } from './currentUser';
import { additionalOnboardingProcessEpic, onboardingProcessEpic } from './onboarding';
import {
  activateChannelEpic,
  deactivateChannelEpic,
  getUserSettingsEpic,
  validateChannelEpic,
  verifyChannelEpic,
} from './settings';
import { acknowledgeNotificationEpic, getNotificationListEpic } from './userNotifications';
import { getCardEpic, getCardListEpic } from './cards';
import { getFormEpic } from './forms';
import {
  getDashboardEpic,
  getDashboardListEpic,
  getParameterOptionsEpic,
  getWidgetResultEpic,
  refreshDashboardEpic,
  setParameterValuesEpic,
  setWidgetParameterValuesEpic,
} from './dashboards';

export const rootEpic = combineEpics<Action, Action, RootState>(
  getProcessDefinitionsEpic,
  getProcessDefinitionsCountEpic,
  getFormByProcessDefinitionKeyEpic,
  getProcessInstancesEpic,
  getProcessInstancesCountEpic,
  getProcessInstancesHistoryEpic,
  getPendingTasksCountEpic,
  getUserTasksListEpic,
  startProcessEpic,
  startProcessWithFormEpic,
  getFormByTaskIdEpic,
  completeTaskEpic,
  getCompetedTasksListEpic,
  handleNonCriticalErrorsEpic,
  completeSignTaskEpic,
  userLoginEpic,
  getUserInfoEpic,
  claimUserTaskEpic,
  getGroupedProcessDefinitionsEpic,
  saveTaskEpic,
  onboardingProcessEpic,
  additionalOnboardingProcessEpic,
  getPendingTaskEpic,
  activateChannelEpic,
  deactivateChannelEpic,
  getUserSettingsEpic,
  validateChannelEpic,
  verifyChannelEpic,
  getNotificationListEpic,
  acknowledgeNotificationEpic,
  getCardListEpic,
  getCardEpic,
  getFormEpic,
  getDashboardListEpic,
  getDashboardEpic,
  getWidgetResultEpic,
  setParameterValuesEpic,
  setWidgetParameterValuesEpic,
  refreshDashboardEpic,
  getParameterOptionsEpic,
);
