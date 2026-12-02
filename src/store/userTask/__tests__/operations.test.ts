import { vi, describe, it } from 'vitest';
import { TestScheduler } from 'rxjs/testing';

import { notify, STATUSES } from 'reapop';
import { throwError } from 'rxjs';
import { AjaxError } from 'rxjs/ajax';
import i18next from 'i18next';

import * as api from 'api/taskManagement';
import * as formApi from 'api/formInteraction';
import i18n from 'localization';
import { ROUTES } from 'constants/routes';
import { conflictNotificationErrorProps, tryAgainNotificationErrorProps } from 'constants/errorProps';
import { FormSubmission } from '#web-components/components/Form/types';
import { getCriticalErrorProps } from '#shared/utils/apiHelpers';

import { BROWSER_PUSH_ACTION_TYPE } from '#shared/utils/common';
import {
  completeTaskRequest,
  completeTaskError,
  completeTaskSuccess,
  getFormSuccess,
  getTaskRequest,
  getTaskError,
  getTaskSuccess,
  signTaskRequest,
  signTaskSuccess,
  signTaskError,
  getPendingTaskRequest,
  getPendingTaskSuccess,
  getPendingTaskError,
  saveTaskSuccess,
  saveTaskRequest,
  saveTaskError,
} from '../slice';
import {
  completeSignTaskEpic,
  completeTaskEpic,
  getFormByTaskIdEpic,
  saveTaskEpic,
  getPendingTaskEpic,
} from '../operations';

vi.mock('api/taskManagement', () => {
  return {
    getTaskById: vi.fn(),
    completeTask: vi.fn(),
    completeSignTask: vi.fn(),
    getPendingTaskIdsList: vi.fn(),
    saveTask: vi.fn(),
  };
});

vi.mock('api/formInteraction', () => {
  return {
    getForm: vi.fn(),
  };
});

vi.mock('reapop', () => {
  const reapop = vi.importActual('reapop');
  return {
    ...reapop,
    notify: vi.fn(),
    STATUSES: {
      success: 'success',
      error: 'error',
      warning: 'warning',
      info: 'info',
    },
  };
});

function getNotifyObjMock(taskName: string) {
  return {
    message: i18next.t('pages:task.notification.success.message', { taskName }),
    type: STATUSES.success,
    title: { title: i18n.t('pages:task.notification.success.title') },
  };
}

const getTaskByIdApiMock = vi.mocked(api.getTaskById);
const getFormApiMock = vi.mocked(formApi.getForm);
const completeTaskApiMock = vi.mocked(api.completeTask);
const completeSignTaskApiMock = vi.mocked(api.completeSignTask);
const getPendingTaskIdsListApiMock = vi.mocked(api.getPendingTaskIdsList);
const saveTaskMock = vi.mocked(api.saveTask);
const notifyMock = vi.mocked(notify);
let testScheduler: TestScheduler;

