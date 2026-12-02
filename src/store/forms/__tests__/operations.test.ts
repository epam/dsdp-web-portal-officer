import { TestScheduler } from 'rxjs/testing';
import * as api from 'api/formInteraction';
import { vi, describe, it } from 'vitest';
import { throwError } from 'rxjs';
import { defaultCriticalErrorProps } from '#shared/constants/errorProps';
import { forbiddenErrorProps, notFoundErrorProps } from 'constants/errorProps';
import { getFormEpic } from '../operations';
import {
  getFormError, getFormRequest, getFormSuccess,
} from '../slice';

vi.mock('api/formInteraction', () => {
  return {
    getForm: vi.fn(),
  };
});

const getFormMock = vi.mocked(api.getForm);
let testScheduler: TestScheduler;

describe('forms operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getFormEpic', () => {
    it('should call success action', () => {
      const response = { response: { title: 'title', name: 'name' } };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getFormMock.mockReturnValue(cold('--a', { a: response } as any));
        const action$ = hot('-a', {
          a: { type: getFormRequest.type },
        }) as any;
        const output$ = getFormEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getFormSuccess.type,
            payload: { title: 'title', name: 'name' },
          },
        });
      });
    });
    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getFormMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: getFormRequest.type },
        }) as any;
        const output$ = getFormEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getFormError.type,
            payload: defaultCriticalErrorProps,
          },
        });
      });
    });
    it('should call error action with 404', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getFormMock.mockImplementation(() => throwError({ status: 404 }));
        const action$ = hot('-a', {
          a: { type: getFormRequest.type },
        }) as any;
        const output$ = getFormEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getFormError.type,
            payload: notFoundErrorProps(),
          },
        });
      });
    });
    it('should call error action with 403', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getFormMock.mockImplementation(() => throwError({ status: 403 }));
        const action$ = hot('-a', {
          a: { type: getFormRequest.type },
        }) as any;
        const output$ = getFormEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getFormError.type,
            payload: forbiddenErrorProps(),
          },
        });
      });
    });
  });
});
