import { TestScheduler } from 'rxjs/testing';
import * as api from 'api/processInstance';

import { throwError } from 'rxjs';
import { ERROR_TYPE } from '#shared/types/common';
import i18n from 'localization';
import { defaultCriticalErrorProps, tryAgainNotificationErrorProps } from 'constants/errorProps';
import {
  getProcessInstancesRequest,
  getProcessInstancesSuccess,
  getProcessInstancesCountRequest,
  getProcessInstancesCountSuccess,
  getProcessInstancesError,
  getProcessInstancesCountError,
} from '../slice';
import { getProcessInstancesEpic, getProcessInstancesCountEpic } from '../operations';

vi.mock('api/processInstance', () => {
  return {
    getProcessInstancesCount: vi.fn(),
    getProcessInstancesList: vi.fn(),
  };
});

const getProcessListInstancesMock = vi.mocked(api.getProcessInstancesList);
const getProcessInstancesCountMock = vi.mocked(api.getProcessInstancesCount);
let testScheduler: TestScheduler;

describe('processInstances operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getProcessInstancesEpic', () => {
    it('should call success action', () => {
      const response = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessListInstancesMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: {
            type: getProcessInstancesRequest.type,
            payload: {
              filterParams: { page: 0, rowsPerPage: 10 },
            },
          },
        }) as any;
        const output$ = getProcessInstancesEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getProcessInstancesSuccess.type,
            payload: {
              list: [],
              filterParams: {
                page: 0, rowsPerPage: 10,
              },
            },
          },
        });
      });
    });
    it.skip('should call error action with non critical error', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessListInstancesMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: {
            type: getProcessInstancesRequest.type,
            payload: {
              filterParams: { page: 0, rowsPerPage: 10 },
            },
          },
        }) as any;
        const output$ = getProcessInstancesEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessInstancesError.type,
            payload: tryAgainNotificationErrorProps(),
          },
        });
      });
    });

    it.skip('should call error action with critical error', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessListInstancesMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: {
            type: getProcessInstancesRequest.type,
            payload: {
              filterParams: { page: 0, rowsPerPage: 10 },
              isInitialRequest: true,
            },
          },
        }) as any;
        const output$ = getProcessInstancesEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessInstancesError.type,
            payload: defaultCriticalErrorProps,
          },
        });
      });
    });
  });

  describe('getProcessInstancesCountEpic', () => {
    it('should call success action', () => {
      const response = { response: { count: 2 } };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessInstancesCountMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: { type: getProcessInstancesCountRequest.type },
        }) as any;
        const output$ = getProcessInstancesCountEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getProcessInstancesCountSuccess.type,
            payload: 2,
          },
        });
      });
    });
    it.skip('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getProcessInstancesCountMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: getProcessInstancesCountRequest.type },
        }) as any;
        const output$ = getProcessInstancesCountEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getProcessInstancesCountError.type,
            payload: {
              type: ERROR_TYPE.NOTIFICATION,
              componentProps: {
                title: i18n.t('errors:notification.processInstancesCount.title'),
              },
            },
          },
        });
      });
    });
  });
});
