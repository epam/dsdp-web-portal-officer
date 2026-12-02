import { TestScheduler } from 'rxjs/testing';
import * as historyApi from 'api/history';

import { throwError } from 'rxjs';
import { AjaxError } from 'rxjs/ajax';
import { Order } from '#web-components/types/table';
import { getCriticalErrorProps } from '#shared/utils/apiHelpers';
import i18n from 'localization';
import { vi, expect, beforeEach } from 'vitest';
import {
  getCompletedTasksListRequest,
  getCompletedTasksListError,
  getCompletedTasksListSuccess,
} from '../slice';
import { getCompetedTasksListEpic } from '../operations';

vi.mock('api/history', () => {
  return {
    getCompletedTasksList: vi.fn(),
  };
});

const getCompletedTasksListMock = vi.mocked(historyApi.getCompletedTasksList);
let testScheduler: TestScheduler;

describe('completedTasks operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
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
        getCompletedTasksListMock.mockReturnValue(cold('--a|', { a: response }));
        const action$ = hot('-a', {
          a: {
            type: getCompletedTasksListRequest.type,
            payload: {
              filterParams: mockFilterParams,
            },
          },
        }) as any;
        const output$ = getCompetedTasksListEpic(action$);

        expectObservable(output$).toBe('----a', {
          a: {
            type: getCompletedTasksListSuccess.type,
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
        getCompletedTasksListMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: {
            type: getCompletedTasksListRequest.type,
            payload: {
              filterParams: mockFilterParams,
              isInitialRequest: true,
            },
          },
        }) as any;
        const output$ = getCompetedTasksListEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getCompletedTasksListError.type,
            payload: getCriticalErrorProps({ serverResponse: {} as AjaxError, i18n }),
          },
        });
      });
    });
  });
});