describe('userTask operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getFormByTaskIdEpic', () => {
    it('should call getTaskSuccess and getFormSuccess actions', () => {
      const response = { response: { formKey: 'someFormKey' } };
      const fromApiResponse = { response: {} };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getTaskByIdApiMock.mockReturnValue(cold('--a', { a: response } as any));
        getFormApiMock.mockReturnValue(cold('--a', { a: fromApiResponse }));
        const action$ = hot('-a', {
          a: { type: getTaskRequest.type },
        }) as any;
        const output$ = getFormByTaskIdEpic(action$);

        expectObservable(output$).toBe('-----(ab)', {
          a: {
            type: getTaskSuccess.type,
            payload: response.response,
          },
          b: {
            type: getFormSuccess.type,
            payload: {},
          },
        });
      });
    });
    it('should call getTaskError when error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getTaskByIdApiMock.mockImplementation(() => {
          return throwError({ status: 500 });
        });
        const action$ = hot('-a', {
          a: { type: getTaskRequest.type },
        }) as any;
        const output$ = getFormByTaskIdEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getTaskError.type,
            payload: getCriticalErrorProps({
              serverResponse: { status: 500 } as AjaxError,
              options: {
                link: ROUTES.USER_TASK_LIST,
                title: i18n.t('pages:task.backLinkCaption'),
              },
              i18n,
            }),
          },
        });
      });
    });
  });

  describe('completeTaskEpic', () => {
    beforeEach(() => {
      notifyMock.mockImplementation((message, type, title) => ({
        message,
        type,
        title,
      }));
    });

    it('should call success action and redirect to USER_TASK page if PendingTasksList count === 1', () => {
      const response = {
        rootProcessInstanceId: 'someRootProcessInstanceId',
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        completeTaskApiMock.mockReturnValue(cold('--a', { a: { response } }));

        getPendingTaskIdsListApiMock.mockReturnValue(
          cold('--a', {
            a: {
              response: [
                {
                  id: 'someTaskId',
                  assignee: 'someAssignee',
                },
              ],
            },
          }),
        );
        const action$ = hot('-a', {
          a: {
            type: completeTaskRequest.type,
            payload: {
              taskId: 'someTaskId',
              formData: {
                data: { foo: 'bar' },
              },
              processInstanceId: 'someInstanceId',
              taskName: 'taskName',
            },
          },
        }) as any;
        const store$ = hot('-a', {
          a: {},
        }) as any;
        store$.value = { userTask: {} };
        const output$ = completeTaskEpic(action$, store$);

        expectObservable(output$).toBe('-----(abc)', {
          a: {
            type: completeTaskSuccess.type,
            payload: undefined,
          },
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK.replace(':taskId', 'someTaskId'),
              options: { state: { forceLeave: true } },
            },
          },
          c: getNotifyObjMock('taskName'),
        });
      });
    });

    it('should call completeTaskError when error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        completeTaskApiMock.mockImplementation(() => {
          return throwError(new AjaxError('some api error', {} as any, {}));
        });
        const action$ = hot('-a', {
          a: {
            type: completeTaskRequest.type,
            payload: {
              taskId: 'someTaskId',
              formData: {
                data: { foo: 'bar' },
              },
            },
          },
        }) as any;
        const store$ = hot('-a', {
          a: {},
        }) as any;
        store$.value = { userTask: {} };
        const output$ = completeTaskEpic(action$, store$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: completeTaskError.type,
            payload: [tryAgainNotificationErrorProps()],
          },
        });
      });
    });

    it('should call completeTaskError when server return 409 code error', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        completeTaskApiMock.mockImplementation(() => {
          return throwError({ status: 409 } as AjaxError);
        });
        const action$ = hot('-a', {
          a: {
            type: completeTaskRequest.type,
            payload: {
              taskId: 'someTaskId',
              formData: {
                data: { foo: 'bar' },
              },
            },
          },
        }) as any;
        const store$ = hot('-a', {
          a: {},
        }) as any;
        store$.value = { userTask: {} };
        const output$ = completeTaskEpic(action$, store$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: completeTaskError.type,
            payload: [conflictNotificationErrorProps()],
          },
        });
      });
    });
  });
  describe('completeSignTaskEpic', () => {
    beforeEach(() => {
      notifyMock.mockImplementation((message, type, title) => ({
        message,
        type,
        title,
      }));
    });

    it('should call success action and redirect to USER_TASK page if PendingTasksList count === 1', () => {
      const response = {
        rootProcessInstanceId: 'someRootProcessInstanceId',
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        completeSignTaskApiMock.mockReturnValue(cold('--a', { a: { response } }));
        getPendingTaskIdsListApiMock.mockReturnValue(
          cold('--a', {
            a: {
              response: [
                {
                  id: 'someTaskId',
                  processInstanceId: 'someInstanceId',
                  assignee: 'userName',
                },
              ],
            },
          }),
        );
        const action$ = hot('-a', {
          a: {
            type: signTaskRequest.type,
            payload: {
              taskId: 'someTaskId',
              formData: {
                data: { foo: 'bar' },
              },
              processInstanceId: 'someInstanceId',
              taskName: 'taskName',
            },
          },
        }) as any;
        const store$ = hot('-a', {
          a: {},
        }) as any;
        const output$ = completeSignTaskEpic(action$, store$);

        expectObservable(output$).toBe('-----(abc)', {
          a: {
            type: signTaskSuccess.type,
            payload: undefined,
          },
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK.replace(':taskId', 'someTaskId'),
              options: { state: { forceLeave: true } },
            },
          },
          c: getNotifyObjMock('taskName'),
        });
      });
    });

    it(
      'should redirect to USER_TASK_LIST page if PendingTasksList count = 1 and assignee = null',
      () => {
        const response = {
          rootProcessInstanceId: 'someRootProcessInstanceId',
        };

        testScheduler.run(({ hot, cold, expectObservable }) => {
          completeSignTaskApiMock.mockReturnValue(cold('--a', { a: { response } }));
          getPendingTaskIdsListApiMock.mockReturnValue(
            cold('--a', {
              a: {
                response: [
                  {
                    id: 'someTaskId',
                    processInstanceId: 'someInstanceId',
                    assignee: null,
                  },
                ],
              },
            }),
          );
          const action$ = hot('-a', {
            a: {
              type: signTaskRequest.type,
              payload: {
                taskId: 'someTaskId',
                formData: {
                  data: { foo: 'bar' },
                },
                processInstanceId: 'someInstanceId',
                taskName: 'taskName',
              },
            },
          }) as any;
          const store$ = hot('-a', {
            a: {},
          }) as any;
          const output$ = completeSignTaskEpic(action$, store$);

          expectObservable(output$).toBe('-----(abc)', {
            a: {
              type: signTaskSuccess.type,
              payload: undefined,
            },
            b: {
              type: BROWSER_PUSH_ACTION_TYPE,
              payload: {
                path: ROUTES.USER_TASK_LIST,
                options: { state: { forceLeave: true } },
              },
            },
            c: getNotifyObjMock('taskName'),
          });
        });
      },
    );

    it('should call completeTaskError when error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        completeSignTaskApiMock.mockImplementation(() => {
          return throwError(new AjaxError('some api error', {} as any, {}));
        });
        const action$ = hot('-a', {
          a: {
            type: signTaskRequest.type,
            payload: {
              taskId: 'someTaskId',
              formData: {
                data: { foo: 'bar' },
              },
            },
          },
        }) as any;
        const store$ = hot('-a', {
          a: {},
        }) as any;
        store$.value = { userTask: {} };
        const output$ = completeSignTaskEpic(action$, store$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: signTaskError.type,
            payload: [tryAgainNotificationErrorProps()],
          },
        });
      });
    });
    it('should call completeSignTaskError when server return 409 code error', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        completeSignTaskApiMock.mockImplementation(() => {
          return throwError({ status: 409 } as AjaxError);
        });
        const action$ = hot('-a', {
          a: {
            type: signTaskRequest.type,
            payload: {
              taskId: 'someTaskId',
              formData: {
                data: { foo: 'bar' },
              },
            },
          },
        }) as any;
        const store$ = hot('-a', {
          a: {},
        }) as any;
        store$.value = { userTask: {} };
        const output$ = completeSignTaskEpic(action$, store$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: signTaskError.type,
            payload: [conflictNotificationErrorProps()],
          },
        });
      });
    });
  });

  describe('getPendingTaskEpic', () => {
    it('should call success action', () => {
      const response = { response: [{ processInstanceId: 'processInstanceId', id: 'taskId' }] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getPendingTaskIdsListApiMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: { type: getPendingTaskRequest.type, payload: { processInstanceId: 'processInstanceId' } },
        }) as any;
        const output$ = getPendingTaskEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK.replace(':taskId', 'taskId'),
            },
          },
          b: {
            type: getPendingTaskSuccess.type,
            payload: undefined,
          },
        });
      });
    });
    it('should call error action when error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getPendingTaskIdsListApiMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: getPendingTaskRequest.type, payload: { taskId: 'taskId' } },
        }) as any;
        const output$ = getPendingTaskEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getPendingTaskError.type,
            payload: expect.any(Object),
          },
        });
      });
    });
  });

  describe('saveTaskEpic', () => {
    beforeEach(() => {
      notifyMock.mockImplementation((message) => ({ message }));
    });
    it('should call success action', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        saveTaskMock.mockReturnValue(cold('--a', { a: {} }));

        const action$ = hot('-a', {
          a: {
            type: saveTaskRequest.type,
            payload: {
              taskId: 'someTaskId',
              data: {} as FormSubmission,
            },
          },
        }) as any;

        const store$ = hot('-a', {
          a: {},
        }) as any;
        store$.value = { userTask: {} };

        const output$ = saveTaskEpic(action$, store$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: saveTaskSuccess.type,
            payload: {},
          },
          b: {
            message: i18n.t('domains:form.messages.dataSavedSuccessfully'),
          },
        });
      });
    });

    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        saveTaskMock.mockImplementation(() => {
          return throwError(new AjaxError('some api error', {} as any, {}));
        });
        const action$ = hot('-a', {
          a: {
            type: saveTaskRequest.type,
            payload: {
              taskId: 'someTaskId',
              formData: {
                data: {},
              },
            },
          },
        }) as any;

        const store$ = hot('-a', {
          a: {},
        }) as any;
        store$.value = { userTask: {} };

        const output$ = saveTaskEpic(action$, store$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: saveTaskError.type,
            payload: tryAgainNotificationErrorProps(),
          },
        });
      });
    });
  });
});
