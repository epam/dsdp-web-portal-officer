import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import useAuthentication from 'hooks/useAuthentication';
import { ROUTES } from 'constants/routes';
import { X_PATH } from 'constants/xPath';
import type { AccountMenuProps } from '#web-components/components/AccountMenu';
import { render, screen } from '#shared/utils/testUtils';
import Menu from '../Menu';

const navigateMock = vi.fn();
const logoutMock = vi.fn();
let accountMenuProps: AccountMenuProps | undefined;

vi.mock('hooks/useAuthentication', () => ({
  default: vi.fn(),
}));

vi.mock('react-router', async (importOriginal) => {
  const router: typeof import('react-router') = await importOriginal();
  return {
    ...router,
    useNavigate: () => navigateMock,
  };
});

vi.mock('#web-components/components/AccountMenu', () => ({
  default: (props: AccountMenuProps) => {
    accountMenuProps = props;
    return <div data-xpath="account-menu">{props.shortName}</div>;
  },
}));

const useAuthenticationMock = vi.mocked(useAuthentication);

const mockAuthentication = (value: Record<string, unknown>) => {
  useAuthenticationMock.mockReturnValue(value as unknown as ReturnType<typeof useAuthentication>);
};

describe('Menu', () => {
  beforeEach(() => {
    accountMenuProps = undefined;
    navigateMock.mockClear();
    logoutMock.mockClear();
  });

  it('should not render anything if not authenticated', () => {
    mockAuthentication({ authenticated: false, logout: logoutMock });
    const { container } = render(<Menu />);

    expect(container).toBeEmptyDOMElement();
    expect(accountMenuProps).toBeUndefined();
  });

  it('should render AccountMenu with user data if authenticated', () => {
    mockAuthentication({
      authenticated: true,
      logout: logoutMock,
      info: { name: 'John Smith', given_name: 'John', family_name: 'Smith' },
    });
    render(<Menu />);

    expect(screen.getByTestId('account-menu')).toHaveTextContent('John S.');
    expect(accountMenuProps).toEqual(expect.objectContaining({
      name: 'John Smith',
      shortName: 'John S.',
      profilePath: ROUTES.PROFILE,
      profileLabel: 'header.profile',
      logoutLabel: 'header.logout',
      xPath: { logout: X_PATH.logout },
    }));
  });

  it('should build short name without family name initial when family name is missing', () => {
    mockAuthentication({
      authenticated: true,
      logout: logoutMock,
      info: { name: 'John', given_name: 'John', family_name: '' },
    });
    render(<Menu />);

    expect(accountMenuProps?.shortName).toBe('John .');
  });

  it('should call logout on logout click', () => {
    mockAuthentication({ authenticated: true, logout: logoutMock, info: {} });
    render(<Menu />);

    accountMenuProps?.onLogoutClick();

    expect(logoutMock).toHaveBeenCalledTimes(1);
  });

  it('should navigate to profile on profile click', () => {
    mockAuthentication({ authenticated: true, logout: logoutMock, info: {} });
    render(<Menu />);

    accountMenuProps?.onProfileClick?.();

    expect(navigateMock).toHaveBeenCalledWith(ROUTES.PROFILE);
  });
});
