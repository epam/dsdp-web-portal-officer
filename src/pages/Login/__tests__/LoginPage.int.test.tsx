import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { redirect } from 'react-router';

import useAuthentication from 'hooks/useAuthentication';
import { getCommonReduxMockState } from 'utils/testUtils';
import { X_PATH } from 'constants/xPath';
import {
  portalRender as render,
  fireEvent,
  screen,
} from '#shared/utils/testUtils';

import LoginPage from '../LoginPage';

vi.mock('hooks/useAuthentication', () => ({ default: vi.fn() }));

vi.mock('react-router', async (importOriginal) => {
  const router: typeof import('react-router') = await importOriginal();
  return {
    ...router,
    redirect: vi.fn(),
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

const useAuthenticationMock = vi.mocked(useAuthentication);
const redirectMock = vi.mocked(redirect);

const mockState = getCommonReduxMockState({});

function mockAuthentication(overrides: Partial<ReturnType<typeof useAuthentication>> = {}) {
  const authentication = {
    login: vi.fn(),
    logout: vi.fn(),
    clear: vi.fn(),
    hasRealmRole: vi.fn(() => false),
    hasResourceRole: vi.fn(() => false),
    hasUnregisteredRealmRole: false,
    initialized: true,
    authenticated: false,
    beenAuthenticated: false,
    info: undefined,
    error: undefined,
    ...overrides,
  } as ReturnType<typeof useAuthentication>;
  useAuthenticationMock.mockReturnValue(authentication);
  return authentication;
}

describe('LoginPage', () => {
  beforeEach(() => {
    redirectMock.mockClear();
    media.isSmall = false;
  });

  describe('not authenticated user', () => {
    it('should render login button and call login on click', () => {
      const authentication = mockAuthentication();
      render(<LoginPage />, { preloadedState: mockState });

      expect(screen.getByText('text:appTitle')).toBeInTheDocument();
      expect(screen.queryByText('login.sessionExpired')).not.toBeInTheDocument();

      fireEvent.click(screen.getByTestId(X_PATH.loginButton));

      expect(authentication.login).toHaveBeenCalledTimes(1);
      expect(authentication.clear).not.toHaveBeenCalled();
    });

    it('should render session expired message when user has been authenticated before', () => {
      mockAuthentication({ beenAuthenticated: true });
      render(<LoginPage />, { preloadedState: mockState });

      expect(screen.getByText('login.sessionExpired')).toBeInTheDocument();
      expect(screen.getByTestId(X_PATH.loginButton)).toBeInTheDocument();
    });

    it('should render registry title and small session message on small screens', () => {
      media.isSmall = true;
      mockAuthentication({ beenAuthenticated: true });
      render(<LoginPage />, { preloadedState: mockState });

      expect(screen.queryByText('text:appTitle')).not.toBeInTheDocument();
      expect(screen.getByText('login.sessionExpired')).toBeInTheDocument();
    });

    it('should not clear user info on 401 api status when user is not authenticated', () => {
      const authentication = mockAuthentication();
      render(<LoginPage />, {
        preloadedState: mockState,
        locationSettings: { pathname: '/login', state: { apiStatus: 401 } },
      });

      expect(authentication.clear).not.toHaveBeenCalled();
    });
  });

  describe('authenticated user', () => {
    it('should redirect to root and render nothing', () => {
      const authentication = mockAuthentication({ authenticated: true });
      render(<LoginPage />, { preloadedState: mockState, locationSettings: { pathname: '/login' } });

      expect(redirectMock).toHaveBeenCalledWith('/');
      expect(authentication.logout).not.toHaveBeenCalled();
      expect(screen.queryByTestId(X_PATH.loginButton)).not.toBeInTheDocument();
      expect(authentication.clear).not.toHaveBeenCalled();
    });

    it('should logout when logout query param is present', () => {
      const authentication = mockAuthentication({ authenticated: true });
      render(<LoginPage />, {
        preloadedState: mockState,
        locationSettings: { pathname: '/login', search: '?logout' },
      });

      expect(authentication.logout).toHaveBeenCalled();
      expect(redirectMock).not.toHaveBeenCalled();
      expect(screen.queryByTestId(X_PATH.loginButton)).not.toBeInTheDocument();
    });

    it('should clear user info when api responded with 401', () => {
      const authentication = mockAuthentication({ authenticated: true });
      render(<LoginPage />, {
        preloadedState: mockState,
        locationSettings: { pathname: '/login', state: { apiStatus: 401 } },
      });

      expect(authentication.clear).toHaveBeenCalled();
    });
  });
});
