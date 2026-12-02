import React, { useEffect } from 'react';
import {
  Route, useMatch as useRouteMatch, Navigate,
  RouterProvider,
  Outlet,
  createBrowserRouter,
  createRoutesFromElements,
  useRouteError,
} from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import NavigationListener from '#shared/utils/NavigationListener';
import Home from 'pages/Home';
import ProcessInstanceList from 'pages/ProcessInstanceList';
import UserTaskList from 'pages/UserTaskList';
import Login from 'pages/Login';
import ProcessList from 'pages/ProcessList';
import TaskPage from 'pages/Task';
import NotFoundPage from 'pages/NotFound';
import StartForm from 'pages/StartForm';
import Forbidden from 'pages/Forbidden';
import ProfilePage from 'pages/Profile';
import ErrorPage from 'pages/Error';
import ProfileEditPage from 'pages/ProfileEdit';
import ProfileConfirmChannel from 'pages/ProfileConfirmChannel';
import NotificationList from 'pages/NotificationList';
import CardList from 'pages/CardList';
import CardPage from 'pages/Card';
import FormPage from 'pages/Form';
import {
  onboardingProcessRequest,
  selectOnboardingProcessStatusChecked,
  onboardingProcessRequestSuccess,
} from 'store/onboarding';

import useAuthentication from 'hooks/useAuthentication';
import { ROUTES } from 'constants/routes';
import { ROLES } from 'constants/roles';
import { X_PATH } from 'constants/xPath';
import Loader from 'components/Loader';
import Notifications from 'components/Notifications';
import PrivateRoute from './PrivateRoute';
import {
  DashboardListRoute, DashboardRoute, DashboardsGuard, ReportsListRoute,
} from './DashboardsRoutes';
import '#shared/utils/ensureRouterBaseName';

const RootLayout: React.FC = () => {
  const dispatch = useDispatch();
  const { initialized, error, hasUnregisteredRealmRole } = useAuthentication();

  const isOnbordingStatusChecked = useSelector(selectOnboardingProcessStatusChecked);
  const isUnregistered = hasUnregisteredRealmRole;
  const onStartForm = useRouteMatch(ROUTES.PROCESS_START_FORM);
  const onboardingIsNeeded = isUnregistered && !onStartForm;
  const showLoader = !initialized || (onboardingIsNeeded && !isOnbordingStatusChecked);

  useEffect(() => {
    if (onboardingIsNeeded && !isOnbordingStatusChecked) {
      dispatch(onboardingProcessRequest());
    }
  }, [dispatch, onboardingIsNeeded, isOnbordingStatusChecked]);

  useEffect(() => {
    if (onStartForm) {
      dispatch(onboardingProcessRequestSuccess());
    }
  }, [dispatch, onStartForm]);

  if (showLoader) {
    return <Loader show data-xpath={X_PATH.loader} />;
  }

  if (error) {
    return <ErrorPage />;
  }

  return (
    <>
      <Notifications />
      <Loader show={false} data-xpath={X_PATH.loader} />
      <NavigationListener />
      <Outlet />
    </>
  );
};

const BubbleError = () => {
  const error = useRouteError();
  throw error;
};

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<RootLayout />} errorElement={<BubbleError />}>
      <Route path="/" element={<Navigate to={ROUTES.HOME} />} />
      <Route path={ROUTES.LOGIN} element={<Login />} />
      <Route element={<PrivateRoute roles={[ROLES.OFFICER, ROLES.UNREGISTERED]} />}>
        <Route
          path={ROUTES.HOME}
          element={<Home />}
        />
        <Route
          path={ROUTES.PROCESS_INSTANCE_LIST}
          element={<ProcessInstanceList />}
        />
        <Route
          path={ROUTES.USER_TASK_LIST}
          element={<UserTaskList />}
        />
        <Route
          path={ROUTES.PROCESS_LIST}
          element={<ProcessList />}
        />
        <Route
          path={ROUTES.PROCESS_START_FORM}
          element={<StartForm />}
        />
        <Route
          path={ROUTES.REPORTS_LIST}
          element={<ReportsListRoute />}
        />
        <Route
          path={ROUTES.USER_TASK}
          element={<TaskPage />}
        />
        <Route
          path={ROUTES.PROFILE}
          element={<ProfilePage />}
        />
        <Route
          path={ROUTES.PROFILE_EDIT}
          element={<ProfileEditPage />}
        />
        <Route
          path={ROUTES.PROFILE_CONFIRM_CHANNEL}
          element={<ProfileConfirmChannel />}
        />
        <Route
          path={ROUTES.NOTIFICATION_LIST}
          element={<NotificationList />}
        />
        <Route
          path={ROUTES.CARD_LIST}
          element={<CardList />}
        />
        <Route
          path={ROUTES.CARD}
          element={<CardPage />}
        />
        <Route
          path={ROUTES.FORM}
          element={<FormPage />}
        />
        <Route element={<DashboardsGuard />}>
          <Route
            path={ROUTES.DASHBOARD_LIST}
            element={<DashboardListRoute />}
          />
          <Route
            path={ROUTES.DASHBOARD}
            element={<DashboardRoute />}
          />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route element={<PrivateRoute roles={['*']} />}>
        <Route path={ROUTES.FORBIDDEN} element={<Forbidden />} />
      </Route>
    </Route>,
  ),
  {
    basename: import.meta.env.BASE_URL,
  },
);

const Routes: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default Routes;
