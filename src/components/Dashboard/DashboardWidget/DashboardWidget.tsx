import React, { useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { DateTime } from 'luxon';
import {
  CircularProgress,
  IconButton,
  makeStyles,
  Menu,
  MenuItem,
} from '@material-ui/core';
import MoreVert from '@material-ui/icons/MoreVert';
import Button, { ButtonVariants } from '#web-components/components/Button';
import { X_PATH } from 'constants/xPath';
import { getWidgetExportUrl } from 'api/dashboards';
import {
  Dashboard,
  ExportFormat,
  ParameterValues,
  Widget,
  WidgetResultStatus,
} from 'types/dashboard';
import {
  getParameterOptionsRequest,
  getWidgetResultRequest,
  selectAppliedParameterValues,
  selectParameterOptions,
  selectWidgetParameterValues,
  selectWidgetResult,
  setWidgetParameterValues,
} from 'store/dashboards';
import { POLL_TIMEOUT_ERROR_CODE } from 'store/dashboards/operations';
import { getWidgetExecutionParameters } from 'utils/dashboardParameters';
import { isWidgetSupported } from 'utils/visualizationSupport';
import TextWidget from '../TextWidget';
import VisualizationRenderer from '../VisualizationRenderer';
import DashboardParameters from '../DashboardParameters';
import styles from './DashboardWidget.styles';

const useStyles = makeStyles(styles, { name: 'DashboardWidget' });

const ERROR_MESSAGES: Record<string, string> = {
  PARAM_VALUE_REJECTED: 'errors.paramValueRejected',
  REDASH_UNAVAILABLE: 'errors.unavailable',
  DASHBOARDS_BUSY: 'errors.unavailable',
  UNSAFE_PARAMETER_USAGE: 'errors.unsafeParameter',
  [POLL_TIMEOUT_ERROR_CODE]: 'errors.timeout',
};

export interface DashboardWidgetProps {
  dashboard: Dashboard;
  widget: Widget;
}

export default function DashboardWidget({ dashboard, widget }: Readonly<DashboardWidgetProps>) {
  const classes = useStyles();
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation('pages', { keyPrefix: 'dashboard' });
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const resultSelector = useMemo(() => selectWidgetResult(widget.id), [widget.id]);
  const result = useSelector(resultSelector);
  const appliedValues = useSelector(selectAppliedParameterValues);
  const widgetValues = useSelector(selectWidgetParameterValues)[widget.id];
  const parameterOptions = useSelector(selectParameterOptions);
  const supported = widget.kind === 'visualization' && isWidgetSupported(widget);
  const widgetParameters = useMemo(() => (widget.parameters || []).filter(
    (parameter) => widget.parameterMapping?.[parameter.name] === 'widget',
  ), [widget.parameters, widget.parameterMapping]);
  const widgetParameterValues = useMemo<ParameterValues>(() => ({
    ...Object.fromEntries(widgetParameters.map((parameter) => [parameter.name, parameter.value ?? null])),
    ...widgetValues,
  }), [widgetParameters, widgetValues]);

  const handleRetry = useCallback(() => {
    dispatch(getWidgetResultRequest({ widgetId: widget.id }));
  }, [dispatch, widget.id]);

  const handleRenderError = useCallback((error: unknown) => {
    // rendering errors (e.g. unexpected options) are logged and do not break the dashboard
    // eslint-disable-next-line no-console
    console.error(error);
  }, []);

  const handleWidgetParameters = useCallback((values: ParameterValues) => {
    dispatch(setWidgetParameterValues({ widgetId: widget.id, values }));
  }, [dispatch, widget.id]);

  const handleLoadOptions = useCallback((name: string) => {
    dispatch(getParameterOptionsRequest({ name }));
  }, [dispatch]);

  const getExportUrl = (format: ExportFormat) => getWidgetExportUrl(
    dashboard.slug,
    widget.id,
    format,
    getWidgetExecutionParameters(dashboard, widget, appliedValues, widgetValues),
  );

  if (widget.kind === 'text') {
    return (
      <div className={clsx(classes.root, classes.textWidget)} data-xpath={`${X_PATH.dashboardWidget}-${widget.id}`}>
        <TextWidget text={widget.text} />
      </div>
    );
  }

  const data = result?.data;
  const isLoading = result?.status === WidgetResultStatus.loading || result?.status === WidgetResultStatus.pending;

  const renderBody = () => {
    if (!supported || !widget.visualization) {
      return <div className={classes.placeholder}>{t('unsupportedVisualization')}</div>;
    }
    if (result?.status === WidgetResultStatus.error) {
      const messageKey = ERROR_MESSAGES[result.error?.code || ''] || 'errors.widget';
      return (
        <div className={clsx(classes.placeholder, classes.error)}>
          <span>{t(messageKey)}</span>
          {result.error?.code !== 'UNSAFE_PARAMETER_USAGE' && (
            <Button variant={ButtonVariants.secondary} size="small" onClick={handleRetry}>{t('retry')}</Button>
          )}
        </div>
      );
    }
    if (!data) {
      return (
        <div className={classes.placeholder}>
          <CircularProgress size={24} />
          <span>{result?.status === WidgetResultStatus.pending ? t('pending') : t('loading')}</span>
        </div>
      );
    }
    if (!data.rows.length && widget.visualization?.type !== 'COUNTER') {
      return <div className={classes.placeholder}>{t('noData')}</div>;
    }
    return (
      <VisualizationRenderer
        visualization={widget.visualization}
        data={data}
        language={i18n.language}
        onError={handleRenderError}
        unsupportedPlaceholder={<div className={classes.placeholder}>{t('unsupportedVisualization')}</div>}
      />
    );
  };

  const retrievedAt = result?.retrievedAt || data?.retrievedAt;
  const retrievedAtText = retrievedAt
    ? DateTime.fromISO(retrievedAt).setLocale(i18n.language).toLocaleString(DateTime.DATETIME_MED)
    : null;

  return (
    <div className={classes.root} data-xpath={`${X_PATH.dashboardWidget}-${widget.id}`}>
      <div className={classes.header}>
        <div>
          <div className={classes.title} title={widget.visualization?.name}>{widget.visualization?.name}</div>
          {widget.visualization?.description && (
            <div className={classes.description}>{widget.visualization.description}</div>
          )}
        </div>
        {supported && (
          <>
            <IconButton
              size="small"
              aria-label={t('widgetMenu')}
              aria-haspopup="true"
              onClick={(event) => setMenuAnchor(event.currentTarget)}
            >
              <MoreVert fontSize="small" />
            </IconButton>
            <Menu
              anchorEl={menuAnchor}
              keepMounted={false}
              open={Boolean(menuAnchor)}
              onClose={() => setMenuAnchor(null)}
            >
              <MenuItem
                component="a"
                href={getExportUrl('csv')}
                download
                onClick={() => setMenuAnchor(null)}
                data-xpath={X_PATH.dashboardWidgetExportCsv}
              >
                {String(t('exportCsv'))}
              </MenuItem>
              <MenuItem
                component="a"
                href={getExportUrl('xlsx')}
                download
                onClick={() => setMenuAnchor(null)}
                data-xpath={X_PATH.dashboardWidgetExportXlsx}
              >
                {String(t('exportXlsx'))}
              </MenuItem>
            </Menu>
          </>
        )}
      </div>
      {supported && widgetParameters.length > 0 && (
        <DashboardParameters
          compact
          parameters={widgetParameters}
          values={widgetParameterValues}
          options={parameterOptions}
          onLoadOptions={handleLoadOptions}
          onApply={handleWidgetParameters}
        />
      )}
      <div className={classes.body}>
        {isLoading && data && (
          <div className={classes.overlay}><CircularProgress size={24} /></div>
        )}
        {renderBody()}
      </div>
      {supported && (retrievedAtText || data?.truncated) && (
        <div className={classes.footer}>
          {data?.truncated ? (
            <span className={classes.truncated}>{t('truncated', { count: data.rows.length })}</span>
          ) : <span />}
          {retrievedAtText && <span>{t('retrievedAt', { date: retrievedAtText })}</span>}
        </div>
      )}
    </div>
  );
}
