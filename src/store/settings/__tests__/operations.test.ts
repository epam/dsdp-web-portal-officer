import {
  vi, describe, it,
  beforeEach, expect,
} from 'vitest';
import { TestScheduler } from 'rxjs/testing';
import * as api from 'api/settings';
import { throwError } from 'rxjs';
import { ROUTES } from 'constants/routes';
import { BROWSER_PUSH_ACTION_TYPE } from '#shared/utils/common';
import {
  getUserSettingsEpic, activateChannelEpic, validateChannelEpic, deactivateChannelEpic, verifyChannelEpic,
} from '../operations';
import {
  getSettingsRequest,
  getSettingsError,
  getSettingsSuccess,
  activateChannelRequest,
  activateChannelSuccess,
  activateChannelError,
  validateChannelSuccess,
  validateChannelRequest,
  validateChannelError,
  deactivateChannelSuccess,
  deactivateChannelRequest,
  deactivateChannelError,
  verifyChannelRequest,
  verifyChannelSuccess,
  verifyChannelError,
} from '../slice';

vi.mock('api/settings', () => {
  return {
    getSettings: vi.fn(),
    activateChannel: vi.fn(),
    deactivateChannel: vi.fn(),
    validateChannel: vi.fn(),
    verifyChannel: vi.fn(),
  };
});

const getUserSettingsMock = vi.mocked(api.getSettings);
const activateChannelMock = vi.mocked(api.activateChannel);
const deactivateChannelMock = vi.mocked(api.deactivateChannel);
const validateChannelMock = vi.mocked(api.validateChannel);
const verifyChannelMock = vi.mocked(api.verifyChannel);
let testScheduler: TestScheduler;

describe('currentUser operations', () => {
  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  describe('getUserSettingsEpic', () => {
    it('should call success action', () => {
      const response = {
        settings_id: 'id',
        channels: [{ channel: 'email', address: 'test@mail.com' }],
      };

      testScheduler.run(({ hot, cold, expectObservable }) => {
        getUserSettingsMock.mockReturnValue(cold('--a', { a: { response } }));
        const action$ = hot('-a', {
          a: { type: getSettingsRequest.type },
        }) as any;
        const output$ = getUserSettingsEpic(action$);

        expectObservable(output$).toBe('---a', {
          a: {
            type: getSettingsSuccess.type,
            payload: response,
          },
        });
      });
    });

    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        getUserSettingsMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: getSettingsRequest.type },
        }) as any;
        const output$ = getUserSettingsEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: getSettingsError.type,
            payload: expect.any(Object),
          },
        });
      });
    });
  });

  describe('activateChannelEpic', () => {
    const payload = {
      address: 'test@test.com',
      channel: 'email',
    };

    it('should call success action', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        activateChannelMock.mockReturnValue(cold('--a', {}));
        const action$ = hot('-a', {
          a: { type: activateChannelRequest.type, payload },
        }) as any;

        const output$ = activateChannelEpic(action$);

        expectObservable(output$).toBe('---(abcd)', {
          a: {
            type: activateChannelSuccess.type,
            payload: undefined,
          },
          b: {
            type: getSettingsRequest.type,
            payload: undefined,
          },
          c: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: ROUTES.PROFILE,
            },
          },
          d: {
            payload: expect.any(Object),
            type: 'reapop/upsertNotification',
          },
        });
      });
    });

    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        activateChannelMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: activateChannelRequest.type, payload },
        }) as any;
        const output$ = activateChannelEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: activateChannelError.type,
            payload: expect.any(Object),
          },
        });
      });
    });
  });

  describe('deactivateChannelEpic', () => {
    const payload = {
      address: 'test@test.com',
      channel: 'email',
    };

    it('should call success action', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        deactivateChannelMock.mockReturnValue(cold('--a', {}));
        const action$ = hot('-a', {
          a: { type: deactivateChannelRequest.type, payload },
        }) as any;

        const output$ = deactivateChannelEpic(action$);

        expectObservable(output$).toBe('---(abc)', {
          a: {
            type: deactivateChannelSuccess.type,
            payload: undefined,
          },
          b: {
            type: getSettingsRequest.type,
            payload: undefined,
          },
          c: {
            payload: expect.any(Object),
            type: 'reapop/upsertNotification',
          },
        });
      });
    });

    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        deactivateChannelMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: deactivateChannelRequest.type, payload },
        }) as any;
        const output$ = deactivateChannelEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: deactivateChannelError.type,
            payload: expect.any(Object),
          },
        });
      });
    });
  });

  describe('validateChannelEpic', () => {
    const payload = {
      address: 'test@test.com',
      channel: 'email',
    };
    it('should call success action', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        validateChannelMock.mockReturnValue(cold('--a', {}));
        const action$ = hot('-a', {
          a: { type: validateChannelRequest.type, payload },
        }) as any;

        const output$ = validateChannelEpic(action$);

        expectObservable(output$).toBe('---(ab)', {
          a: {
            type: validateChannelSuccess.type,
            payload: undefined,
          },
          b: {
            type: BROWSER_PUSH_ACTION_TYPE,
            payload: {
              path: '/profile/email/confirm?address=test@test.com',
            },
          },
        });
      });
    });

    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        validateChannelMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: validateChannelRequest.type, payload },
        }) as any;
        const output$ = validateChannelEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: validateChannelError.type,
            payload: expect.any(Object),
          },
        });
      });
    });
  });

  describe('verifyChannelEpic', () => {
    const payload = {
      address: 'test@test.com',
      channel: 'email',
    };
    it('should call success action', () => {
      testScheduler.run(({ hot, cold, expectObservable }) => {
        verifyChannelMock.mockReturnValue(cold('--a', {
          a: {
            response: {
              response: {},
            },
          },
        }));
        const action$ = hot('-a', {
          a: { type: verifyChannelRequest.type, payload },
        }) as any;

        const output$ = verifyChannelEpic(action$);

        expectObservable(output$).toBe('---(a)', {
          a: {
            type: verifyChannelSuccess.type,
            payload: { expirationTime: 0 },
          },
        });
      });
    });

    it('should call error action', () => {
      testScheduler.run(({ hot, expectObservable }) => {
        verifyChannelMock.mockImplementation(() => throwError(new Error('some api error')));
        const action$ = hot('-a', {
          a: { type: verifyChannelRequest.type, payload },
        }) as any;
        const output$ = verifyChannelEpic(action$);

        expectObservable(output$).toBe('-a', {
          a: {
            type: verifyChannelError.type,
            payload: expect.any(Object),
          },
        });
      });
    });
  });
});
