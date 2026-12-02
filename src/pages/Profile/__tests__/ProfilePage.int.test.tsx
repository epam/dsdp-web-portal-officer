import React from 'react';
import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';

import { getCommonReduxMockState } from 'utils/testUtils';
import { deactivateChannelRequest, getSettingsClean, getSettingsRequest } from 'store/settings';
import { getActionName } from 'store/asyncAction/utils';
import { requestActionPostfix } from 'store/asyncAction/constants';
import { ROUTES } from 'constants/routes';
import { ChannelType } from 'types/settings';
import {
  portalRender as render,
  act,
  fireEvent,
  screen,
} from '#shared/utils/testUtils';

import ProfilePage from '../ProfilePage';

const { navigateMock } = vi.hoisted(() => ({ navigateMock: vi.fn() }));

vi.mock('react-router', async (importOriginal) => {
  const router: typeof import('react-router') = await importOriginal();
  return {
    ...router,
    useNavigate: () => navigateMock,
  };
});

const media = vi.hoisted(() => ({ isSmall: false }));

vi.mock('@material-ui/core', async (importOriginal) => {
  const mui: typeof import('@material-ui/core') = await importOriginal();
  return {
    ...mui,
    // invoke the query callback with a stub theme so breakpoint selectors are exercised
    useMediaQuery: vi.fn((query: unknown) => {
      if (typeof query === 'function') {
        query({ breakpoints: new Proxy({}, { get: () => () => '' }) });
      }
      return media.isSmall;
    }),
  };
});

const EMAIL = 'test@mail.com';
const settingsKey = getActionName(getSettingsRequest.type, requestActionPostfix);

const user = {
  fullName: 'John Doe',
  name: 'john',
  drfo: '1234567890',
  edrpou: '87654321',
};

function getState({
  info = user as Record<string, unknown> | undefined,
  email = undefined as { address?: string, activated: boolean } | undefined,
  error = false,
} = {}) {
  return getCommonReduxMockState({
    currentUser: { info },
    settings: {
      settings: {
        settingsId: '1',
        channels: email ? [{ channel: ChannelType.EMAIL, ...email }] : [],
      },
    },
    asyncAction: {
      asyncActionMap: error
        ? { [settingsKey]: { isLoading: false, errors: [{ message: 'error' }] } }
        : {},
    },
  });
}

