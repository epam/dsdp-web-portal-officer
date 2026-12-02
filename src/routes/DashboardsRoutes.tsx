import React, { Suspense } from 'react';
import { Navigate } from 'react-router';
import ReportListPage from 'pages/ReportList';
import Loader from 'components/Loader';
import { ROUTES } from 'constants/routes';
import { ROLES } from 'constants/roles';
import { isDashboardsEnabled } from 'utils/features';
import PrivateRoute from './PrivateRoute';

// Dashboard pages are separate chunks: they are not loaded at all while the feature flag is off.
const DashboardListPage = React.lazy(() => import('pages/DashboardList'));
const DashboardPage = React.lazy(() => import('pages/Dashboard'));

/**
 * Layout route of `/dashboards*`: redirects to Home while the feature flag is off,
 * otherwise allows only the `officer` role.
 */
export function DashboardsGuard() {
  if (!isDashboardsEnabled()) {
    return <Navigate to={ROUTES.HOME} replace />;
  }
  return <PrivateRoute roles={[ROLES.OFFICER]} />;
}

export function DashboardListRoute() {
  return (
    <Suspense fallback={<Loader show />}>
      <DashboardListPage />
    </Suspense>
  );
}

export function DashboardRoute() {
  return (
    <Suspense fallback={<Loader show />}>
      <DashboardPage />
    </Suspense>
  );
}

/** `/reports-list`: the legacy Reports page while the flag is off, a redirect to Dashboards when it is on. */
export function ReportsListRoute() {
  if (isDashboardsEnabled()) {
    return <Navigate to={ROUTES.DASHBOARD_LIST} replace />;
  }
  return <ReportListPage />;
}
