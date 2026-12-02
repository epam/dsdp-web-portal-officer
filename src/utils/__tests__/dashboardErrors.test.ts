import { describe, test, expect } from 'vitest';
import { AjaxError } from 'rxjs/ajax';
import i18n from 'i18next';
import { ERROR_TYPE } from '#shared/types/common';
import {
  ANALYTICS_UNAVAILABLE,
  getDashboardsPageError,
  isAnalyticsUnavailableError,
  isAnalyticsUnavailableResponse,
} from '../dashboardErrors';

const ajaxError = (status: number, response: unknown) => ({ status, response }) as unknown as AjaxError;

describe('dashboardErrors', () => {
  test.each([
    [502, { code: 'REDASH_UNAVAILABLE' }],
    [503, { code: 'DASHBOARDS_BUSY' }],
    [503, { code: 'DASHBOARDS_MISCONFIGURED' }],
    [503, { message: 'failure to get a peer from the ring-balancer' }],
    [502, null],
    [504, ''],
  ])('treats %d %j as "analytics unavailable"', (status, response) => {
    expect(isAnalyticsUnavailableResponse(ajaxError(status, response))).toBe(true);
  });

  test.each([
    [502, { code: 'QUERY_EXECUTION_FAILED' }],
    [500, {}],
    [404, { code: 'DASHBOARD_NOT_FOUND' }],
    [401, {}],
  ])('keeps %d %j as a regular error', (status, response) => {
    expect(isAnalyticsUnavailableResponse(ajaxError(status, response))).toBe(false);
  });

  test('builds the page error', () => {
    const unavailable = getDashboardsPageError(ajaxError(502, { code: 'REDASH_UNAVAILABLE', traceId: 't1' }), i18n);
    const regular = getDashboardsPageError(ajaxError(500, {}), i18n);

    expect(unavailable).toEqual({
      type: ERROR_TYPE.COMPONENT, httpStatus: 502, message: ANALYTICS_UNAVAILABLE, traceId: 't1',
    });
    expect(isAnalyticsUnavailableError(unavailable)).toBe(true);
    expect(regular.type).toBe(ERROR_TYPE.COMPONENT);
    expect(regular.httpStatus).toBe(500);
    expect(isAnalyticsUnavailableError(regular)).toBe(false);
    expect(isAnalyticsUnavailableError(undefined)).toBe(false);
  });
});
