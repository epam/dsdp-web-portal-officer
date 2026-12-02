import { TestScheduler } from 'rxjs/testing';
import * as api from 'api/cards';
import { throwError } from 'rxjs';
import { defaultCriticalErrorProps } from '#shared/constants/errorProps';
import { forbiddenErrorProps, notFoundErrorProps } from 'constants/errorProps';
import { getCardListEpic, getCardEpic } from '../operations';
import {
  getCardError, getCardListError, getCardListRequest, getCardListSuccess, getCardRequest, getCardSuccess,
} from '../slice';

vi.mock('api/cards', () => {
  return {
    getCard: vi.fn(),
    getCardList: vi.fn(),
  };
});

const getCardListMock = vi.mocked(api.getCardList);
const getCardMock = vi.mocked(api.getCard);
let testScheduler: TestScheduler;

describe('cards operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getCardListEpic', () => {
    it('should call success action', () => {
      const response = { response: [] };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getCardListMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: { type: getCardListRequest.type },
        }) as any;
        const output$ = getCardListEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getCardListSuccess.type,
            payload: [],
          },
        });
      });
    });
    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getCardListMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: getCardListRequest.type },
        }) as any;
        const output$ = getCardListEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getCardListError.type,
            payload: defaultCriticalErrorProps,
          },
        });
      });
    });
  });
  describe('getCardEpic', () => {
    it('should call success action', () => {
      const response = { response: { title: 'title', name: 'name' } };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getCardMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: { type: getCardRequest.type },
        }) as any;
        const output$ = getCardEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getCardSuccess.type,
            payload: { title: 'title', name: 'name' },
          },
        });
      });
    });
    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getCardMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: getCardRequest.type },
        }) as any;
        const output$ = getCardEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getCardError.type,
            payload: defaultCriticalErrorProps,
          },
        });
      });
    });
    it('should call error action 404', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getCardMock.mockImplementation(() => throwError({ status: 404 }));
        const action$ = hot('-a', {
          a: { type: getCardRequest.type },
        }) as any;
        const output$ = getCardEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getCardError.type,
            payload: notFoundErrorProps(),
          },
        });
      });
    });
    it('should call error action 403', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getCardMock.mockImplementation(() => throwError({ status: 403 }));
        const action$ = hot('-a', {
          a: { type: getCardRequest.type },
        }) as any;
        const output$ = getCardEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getCardError.type,
            payload: forbiddenErrorProps(),
          },
        });
      });
    });
  });
});
