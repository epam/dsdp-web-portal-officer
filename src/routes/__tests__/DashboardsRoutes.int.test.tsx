import React from 'react';
import {
  vi, describe, it, expect, afterEach, beforeEach,
} from 'vitest';
import { Provider } from 'react-redux';
import { applyMiddleware, createStore, Action } from 'redux';
import { createEpicMiddleware } from 'redux-observable';
import {
  createMemoryRouter, RouterProvider, Route, createRoutesFromElements, useLocation,
} from 'react-router';
import useAuthentication from 'hooks/useAuthentication';
import { ROUTES } from 'constants/routes';
import { ROLES } from 'constants/roles';
import { rootEpic } from 'store/rootEpic';
import { rootReducer, RootState } from 'store/rootReducer';
import { render, screen, waitFor } from '#shared/utils/testUtils';
import {
  DashboardListRoute, DashboardRoute, DashboardsGuard, ReportsListRoute,
} from '../DashboardsRoutes';

vi.mock('hooks/useAuthentication', () => ({
  default: vi.fn(),
}));

vi.mock('pages/ReportList', () => ({
  default: () => <div data-xpath="report-list-page" />,
}));

const useAuthenticationMock = vi.mocked(useAuthentication);

function LocationProbe() {
  const location = useLocation();
  return <div data-xpath="location">{location.pathname}</div>;
}

// the first render of a lazy page chunk takes a while in the test environment
const LAZY_PAGE_TIMEOUT = { timeout: 15000 };

/** Records the URLs of all XHR requests (the test setup replaces XMLHttpRequest with a no-op implementation). */
const requestedUrls: string[] = [];
const originalOpen = XMLHttpRequest.prototype.open;
const isListRequested = () => requestedUrls.some((url) => url.endsWith('officer/api/dashboards'));

const renderRoutes = (pathname: string) => {
  const epicMiddleware = createEpicMiddleware<Action, Action, RootState>();
  const store = createStore(rootReducer(), applyMiddleware(epicMiddleware));
  epicMiddleware.run(rootEpic);
  const router = createMemoryRouter(createRoutesFromElements(
    <>
      <Route path={ROUTES.HOME} element={<LocationProbe />} />
      <Route path={ROUTES.FORBIDDEN} element={<LocationProbe />} />
      <Route path={ROUTES.REPORTS_LIST} element={<ReportsListRoute />} />
      <Route element={<DashboardsGuard />}>
        <Route path={ROUTES.DASHBOARD_LIST} element={<DashboardListRoute />} />
        <Route path={ROUTES.DASHBOARD} element={<DashboardRoute />} />
      </Route>
    </>,
  ), { initialEntries: [pathname] });
  return render(<Provider store={store}><RouterProvider router={router} /></Provider>);
};

describe('Dashboards routes', () => {
  const originalEnv = global.ENVIRONMENT_VARIABLES;

  beforeEach(() => {
    requestedUrls.length = 0;
    XMLHttpRequest.prototype.open = function open(this: XMLHttpRequest, ...args: unknown[]) {
      requestedUrls.push(String(args[1]));
      return (originalOpen as (...params: unknown[]) => void).apply(this, args);
    } as typeof XMLHttpRequest.prototype.open;
    useAuthenticationMock.mockReturnValue({
      authenticated: true,
      hasRealmRole: (role: string) => role === ROLES.OFFICER,
    } as unknown as ReturnType<typeof useAuthentication>);
  });

  afterEach(() => {
    XMLHttpRequest.prototype.open = originalOpen;
    global.ENVIRONMENT_VARIABLES = originalEnv;
  });

  describe('flag is off (environment.js without dashboardsEnabled)', () => {
    it('should keep the Reports page', () => {
      expect(originalEnv.dashboardsEnabled).toBeUndefined();
      renderRoutes(ROUTES.REPORTS_LIST);
      expect(screen.getByTestId('report-list-page')).toBeInTheDocument();
    });

    it.each([ROUTES.DASHBOARD_LIST, '/dashboards/sales'])('should redirect %s to Home', async (path) => {
      renderRoutes(path);
      await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(ROUTES.HOME));
      expect(requestedUrls.filter((url) => url.includes('officer/api/dashboards'))).toEqual([]);
    });
  });

  describe('flag is on', { timeout: 30000 }, () => {
    beforeEach(() => {
      global.ENVIRONMENT_VARIABLES = { ...originalEnv, dashboardsEnabled: 'true' };
    });

    it('should redirect the Reports page to Dashboards', async () => {
      renderRoutes(ROUTES.REPORTS_LIST);
      // the dashboard list page is mounted: it requests the list from the BFF
      await waitFor(() => expect(isListRequested()).toBe(true), LAZY_PAGE_TIMEOUT);
      expect(screen.queryByTestId('report-list-page')).not.toBeInTheDocument();
    });

    it('should open the dashboard list and request it from the BFF', async () => {
      renderRoutes(ROUTES.DASHBOARD_LIST);
      await waitFor(() => expect(isListRequested()).toBe(true), LAZY_PAGE_TIMEOUT);
    });

    it('should forbid dashboards for a user without the officer role', async () => {
      useAuthenticationMock.mockReturnValue({
        authenticated: true,
        hasRealmRole: (role: string) => role === ROLES.UNREGISTERED,
      } as unknown as ReturnType<typeof useAuthentication>);
      renderRoutes(ROUTES.DASHBOARD_LIST);
      await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(ROUTES.FORBIDDEN));
      expect(requestedUrls.filter((url) => url.includes('officer/api/dashboards'))).toEqual([]);
    });
  });
});
