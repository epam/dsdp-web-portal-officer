import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import {
  NavLink as RouterNavLink, useLocation, useNavigate, useParams,
} from 'react-router';
import { makeStyles } from '@material-ui/core';
import clsx from 'clsx';
import StandardLayout from 'components/Layouts/Standard';
import CriticalError from 'components/CriticalError';
import AnalyticsUnavailable from 'components/Dashboard/AnalyticsUnavailable';
import DashboardGrid from 'components/Dashboard/DashboardGrid';
import DashboardWidget from 'components/Dashboard/DashboardWidget';
import DashboardParameters from 'components/Dashboard/DashboardParameters';
import Button, { ButtonVariants } from '#web-components/components/Button';
import FlashMessage from '#web-components/components/FlashMessage';
import { MenuEmptyListPlaceholder } from '#web-components/components/MenuPanel';
import { ERROR_TYPE } from '#shared/types/common';
import { ROUTES } from 'constants/routes';
import { X_PATH } from 'constants/xPath';
import { Dashboard, ParameterValues, Widget } from 'types/dashboard';
import { buildParametersSearch } from 'utils/dashboardParameters';
import { isAnalyticsUnavailableError } from 'utils/dashboardErrors';
import {
  getDashboardListRequest,
  getDashboardRequest,
  getParameterOptionsRequest,
  leaveDashboard,
  refreshDashboard,
  selectDashboard,
  selectDashboardError,
  selectDashboardIsLoading,
  selectDashboardList,
  selectParameterOptions,
  selectParameterValues,
  setParameterValues,
} from 'store/dashboards';
import styles from './DashboardPage.styles';

const useStyles = makeStyles(styles, { name: 'DashboardPage' });

const formatCompatibility = (dashboard?: Dashboard): string[] => {
  const issues = dashboard?.compatibility?.issues ?? [];
  const lines = issues.map(({ widgetId, code, detail }) => {
    const widget = dashboard?.widgets.find((item) => item.id === widgetId);
    const place = widgetId == null ? '' : `${widget?.visualization?.name || `#${widgetId}`}: `;
    return `${place}${code}${detail ? ` (${detail})` : ''}`;
  });
  // unique lines: they are also the list keys
  return Array.from(new Set(lines));
};

export default function DashboardPage() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { slug = '' } = useParams<{ slug: string }>();
  const { t, i18n } = useTranslation('pages');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef(location.search);
  searchRef.current = location.search;
  const languageRef = useRef(i18n.language);
  const [isLanguageSwitching, setLanguageSwitching] = useState(false);
  const [isFullscreen, setFullscreen] = useState(false);

  const dashboard = useSelector(selectDashboard);
  const isLoading = useSelector(selectDashboardIsLoading);
  const error = useSelector(selectDashboardError);
  const parameterValues = useSelector(selectParameterValues);
  const parameterOptions = useSelector(selectParameterOptions);
  const list = useSelector(selectDashboardList);

  useEffect(() => {
    dispatch(getDashboardRequest({ slug, search: searchRef.current }));
    return () => {
      dispatch(leaveDashboard());
    };
  }, [dispatch, slug]);

  // Language switch: open the version of the same dashboard group in the new language, if there is one
  useEffect(() => {
    if (languageRef.current !== i18n.language) {
      languageRef.current = i18n.language;
      if (dashboard?.group) {
        setLanguageSwitching(true);
        dispatch(getDashboardListRequest());
      }
    }
  }, [dispatch, i18n.language, dashboard?.group]);

  useEffect(() => {
    if (!isLanguageSwitching || !dashboard?.group) {
      return;
    }
    const version = list.find((item) => item.group === dashboard.group);
    if (version) {
      setLanguageSwitching(false);
      if (version.slug !== dashboard.slug) {
        navigate(`${ROUTES.DASHBOARD.replace(':slug', encodeURIComponent(version.slug))}${searchRef.current}`);
      }
    }
  }, [isLanguageSwitching, list, dashboard, navigate]);

  useEffect(() => {
    const handleChange = () => setFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener('fullscreenchange', handleChange);
    return () => document.removeEventListener('fullscreenchange', handleChange);
  }, []);

  const handleApply = useCallback((values: ParameterValues) => {
    dispatch(setParameterValues(values));
    const search = buildParametersSearch(new URLSearchParams(searchRef.current), values).toString();
    navigate({ search: search ? `?${search}` : '' }, { replace: true });
  }, [dispatch, navigate]);

  const handleRefresh = useCallback(() => {
    dispatch(refreshDashboard());
  }, [dispatch]);

  const handleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      containerRef.current?.requestFullscreen?.();
    }
  }, []);

  const handleLoadOptions = useCallback((name: string) => {
    dispatch(getParameterOptionsRequest({ name }));
  }, [dispatch]);

  const renderWidget = useCallback(
    (widget: Widget) => (dashboard ? <DashboardWidget dashboard={dashboard} widget={widget} /> : null),
    [dashboard],
  );

  const backLink = {
    title: t('dashboardList.title'),
    path: ROUTES.DASHBOARD_LIST,
    RouterNavLink,
  };

  if (error && error.httpStatus === 404) {
    return (
      <StandardLayout title={t('dashboard.notFound')} backLink={backLink}>
        <MenuEmptyListPlaceholder
          message={t('dashboard.notFound')}
          description={t('dashboard.notFoundDescription')}
        />
      </StandardLayout>
    );
  }

  const compatibility = formatCompatibility(dashboard);

  return (
    <StandardLayout
      title={dashboard?.name || t('dashboardList.title')}
      backLink={backLink}
      isLoading={isLoading}
    >
      {isAnalyticsUnavailableError(error) && (
        <AnalyticsUnavailable onRetry={() => dispatch(getDashboardRequest({ slug, search: searchRef.current }))} />
      )}
      {error && error.type === ERROR_TYPE.COMPONENT && !isAnalyticsUnavailableError(error) && (
        <CriticalError error={error} />
      )}
      {dashboard && (
        <div ref={containerRef} className={clsx(classes.root, { [classes.fullscreen]: isFullscreen })}>
          <div className={classes.toolbar}>
            <Button
              variant={ButtonVariants.secondary}
              size="small"
              onClick={handleRefresh}
              data-xpath={X_PATH.dashboardRefreshButton}
            >
              {t('dashboard.refresh')}
            </Button>
            <Button
              variant={ButtonVariants.secondary}
              size="small"
              onClick={handleFullscreen}
              data-xpath={X_PATH.dashboardFullscreenButton}
            >
              {isFullscreen ? t('dashboard.exitFullscreen') : t('dashboard.fullscreen')}
            </Button>
          </div>
          {dashboard.languageFallback && (
            <FlashMessage
              className={classes.message}
              status="info"
              size="small"
              message={t('dashboard.languageFallback', { language: dashboard.lang || '' })}
            />
          )}
          {compatibility.length > 0 && (
            <FlashMessage
              className={classes.message}
              status="warning"
              size="small"
              title={t('dashboard.compatibilityTitle')}
              message={(
                <ul className={classes.compatibilityList}>
                  {compatibility.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            />
          )}
          <DashboardParameters
            parameters={dashboard.parameters}
            values={parameterValues}
            options={parameterOptions}
            onLoadOptions={handleLoadOptions}
            onApply={handleApply}
          />
          <DashboardGrid widgets={dashboard.widgets} renderWidget={renderWidget} />
        </div>
      )}
    </StandardLayout>
  );
}
