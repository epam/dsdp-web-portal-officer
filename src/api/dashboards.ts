import { API_URL, DASHBOARDS_API_APPENDIX } from 'constants/baseUrl';
import {
  Dashboard,
  DashboardListQuery,
  DashboardListResponse,
  ExportFormat,
  ParameterOption,
  ParameterValues,
  WidgetResult,
  WidgetResultRequestBody,
} from 'types/dashboard';
import { PARAMETER_QUERY_PREFIX, serializeParameterValue } from 'utils/dashboardParameters';
import { dashboardsApi } from '.';

const dashboardUrl = (slug: string) => `${DASHBOARDS_API_APPENDIX}/${encodeURIComponent(slug)}`;

const toQuery = (query: DashboardListQuery) => {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  return params.toString();
};

export const getDashboardList = (query: DashboardListQuery = {}) => {
  const urlQuery = toQuery(query);
  return dashboardsApi.get$<DashboardListResponse>(
    urlQuery ? `${DASHBOARDS_API_APPENDIX}?${urlQuery}` : DASHBOARDS_API_APPENDIX,
  );
};

export const getDashboard = (slug: string) => dashboardsApi.get$<Dashboard>(dashboardUrl(slug));

export const getWidgetResult = (slug: string, widgetId: number, parameters: ParameterValues, refresh = false) => {
  const body: WidgetResultRequestBody = refresh ? { parameters, refresh: true } : { parameters };
  return dashboardsApi.post$<WidgetResult>(
    `${dashboardUrl(slug)}/widgets/${widgetId}/results`,
    body as unknown as Record<string, unknown>,
  );
};

export const pollWidgetResult = (slug: string, resultToken: string) => dashboardsApi.get$<WidgetResult>(
  `${dashboardUrl(slug)}/results/${encodeURIComponent(resultToken)}`,
);

export const getParameterOptions = (slug: string, name: string) => dashboardsApi.get$<ParameterOption[]>(
  `${dashboardUrl(slug)}/parameters/${encodeURIComponent(name)}/options`,
);

/**
 * URL of the widget data export. It is opened as a plain same-origin link with the `download` attribute
 * (Kong cookie session), so no XHR is involved. Parameters are passed as `p_<name>` like on the page,
 * except multi-values: the BFF expects the key repeated once per value (`p_x=a&p_x=b`), not a JSON array.
 */
export const getWidgetExportUrl = (
  slug: string,
  widgetId: number,
  format: ExportFormat,
  parameters: ParameterValues,
) => {
  const query = new URLSearchParams({ format });
  Object.entries(parameters).forEach(([name, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => query.append(`${PARAMETER_QUERY_PREFIX}${name}`, String(item)));
      return;
    }
    const serialized = serializeParameterValue(value);
    if (serialized !== null) {
      query.set(`${PARAMETER_QUERY_PREFIX}${name}`, serialized);
    }
  });
  return `${API_URL}/${dashboardUrl(slug)}/widgets/${widgetId}/export?${query.toString()}`;
};
