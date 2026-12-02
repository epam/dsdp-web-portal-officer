import React from 'react';
import {
  vi, describe, it, expect,
} from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router';

import useAuthentication from 'hooks/useAuthentication';
import { ROUTES } from 'constants/routes';
import { render, screen } from '#shared/utils/testUtils';

import PrivateRoute from '../PrivateRoute';

vi.mock('hooks/useAuthentication', () => ({ default: vi.fn() }));

const useAuthenticationMock = vi.mocked(useAuthentication);

function mockAuthentication(authenticated: boolean, userRoles: string[] = []) {
  useAuthenticationMock.mockReturnValue({
    authenticated,
    hasRealmRole: (role: string) => userRoles.includes(role),
  } as unknown as ReturnType<typeof useAuthentication>);
}

function renderRoute(roles: string[]) {
  const router = createMemoryRouter([
    {
      element: <PrivateRoute roles={roles} />,
      children: [{ path: '/private', element: <span>privateContent</span> }],
    },
    { path: ROUTES.LOGIN, element: <span>loginPage</span> },
    { path: ROUTES.FORBIDDEN, element: <span>forbiddenPage</span> },
  ], { initialEntries: ['/private'] });

  render(<RouterProvider router={router} />);
  return router;
}

describe('PrivateRoute', () => {
  it('should render nested route when user is authenticated and any role is allowed', () => {
    mockAuthentication(true);
    const router = renderRoute(['*']);

    expect(screen.getByText('privateContent')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/private');
  });

  it('should redirect to login when user is not authenticated', () => {
    mockAuthentication(false, ['officer']);
    const router = renderRoute(['*']);

    expect(screen.getByText('loginPage')).toBeInTheDocument();
    expect(screen.queryByText('privateContent')).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe(ROUTES.LOGIN);
  });

  it('should render nested route when user has one of required realm roles', () => {
    mockAuthentication(true, ['officer']);
    renderRoute(['admin', 'officer']);

    expect(screen.getByText('privateContent')).toBeInTheDocument();
  });

  it('should redirect to forbidden page when user has no required realm role', () => {
    mockAuthentication(true, ['officer']);
    const router = renderRoute(['admin']);

    expect(screen.getByText('forbiddenPage')).toBeInTheDocument();
    expect(screen.queryByText('privateContent')).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe(ROUTES.FORBIDDEN);
  });

  it('should redirect to forbidden page when no roles are configured', () => {
    mockAuthentication(true, ['officer']);
    renderRoute([]);

    expect(screen.getByText('forbiddenPage')).toBeInTheDocument();
  });
});
