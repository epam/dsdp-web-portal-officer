import React from 'react';
import {
  vi, describe, it, expect, afterEach, beforeEach,
} from 'vitest';
import useAuthentication from 'hooks/useAuthentication';
import { ROUTES } from 'constants/routes';
import { X_PATH } from 'constants/xPath';
import { ROLES } from 'constants/roles';
import { portalRender as render, screen } from '#shared/utils/testUtils';
import NavLinks from '../NavLinks';

vi.mock('hooks/useAuthentication', () => ({
  default: vi.fn(),
}));

const useAuthenticationMock = vi.mocked(useAuthentication);

const mockAuthenticated = (authenticated: boolean) => {
  useAuthenticationMock.mockReturnValue({ authenticated } as unknown as ReturnType<typeof useAuthentication>);
};

const LINK_TITLES = [
  'components:header.home',
  'appSections.myNotifications.title',
  'appSections.cardList.title',
  'appSections.processDefinition.title',
  'appSections.processActive.title',
  'appSections.task.title',
  'appSections.report.title',
];

describe('NavLinks', () => {
  it('should render all header links when authenticated', () => {
    mockAuthenticated(true);
    render(<NavLinks />, { preloadedState: {}, locationSettings: { pathname: '/' } });

    expect(screen.getByTestId(X_PATH.headerLinks)).toBeInTheDocument();
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(7);
    LINK_TITLES.forEach((title) => {
      expect(screen.getByText(title)).toBeInTheDocument();
    });
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      ROUTES.HOME,
      ROUTES.NOTIFICATION_LIST,
      ROUTES.CARD_LIST,
      ROUTES.PROCESS_LIST,
      ROUTES.PROCESS_INSTANCE_LIST,
      ROUTES.USER_TASK_LIST,
      ROUTES.REPORTS_LIST,
    ]);
  });

  it('should mark only the link matching current location as selected', () => {
    mockAuthenticated(true);
    render(<NavLinks />, { preloadedState: {}, locationSettings: { pathname: `${ROUTES.CARD_LIST}/123` } });

    const selectedLinks = screen.getAllByRole('link').filter((link) => /selected/.test(link.className));
    expect(selectedLinks).toHaveLength(1);
    expect(selectedLinks[0]).toHaveAttribute('href', ROUTES.CARD_LIST);
  });

  it('should render nothing when not authenticated', () => {
    mockAuthenticated(false);
    render(<NavLinks />, { preloadedState: {}, locationSettings: { pathname: '/' } });

    expect(screen.queryByTestId(X_PATH.headerLinks)).not.toBeInTheDocument();
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });
});

describe('NavLinks with the dashboards feature flag', () => {
  const originalEnv = global.ENVIRONMENT_VARIABLES;

  const mockRoles = (roles: string[]) => {
    useAuthenticationMock.mockReturnValue({
      authenticated: true,
      hasRealmRole: (role: string) => roles.includes(role),
    } as unknown as ReturnType<typeof useAuthentication>);
  };

  afterEach(() => {
    global.ENVIRONMENT_VARIABLES = originalEnv;
  });

  it('should show Reports and no Dashboards when the flag is absent', () => {
    expect(originalEnv.dashboardsEnabled).toBeUndefined();
    mockRoles([ROLES.OFFICER]);
    render(<NavLinks />, { preloadedState: {}, locationSettings: { pathname: '/' } });

    expect(screen.getByText('appSections.report.title')).toBeInTheDocument();
    expect(screen.queryByText('appSections.dashboards.title')).not.toBeInTheDocument();
  });

  it('should show Reports and no Dashboards when the flag is "false"', () => {
    global.ENVIRONMENT_VARIABLES = { ...originalEnv, dashboardsEnabled: 'false' };
    mockRoles([ROLES.OFFICER]);
    render(<NavLinks />, { preloadedState: {}, locationSettings: { pathname: '/' } });

    expect(screen.getByText('appSections.report.title')).toBeInTheDocument();
    expect(screen.queryByText('appSections.dashboards.title')).not.toBeInTheDocument();
  });

  describe('flag is on', () => {
    beforeEach(() => {
      global.ENVIRONMENT_VARIABLES = { ...originalEnv, dashboardsEnabled: 'true' };
    });

    it('should show Dashboards instead of Reports for the officer role', () => {
      mockRoles([ROLES.OFFICER]);
      render(<NavLinks />, { preloadedState: {}, locationSettings: { pathname: '/' } });

      expect(screen.getByText('appSections.dashboards.title')).toBeInTheDocument();
      expect(screen.queryByText('appSections.report.title')).not.toBeInTheDocument();
      const hrefs = screen.getAllByRole('link').map((link: HTMLElement) => link.getAttribute('href'));
      expect(hrefs).toContain(ROUTES.DASHBOARD_LIST);
      expect(hrefs).not.toContain(ROUTES.REPORTS_LIST);
      expect(hrefs).toHaveLength(7);
    });

    it('should hide Dashboards for the unregistered officer role', () => {
      mockRoles([ROLES.UNREGISTERED]);
      render(<NavLinks />, { preloadedState: {}, locationSettings: { pathname: '/' } });

      expect(screen.queryByText('appSections.dashboards.title')).not.toBeInTheDocument();
      expect(screen.queryByText('appSections.report.title')).not.toBeInTheDocument();
      expect(screen.getAllByRole('link')).toHaveLength(6);
    });

    it('should select Dashboards on a dashboard page', () => {
      mockRoles([ROLES.OFFICER]);
      render(<NavLinks />, { preloadedState: {}, locationSettings: { pathname: '/dashboards/sales' } });

      const selectedLinks = screen.getAllByRole('link').filter((link: HTMLElement) => /selected/.test(link.className));
      expect(selectedLinks).toHaveLength(1);
      expect(selectedLinks[0]).toHaveAttribute('href', ROUTES.DASHBOARD_LIST);
    });
  });
});
