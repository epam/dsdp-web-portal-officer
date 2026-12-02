import { TestScheduler } from 'rxjs/testing';
import * as historyApi from 'api/history';

import {
  getProcessInstancesHistoryRequest,
  getProcessInstancesHistorySuccess,
} from '../slice';
import { getProcessInstancesHistoryEpic } from '../operations';

vi.mock('api/history', () => {
  return {
    getProcessInstancesHistory: vi.fn(),
  };
});

const getProcessInstancesHistoryMock = vi.mocked(historyApi.getProcessInstancesHistory);
let testScheduler: TestScheduler;

describe('processInstancesHistory operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getProcessInstancesHistoryEpic', () => {
    it('should call success action', () => {
      const responseList = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getProcessInstancesHistoryMock.mockReturnValue(cold('-a-|', { a: responseList }));
        const action$ = hot('-a', {
          a: {
            type: getProcessInstancesHistoryRequest.type,
            payload: {
              filterParams: { page: 0, rowsPerPage: 10 },
            },
          },
        }) as any;
        const output$ = getProcessInstancesHistoryEpic(action$);

        expectObservable(output$).toBe('----a', {
          a: {
            type: getProcessInstancesHistorySuccess.type,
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
  });
});
