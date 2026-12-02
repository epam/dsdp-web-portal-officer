import { AjaxError } from 'rxjs/ajax';
import type { i18n as I18n } from 'i18next';
import { ERROR_TYPE, ErrorInfo } from '#shared/types/common';
import { getComponentErrorProps } from '#shared/utils/apiHelpers';

/** Marker in `ErrorInfo.message`: the analytics backend (Redash or the dashboards module) is unavailable. */
export const ANALYTICS_UNAVAILABLE = 'analyticsUnavailable';

// BFF codes for "Redash is down / overloaded / the module is not configured" (design §6.8, RB-10)
const UNAVAILABLE_CODES = ['REDASH_UNAVAILABLE', 'DASHBOARDS_BUSY', 'DASHBOARDS_MISCONFIGURED'];
// Kong / ingress answers without a BFF body when no dashboards pod is available
const UNAVAILABLE_STATUSES = [502, 503, 504];

const getCode = (serverResponse: Partial<AjaxError>) => {
  const response = (serverResponse?.response || {}) as { code?: string, errorCode?: string };
  return response.code || response.errorCode;
};

export const isAnalyticsUnavailableResponse = (serverResponse: Partial<AjaxError>): boolean => {
  const code = getCode(serverResponse);
  if (code) {
    return UNAVAILABLE_CODES.includes(code);
  }
  return UNAVAILABLE_STATUSES.includes(serverResponse?.status ?? 0);
};

export const isAnalyticsUnavailableError = (error?: ErrorInfo | null): boolean => (
  error?.message === ANALYTICS_UNAVAILABLE
);

/** Page-level error of the dashboards pages: "analytics unavailable" instead of the generic system error. */
export const getDashboardsPageError = (serverResponse: AjaxError, i18n: I18n): ErrorInfo => {
  if (isAnalyticsUnavailableResponse(serverResponse)) {
    const traceId = (serverResponse?.response as { traceId?: string } | null)?.traceId;
    return {
      type: ERROR_TYPE.COMPONENT,
      httpStatus: serverResponse.status,
      message: ANALYTICS_UNAVAILABLE,
      traceId,
    };
  }
  return {
    ...getComponentErrorProps({ serverResponse, i18n }),
    httpStatus: serverResponse.status,
  };
};
