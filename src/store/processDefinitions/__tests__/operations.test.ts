import {
  vi, describe, it, expect,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import * as api from 'api/processDefinition';
import * as taskApi from 'api/taskManagement';
import * as formApi from 'api/formInteraction';

import { ROUTES, TAB_ROUTES } from 'constants/routes';
import { throwError } from 'rxjs';
import {
  defaultCriticalErrorProps,
  processDefinitionFormNotFoundErrorProps,
  processDefinitionNotFoundErrorProps,
  tryAgainNotificationErrorProps,
} from 'constants/errorProps';
import { ERROR_TYPE } from '#shared/types/common';
import i18n from 'localization';
import { BROWSER_PUSH_ACTION_TYPE } from '#shared/utils/common';
import {
  getProcessDefinitionsRequest,
  getProcessDefinitionsSuccess,
  getProcessDefinitionsCountRequest,
  getProcessDefinitionsCountSuccess,
  startProcessRequest,
  startProcessSuccess,
  startProcessError,
  getProcessDefinitionsError,
  getProcessDefinitionsCountError,
  getProcessDefinitionFormRequest,
  getProcessDefinitionFormSuccess,
  getProcessDefinitionSuccess,
  getProcessDefinitionError,
  getProcessDefinitionFormError,
  startProcessWithFormRequest,
  startProcessWithFormSuccess,
  startProcessWithFormError,
} from '../slice';
import {
  getProcessDefinitionsEpic,
  getProcessDefinitionsCountEpic,
  startProcessEpic,
  getFormByProcessDefinitionKeyEpic,
  startProcessWithFormEpic,
} from '../operations';

vi.mock('api/processDefinition', () => {
  return {
    getProcessListDefinitions: vi.fn(),
    getProcessDefinitionsCount: vi.fn(),
    startProcess: vi.fn(),
    startProcessWithForm: vi.fn(),
    getProcessDefinitionByKey: vi.fn(),
  };
});

vi.mock('api/taskManagement', () => {
  return {
    getPendingTaskIdsList: vi.fn(),
  };
});

vi.mock('api/formInteraction', () => {
  return {
    getForm: vi.fn(),
  };
});

vi.mock('../selectors', () => {
  return {
    selectProcessDefinitionForm: () => {},
  };
});

const getProcessListDefinitionsMock = vi.mocked(api.getProcessListDefinitions);
const getProcessDefinitionsCountMock = vi.mocked(api.getProcessDefinitionsCount);
const startProcessApiMock = vi.mocked(api.startProcess);
const startProcessWithFormApiMock = vi.mocked(api.startProcessWithForm);
const getProcessDefinitionByKeyApiMock = vi.mocked(api.getProcessDefinitionByKey);
const getPendingTaskIdsListMock = vi.mocked(taskApi.getPendingTaskIdsList);
const getFormApiMock = vi.mocked(formApi.getForm);
let testScheduler: TestScheduler;

describe('processDefinitions operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getProcessDefinitionsEpic', () => {
    it('should call success action', () => {
      const response = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessListDefinitionsMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionsRequest.type },
        }) as any;
        const output$ = getProcessDefinitionsEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getProcessDefinitionsSuccess.type,
            payload: [],
          },
        });
      });
    });
    it('should call error action when api error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessListDefinitionsMock.mockImplementation(() => {
          return throwError(new Error('some api error'));
        });
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionsRequest.type },
        }) as any;
        const output$ = getProcessDefinitionsEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessDefinitionsError.type,
            payload: defaultCriticalErrorProps,
          },
        });
      });
    });
  });
  describe('getFormByProcessDefinitionKeyEpic', () => {
    it('should call success action', () => {
      const processResponse = { response: { formKey: 'superFormKey' } };
      const formResponse = { response: { components: ['someComponents'] } };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessDefinitionByKeyApiMock.mockReturnValue(cold('--a', { a: processResponse }));
        getFormApiMock.mockReturnValue(cold('--b', { b: formResponse }));
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionFormRequest.type, payload: 'superProcessId' },
        }) as any;
        const output$ = getFormByProcessDefinitionKeyEpic(action$);

        expectObservable(output$).toBe('-----(ab)', {
          a: {
            type: getProcessDefinitionSuccess.type,
            payload: processResponse.response,
          },
          b: {
            type: getProcessDefinitionFormSuccess.type,
            payload: formResponse.response,
          },
        });
      });
    });
    it('should call error action when api error with status 404 occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessDefinitionByKeyApiMock.mockImplementation(() => {
          return throwError({ status: 404 });
        });
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionFormRequest.type },
        }) as any;
        const output$ = getFormByProcessDefinitionKeyEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessDefinitionError.type,
            payload: processDefinitionNotFoundErrorProps(),
          },
        });
      });
    });
    it('should call form not found error action when form api error with status 404 occurs', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        const processResponse = { response: { formKey: 'superFormKey' } };
        getProcessDefinitionByKeyApiMock.mockReturnValue(cold('--a', { a: processResponse }));

        getFormApiMock.mockImplementation(() => {
          return throwError({ status: 404 });
        });
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionFormRequest.type },
        }) as any;
        const output$ = getFormByProcessDefinitionKeyEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getProcessDefinitionFormError.type,
            payload: processDefinitionFormNotFoundErrorProps(),
          },
        });
      });
    });
    it('should call error action when api error thin non 404 status occurs', () => {
      testScheduler = new TestScheduler((actual, expected) => {
        expect(actual).toMatchObject(expected);
      });

      testScheduler.run(({ hot, expectObservable }) => {
        getProcessDefinitionByKeyApiMock.mockImplementation(() => {
          return throwError({});
        });
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionFormRequest.type },
        }) as any;
        const output$ = getFormByProcessDefinitionKeyEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessDefinitionError.type,
            payload: { type: ERROR_TYPE.CRITICAL },
          },
        });
      });
    });
  });

  describe('getProcessDefinitionsCountEpic', () => {
    it('should call success action', () => {
      const response = { response: { count: 2 } };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessDefinitionsCountMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionsCountRequest.type },
        }) as any;
        const output$ = getProcessDefinitionsCountEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getProcessDefinitionsCountSuccess.type,
            payload: 2,
          },
        });
      });
    });
    it('should call error action when error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessDefinitionsCountMock.mockImplementation(() => {
          return throwError(new Error('some api error'));
        });
        const action$ = hot('-a', {
          a: { type: getProcessDefinitionsCountRequest.type },
        }) as any;
        const output$ = getProcessDefinitionsCountEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessDefinitionsCountError.type,
            payload: {
              type: ERROR_TYPE.NOTIFICATION,
              componentProps: {
                title: i18n.t('errors:notification.processDefinitionsCount.title'),
              },
            },
          },
        });
      });
    });
  });

  describe('startProcessEpic', () => {
    it('should redirect to USER_TASK_LIST if there were multiple tasks added', () => {
      const response = { response: { ended: false } };
      const taskResponse = { response: [{}, {}] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        startProcessApiMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        getPendingTaskIdsListMock.mockReturnValue(
          cold('a', { a: taskResponse }),
        );
        const action$ = hot('-a', {
          a: { type: startProcessRequest.type, payload: {} },
        }) as any;
        const output$ = startProcessEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK_LIST,
              options: { state: { forceLeave: true } },
            },
          },
          b: {
            type: startProcessSuccess.type,
          },
        });
      });
    });

    it('should redirect to USER_TASK page if there were only one task added and it has assignee', () => {
      const response = { response: { ended: false } };
      const taskResponse = { response: [{ id: '2', assignee: 'assignee' }] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        startProcessApiMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        getPendingTaskIdsListMock.mockReturnValue(
          cold('a', { a: taskResponse }),
        );
        const action$ = hot('-a', {
          a: { type: startProcessRequest.type, payload: {} },
        }) as any;
        const output$ = startProcessEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK.replace(':taskId', '2'),
              options: { state: { forceLeave: true } },
            },
          },
          b: {
            type: startProcessSuccess.type,
          },
        });
      });
    });

    it('should redirect to USER_TASK_LIST page if there were only one task added but it has no assignee', () => {
      const response = { response: { ended: false } };
      const taskResponse = { response: [{ id: '2' }] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        startProcessApiMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        getPendingTaskIdsListMock.mockReturnValue(
          cold('a', { a: taskResponse }),
        );
        const action$ = hot('-a', {
          a: { type: startProcessRequest.type, payload: {} },
        }) as any;
        const output$ = startProcessEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK_LIST,
              options: { state: { forceLeave: true } },
            },
          },
          b: {
            type: startProcessSuccess.type,
          },
        });
      });
    });

    it('should redirect to PROCESS_INSTANCE_LIST ENDED tab if process ended ', () => {
      const response = { response: { ended: true } };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        startProcessApiMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        const action$ = hot('-a', {
          a: { type: startProcessRequest.type, payload: {} },
        }) as any;
        const output$ = startProcessEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: TAB_ROUTES.PROCESS_INSTANCE_LIST_ENDED,
              options: { state: { forceLeave: true } },
            },
          },
          b: {
            type: startProcessSuccess.type,
          },
        });
      });
    });

    it('should call error action when error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        startProcessApiMock.mockImplementation(() => {
          return throwError(new Error('some api error'));
        });
        const action$ = hot('-a', {
          a: { type: startProcessRequest.type, payload: {} },
        }) as any;
        const output$ = startProcessEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: startProcessError.type,
            payload: tryAgainNotificationErrorProps(),
          },
        });
      });
    });
  });
  describe('startProcessWithFormEpic', () => {
    const formSubmission = { formData: { data: { someKey: 'someValue' } } };
    it('should redirect to USER_TASK_LIST if there were multiple tasks added', () => {
      const response = { response: { ended: false } };
      const taskResponse = { response: [{}, {}] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        startProcessWithFormApiMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        getPendingTaskIdsListMock.mockReturnValue(
          cold('a', { a: taskResponse }),
        );
        const action$ = hot('-a', {
          a: { type: startProcessWithFormRequest.type, payload: formSubmission },
        }) as any;
        const store$ = hot('-a', {
          a: {},
        }) as any;
        const output$ = startProcessWithFormEpic(action$, store$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK_LIST,
              options: { state: { forceLeave: true } },
            },
          },
          b: {
            type: startProcessWithFormSuccess.type,
          },
        });
      });
    });

    it('should redirect to USER_TASK page if there were only one task added', () => {
      const response = { response: { ended: false } };
      const taskResponse = { response: [{ id: '2', assignee: 'assignee' }] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        startProcessWithFormApiMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        getPendingTaskIdsListMock.mockReturnValue(
          cold('a', { a: taskResponse }),
        );
        const action$ = hot('-a', {
          a: { type: startProcessWithFormRequest.type, payload: formSubmission },
        }) as any;
        const store$ = hot('-a', {
          a: {},
        }) as any;
        const output$ = startProcessWithFormEpic(action$, store$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.USER_TASK.replace(':taskId', '2'),
              options: { state: { forceLeave: true } },
            },
          },
          b: {
            type: startProcessWithFormSuccess.type,
          },
        });
      });
    });

    it('should redirect to PROCESS_INSTANCE_LIST ENDED tab if process ended ', () => {
      const response = { response: { ended: true } };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        startProcessWithFormApiMock.mockReturnValue(
          cold('--a', { a: response } as any),
        );
        const action$ = hot('-a', {
          a: { type: startProcessWithFormRequest.type, payload: formSubmission },
        }) as any;
        const store$ = hot('-a', {
          a: {},
        }) as any;
        const output$ = startProcessWithFormEpic(action$, store$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: TAB_ROUTES.PROCESS_INSTANCE_LIST_ENDED,
              options: { state: { forceLeave: true } },
            },
          },
          b: {
            type: startProcessWithFormSuccess.type,
          },
        });
      });
    });

    it('should call error action when error occurs', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        startProcessWithFormApiMock.mockImplementation(() => {
          return throwError(new Error('some api error'));
        });
        const action$ = hot('-a', {
          a: { type: startProcessWithFormRequest.type, payload: formSubmission },
        }) as any;
        const store$ = hot('-a', {}) as any;
        const output$ = startProcessWithFormEpic(action$, store$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: startProcessWithFormError.type,
            payload: [tryAgainNotificationErrorProps()],
          },
        });
      });
    });
  });
});