describe('ProfilePage', () => {
  const originalRegion = ENVIRONMENT_VARIABLES.region;

  beforeEach(() => {
    navigateMock.mockClear();
    media.isSmall = false;
  });

  afterEach(() => {
    ENVIRONMENT_VARIABLES.region = originalRegion;
  });

  describe('lifecycle', () => {
    it('should request settings on mount and clean them on unmount', () => {
      const dispatchMock = vi.fn();
      const { unmount } = render(<ProfilePage />, { preloadedState: getState(), dispatchMock });

      expect(dispatchMock).toHaveBeenCalledWith(getSettingsRequest());
      expect(dispatchMock).not.toHaveBeenCalledWith(getSettingsClean());

      unmount();

      expect(dispatchMock).toHaveBeenCalledWith(getSettingsClean());
    });
  });

  describe('user info', () => {
    it('should render full name and user identifiers for ua region', () => {
      ENVIRONMENT_VARIABLES.region = 'ua';
      render(<ProfilePage />, { preloadedState: getState(), dispatchMock: vi.fn() });

      expect(screen.getByText('profile.title')).toBeInTheDocument();
      expect(screen.getByText(user.fullName)).toBeInTheDocument();
      expect(screen.getByText('domains:user.rnokpp')).toBeInTheDocument();
      expect(screen.getByText(user.drfo)).toBeInTheDocument();
      expect(screen.getByText('domains:user.edrpou')).toBeInTheDocument();
      expect(screen.getByText(user.edrpou)).toBeInTheDocument();
    });

    it('should not render user identifiers outside ua region', () => {
      ENVIRONMENT_VARIABLES.region = 'global';
      render(<ProfilePage />, { preloadedState: getState(), dispatchMock: vi.fn() });

      expect(screen.getByText(user.fullName)).toBeInTheDocument();
      expect(screen.queryByText('domains:user.rnokpp')).not.toBeInTheDocument();
      expect(screen.queryByText('domains:user.edrpou')).not.toBeInTheDocument();
    });

    it('should not render identifiers in ua region when they are missing and fall back to name', () => {
      ENVIRONMENT_VARIABLES.region = 'ua';
      render(<ProfilePage />, {
        preloadedState: getState({ info: { name: 'john' } }),
        dispatchMock: vi.fn(),
      });

      expect(screen.getByText('john')).toBeInTheDocument();
      expect(screen.queryByText('domains:user.rnokpp')).not.toBeInTheDocument();
      expect(screen.queryByText('domains:user.edrpou')).not.toBeInTheDocument();
    });

    it('should render without user info', () => {
      render(<ProfilePage />, {
        preloadedState: getState({ info: undefined }),
        dispatchMock: vi.fn(),
      });

      expect(screen.getByText('profile.settings.title')).toBeInTheDocument();
    });
  });

  describe('settings', () => {
    it('should render settings notification and create email link when there is no email', () => {
      render(<ProfilePage />, { preloadedState: getState(), dispatchMock: vi.fn() });

      expect(screen.getByText('profile.settings.notification')).toBeInTheDocument();
      expect(screen.queryByText('profile.settings.errorNotification')).not.toBeInTheDocument();

      fireEvent.click(screen.getByTestId('profile.settings.enterEmailAddress'));

      expect(navigateMock).toHaveBeenCalledWith(ROUTES.PROFILE_EDIT);
    });

    it('should render error messages when settings loading failed', () => {
      media.isSmall = true;
      render(<ProfilePage />, { preloadedState: getState({ error: true }), dispatchMock: vi.fn() });

      expect(screen.getByText('errors:notification.default.title')).toBeInTheDocument();
      expect(screen.getByText('profile.settings.errorNotification')).toBeInTheDocument();
      expect(screen.getByText('profile.settings.errorReading')).toBeInTheDocument();
      expect(screen.queryByTestId('profile.settings.enterEmailAddress')).not.toBeInTheDocument();
    });

    it('should render error messages on large screens', () => {
      render(<ProfilePage />, { preloadedState: getState({ error: true }), dispatchMock: vi.fn() });

      expect(screen.getByText('profile.settings.errorNotification')).toBeInTheDocument();
      expect(screen.getByText('profile.settings.errorReading')).toBeInTheDocument();
    });

    it('should navigate to edit page with edit flag on email edit', () => {
      render(<ProfilePage />, {
        preloadedState: getState({ email: { address: EMAIL, activated: false } }),
        dispatchMock: vi.fn(),
      });

      fireEvent.click(screen.getByText('settings.edit'));

      expect(navigateMock).toHaveBeenCalledWith(ROUTES.PROFILE_EDIT, { state: { isEditEmail: true } });
    });

    it('should navigate to confirm channel page on email activation', () => {
      render(<ProfilePage />, {
        preloadedState: getState({ email: { address: EMAIL, activated: false } }),
        dispatchMock: vi.fn(),
      });

      expect(screen.getByText('profile.settings.hintEmail')).toBeInTheDocument();

      fireEvent.click(screen.getByTestId(`${EMAIL}.settings.allowMessages`));

      expect(navigateMock).toHaveBeenCalledWith(`/profile/${ChannelType.EMAIL}/confirm?address=${EMAIL}`);
    });

    it('should deactivate email channel after confirmation in modal', async () => {
      const dispatchMock = vi.fn();
      render(<ProfilePage />, {
        preloadedState: getState({ email: { address: EMAIL, activated: true } }),
        dispatchMock,
      });

      expect(screen.getByText('profile.settings.hintEmailActive')).toBeInTheDocument();
      expect(screen.queryByText('settings.yes')).not.toBeInTheDocument();

      await act(async () => {
        fireEvent.click(screen.getByTestId(`${EMAIL}.settings.turnOffMessage`));
      });

      expect(screen.getByText('settings.yes')).toBeInTheDocument();
      expect(screen.getAllByText(EMAIL).length).toBeGreaterThan(1);

      await act(async () => {
        fireEvent.click(screen.getByText('settings.yes'));
      });

      expect(dispatchMock).toHaveBeenCalledWith(deactivateChannelRequest({ channel: ChannelType.EMAIL }));
    });
  });
});
