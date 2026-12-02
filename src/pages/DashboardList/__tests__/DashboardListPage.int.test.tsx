import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { of, throwError } from 'rxjs';
import * as api from 'api/dashboards';
import useAuthentication from 'hooks/useAuthentication';
import { X_PATH } from 'constants/xPath';
import {
  screen, waitFor, fireEvent, within,
} from '#shared/utils/testUtils';
import { renderWithStore } from 'utils/__tests__/dashboardTestUtils';
import DashboardListPage, { getVisibleTags } from '../DashboardListPage';

vi.mock('api/dashboards', () => ({
  getDashboardList: vi.fn(),
  getDashboard: vi.fn(),
  getWidgetResult: vi.fn(),
  pollWidgetResult: vi.fn(),
  getParameterOptions: vi.fn(),
  getWidgetExportUrl: vi.fn(),
}));
vi.mock('hooks/useAuthentication', () => ({ default: vi.fn() }));

const getDashboardListMock = vi.mocked(api.getDashboardList);

describe('DashboardListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuthentication).mockReturnValue({
      authenticated: true, hasRealmRole: () => true,
    } as unknown as ReturnType<typeof useAuthentication>);
  });

  it('should render dashboards with links and only user-facing tags', async () => {
    getDashboardListMock.mockReturnValue(of({
      response: {
        items: [{
          slug: 'declarations-analytics',
          name: 'Declarations analytics',
          tags: ['portal', 'lang:en', 'group:declarations', '6.5', 'finance'],
          updatedAt: '2026-11-18T10:21:00Z',
        }],
        total: 1,
      },
    }) as never);
    renderWithStore(<DashboardListPage />, '/dashboards');

    const item = await screen.findByTestId(X_PATH.dashboardListItem);
    expect(item).toHaveAttribute('href', '/dashboards/declarations-analytics');
    expect(item).toHaveTextContent('Declarations analytics');
    expect(item).toHaveTextContent('finance');
    expect(item).not.toHaveTextContent('lang:en');
    expect(getDashboardListMock).toHaveBeenCalledTimes(1);
  });

  it('should render the empty state', async () => {
    getDashboardListMock.mockReturnValue(of({ response: { items: [], total: 0 } }) as never);
    renderWithStore(<DashboardListPage />, '/dashboards');

    expect(await screen.findByText('dashboardList.empty')).toBeInTheDocument();
    expect(screen.queryByTestId(X_PATH.dashboardListItem)).not.toBeInTheDocument();
  });

  it('should render a component error', async () => {
    getDashboardListMock.mockReturnValue(throwError({ status: 500, response: {} }) as never);
    renderWithStore(<DashboardListPage />, '/dashboards');

    await waitFor(() => expect(screen.getByText('errorLayout.smthWentWrong')).toBeInTheDocument());
  });

  it('should show "analytics unavailable" instead of the system error and retry', async () => {
    getDashboardListMock.mockReturnValueOnce(throwError({
      status: 502, response: { code: 'REDASH_UNAVAILABLE', traceId: 't1' },
    }) as never);
    getDashboardListMock.mockReturnValueOnce(of({ response: { items: [], total: 0 } }) as never);
    renderWithStore(<DashboardListPage />, '/dashboards');

    const placeholder = await screen.findByTestId(X_PATH.dashboardsUnavailable);
    expect(placeholder).toHaveTextContent('title');
    expect(screen.queryByText('errorLayout.smthWentWrong')).not.toBeInTheDocument();

    fireEvent.click(within(placeholder).getByRole('button'));

    expect(await screen.findByText('dashboardList.empty')).toBeInTheDocument();
    expect(getDashboardListMock).toHaveBeenCalledTimes(2);
  });

  it('should hide service and version tags', () => {
    expect(getVisibleTags(['portal', 'portal-preview', 'lang:ru', 'group:x', '4.1', 'a'])).toEqual(['a']);
  });
});
