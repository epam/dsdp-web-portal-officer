import {
  vi, describe, it, beforeEach, expect,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import { throwError } from 'rxjs';
import i18next from 'i18next';
import { AjaxError } from 'rxjs/ajax';
import { notify } from 'reapop';

import * as api from 'api/taskManagement';
import { ERROR_TYPE } from '#shared/types/common';
import { tryAgainNotificationErrorProps } from 'constants/errorProps';
import { Order } from '#web-components/types/table';
import { getCriticalErrorProps } from '#shared/utils/apiHelpers';
import i18n from 'localization';
import {
  getPendingTasksCountRequest,
  getPendingTasksCountError,
  getPendingTasksCountSuccess,
  getPendingTasksListRequest,
  getPendingTasksListError,
  getPendingTasksListSuccess,
  claimTaskRequest,
  claimTaskError,
  claimTaskSuccess,
} from '../slice';
import {
  claimUserTaskEpic,
  getPendingTasksCountEpic,
  getUserTasksListEpic,
} from '../operations';

vi.mock('api/taskManagement', () => {
  return {
    getPendingTasksCount: vi.fn(),
    getPendingTasksList: vi.fn(),
    claimTask: vi.fn(),
  };
});

vi.mock('reapop', () => {
  const reapop = vi.importActual('reapop');
  return {
    ...reapop,
    notify: vi.fn(),
    STATUSES: {
      success: 'success',
      warning: 'warning',
    },
  };
});

const getPendingTasksCountMock = vi.mocked(api.getPendingTasksCount);
const getPendingTasksListMock = vi.mocked(api.getPendingTasksList);
const claimTaskMock = vi.mocked(api.claimTask);
const notifyMock = vi.mocked(notify);
let testScheduler: TestScheduler;

describe('pendingTasks operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getPendingTasksCountEpic', () => {
    it('should call success action', () => {
      const response = { response: { count: 42 } };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getPendingTasksCountMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: { type: getPendingTasksCountRequest.type },
        }) as any;
        const output$ = getPendingTasksCountEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getPendingTasksCountSuccess.type,
            payload: 42,
          },
        });
      });
    });
    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getPendingTasksCountMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: getPendingTasksCountRequest.type },
        }) as any;
        const output$ = getPendingTasksCountEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getPendingTasksCountError.type,
            payload: {
              type: ERROR_TYPE.NOTIFICATION,
              componentProps: {
                title: i18next.t('errors:notification.pendingTasksCount.title'),
              },
            },
          },
        });
      });
    });
  });

  describe('getUserTasksListEpic', () => {
    const mockFilterParams = {
      page: 0,
      rowsPerPage: 5,
      order: Order.desc,
      orderField: 'test',
    };

    it('should call success action', () => {
      const response = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getPendingTasksListMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: {
            type: getPendingTasksListRequest.type,
            payload: {
              filterParams: mockFilterParams,
            },
          },
        }) as any;
        const output$ = getUserTasksListEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getPendingTasksListSuccess.type,
            payload: {
              filterParams: mockFilterParams,
              list: [],
            },
          },
        });
      });
    });

    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getPendingTasksListMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: {
            type: getPendingTasksListRequest.type,
            payload: {
              filterParams: mockFilterParams,
              isInitialRequest: true,
            },
          },
        }) as any;
        const output$ = getUserTasksListEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getPendingTasksListError.type,
            payload: getCriticalErrorProps({ serverResponse: {} as AjaxError, i18n }),
          },
        });
      });
    });
  });

  describe('claimUserTaskEpic', () => {
    beforeEach(() => {
      notifyMock.mockImplementation((message, type) => ({ message, type } as any));
    });

    it('should call success action', () => {
      const response = { response: {} };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        claimTaskMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: {
            type: claimTaskRequest.type,
            payload: { taskId: 'taskId', taskName: 'taskName' },
          },
        }) as any;
        const output$ = claimUserTaskEpic(action$);

        expectObservable(output$).toBe('---(abc)', {
          a: {
            type: claimTaskSuccess.type,
            payload: undefined,
          },
          b: {
            type: getPendingTasksListRequest.type,
            payload: {
              filterParams: {
                order: 'desc',
                orderField: 'created',
                page: 0,
                rowsPerPage: 10,
              },
              isInitialRequest: true,
            },
          },
          c: {
            message: i18next.t(
              'pages:tasksList.components.pendingTasksTable.notification.success.message',
              { taskName: 'taskName' },
            ),
            type: 'success',
          },
        });
      });
    });

    it('should call error action and display default message', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        claimTaskMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: {
            type: claimTaskRequest.type,
            payload: { taskId: 'taskId', taskName: 'taskName' },
          },
        }) as any;
        const output$ = claimUserTaskEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: claimTaskError.type,
            payload: tryAgainNotificationErrorProps(),
          },
        });
      });
    });

    it('should call error action and display warning message', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        claimTaskMock.mockImplementation(() => throwError({ status: 404 }));
        const action$ = hot('-a', {
          a: {
            type: claimTaskRequest.type,
            payload: { taskId: 'taskId', taskName: 'taskName' },
          },
        }) as any;
        const output$ = claimUserTaskEpic(action$);

        expectObservable(output$).toBe('-(ab)', {
          a: {
            type: getPendingTasksListRequest.type,
            payload: {
              filterParams: {
                order: 'desc',
                orderField: 'created',
                page: 0,
                rowsPerPage: 10,
              },
              isInitialRequest: true,
            },
          },
          b: {
            type: claimTaskError.type,
            payload: {
              message: i18next.t(
                'pages:tasksList.components.pendingTasksTable.notification.warning.message',
                { taskName: 'taskName' },
              ),
              notifyType: 'warning',
              traceId: undefined,
              type: ERROR_TYPE.NOTIFICATION,
            },
          },
        });
      });
    });
  });
});
