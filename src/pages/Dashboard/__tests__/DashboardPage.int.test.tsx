import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { of, throwError } from 'rxjs';
import * as api from 'api/dashboards';
import useAuthentication from 'hooks/useAuthentication';
import { X_PATH } from 'constants/xPath';
import { Dashboard } from 'types/dashboard';
import { fireEvent, screen, waitFor } from '#shared/utils/testUtils';
import { renderWithStore } from 'utils/__tests__/dashboardTestUtils';
import DashboardPage from '../DashboardPage';

vi.mock('api/dashboards', () => ({
  getDashboardList: vi.fn(),
  getDashboard: vi.fn(),
  getWidgetResult: vi.fn(),
  pollWidgetResult: vi.fn(),
  getParameterOptions: vi.fn(),
  getWidgetExportUrl: vi.fn((slug: string, id: number, format: string) => `/export/${slug}/${id}/${format}`),
}));
vi.mock('hooks/useAuthentication', () => ({ default: vi.fn() }));
// The renderers (plotly.js) are covered by their own tests; here only the data passed to them matters.
vi.mock('components/Dashboard/VisualizationRenderer', () => ({
  default: ({ data, visualization }: { data: { rows: unknown[] }, visualization: { type: string } }) => (
    <div data-xpath="visualization">{`${visualization.type}:${data.rows.length}`}</div>
  ),
}));

const getDashboardMock = vi.mocked(api.getDashboard);
const getWidgetResultMock = vi.mocked(api.getWidgetResult);
const pollWidgetResultMock = vi.mocked(api.pollWidgetResult);

const dashboard: Dashboard = {
  slug: 'sales',
  name: 'Sales',
  parameters: [{
    name: 'region', title: 'Region', type: 'enum', value: 'north', enumOptions: 'north\nsouth',
  }],
  widgets: [
    {
      id: 1,
      kind: 'text',
      text: '## Summary',
      position: {
        col: 0, row: 0, sizeX: 12, sizeY: 2,
      },
    },
    {
      id: 2,
      kind: 'visualization',
      position: {
        col: 0, row: 2, sizeX: 6, sizeY: 8,
      },
      visualization: { type: 'TABLE', name: 'Table', options: {} },
      parameterMapping: { region: 'dashboard' },
      supported: true,
    },
    {
      id: 3,
      kind: 'visualization',
      position: {
        col: 6, row: 2, sizeX: 6, sizeY: 8,
      },
      visualization: { type: 'SANKEY', name: 'Flows', options: {} },
      supported: false,
    },
  ],
};

const done = {
  status: 'done',
  retrievedAt: '2026-11-20T08:00:00Z',
  columns: [{ name: 'a', type: 'integer' }],
  rows: [{ a: 1 }, { a: 2 }],
};

// note: the test i18n mock returns keys without the `keyPrefix` of `useTranslation`
const widget = (id: number) => screen.getByTestId(`${X_PATH.dashboardWidget}-${id}`);

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuthentication).mockReturnValue({
      authenticated: true, hasRealmRole: () => true,
    } as unknown as ReturnType<typeof useAuthentication>);
  });

  it('should render the dashboard, its widgets and data', async () => {
    getDashboardMock.mockReturnValue(of({ response: dashboard }) as never);
    getWidgetResultMock.mockReturnValue(of({ response: done }) as never);
    renderWithStore(<DashboardPage />, '/dashboards/sales');

    expect(await screen.findByTestId('visualization')).toHaveTextContent('TABLE:2');
    expect(widget(1).innerHTML).toContain('Summary');
    expect(widget(2)).toHaveTextContent('Table');
    expect(widget(2)).toHaveTextContent('retrievedAt');
    expect(getDashboardMock).toHaveBeenCalledWith('sales');
    expect(getWidgetResultMock).toHaveBeenCalledTimes(1);
    expect(getWidgetResultMock).toHaveBeenCalledWith('sales', 2, { region: 'north' }, undefined);
  });

  it('should show a placeholder for an unsupported visualization without requesting its data', async () => {
    getDashboardMock.mockReturnValue(of({ response: dashboard }) as never);
    getWidgetResultMock.mockReturnValue(of({ response: done }) as never);
    renderWithStore(<DashboardPage />, '/dashboards/sales');

    await waitFor(() => expect(widget(3)).toHaveTextContent('unsupportedVisualization'));
    expect(getWidgetResultMock).not.toHaveBeenCalledWith('sales', 3, expect.anything(), expect.anything());
  });

  it('should take parameter values from the URL', async () => {
    getDashboardMock.mockReturnValue(of({ response: dashboard }) as never);
    getWidgetResultMock.mockReturnValue(of({ response: done }) as never);
    renderWithStore(<DashboardPage />, '/dashboards/sales?p_region=south');

    await screen.findByTestId('visualization');
    expect(getWidgetResultMock).toHaveBeenCalledWith('sales', 2, { region: 'south' }, undefined);
  });

  it('should not show the compatibility warning for a supported dashboard', async () => {
    getDashboardMock.mockReturnValue(of({
      response: { ...dashboard, compatibility: { supported: true, issues: [] } },
    }) as never);
    getWidgetResultMock.mockReturnValue(of({ response: done }) as never);
    renderWithStore(<DashboardPage />, '/dashboards/sales');

    await screen.findByTestId('visualization');
    expect(screen.queryByText('dashboard.compatibilityTitle')).not.toBeInTheDocument();
  });

  it('should list compatibility issues with the widget name', async () => {
    getDashboardMock.mockReturnValue(of({
      response: {
        ...dashboard,
        compatibility: {
          supported: false,
          issues: [
            { widgetId: 3, code: 'UNSUPPORTED_VISUALIZATION', detail: 'SANKEY' },
            { code: 'DASHBOARD_FILTERS' },
          ],
        },
      },
    }) as never);
    getWidgetResultMock.mockReturnValue(of({ response: done }) as never);
    renderWithStore(<DashboardPage />, '/dashboards/sales');

    expect(await screen.findByText('dashboard.compatibilityTitle')).toBeInTheDocument();
    expect(screen.getByText('Flows: UNSUPPORTED_VISUALIZATION (SANKEY)')).toBeInTheDocument();
    expect(screen.getByText('DASHBOARD_FILTERS')).toBeInTheDocument();
  });

  it('should show the not found state on 404', async () => {
    getDashboardMock.mockReturnValue(throwError({ status: 404, response: {} }) as never);
    renderWithStore(<DashboardPage />, '/dashboards/missing');

    expect(await screen.findByText('dashboard.notFoundDescription')).toBeInTheDocument();
    expect(getWidgetResultMock).not.toHaveBeenCalled();
  });

  it('should poll a pending widget result until it is done', async () => {
    getDashboardMock.mockReturnValue(of({ response: dashboard }) as never);
    getWidgetResultMock.mockReturnValue(of({ response: { status: 'pending', resultToken: 'token-1' } }) as never);
    pollWidgetResultMock.mockReturnValue(of({ response: done }) as never);
    renderWithStore(<DashboardPage />, '/dashboards/sales');

    expect(await screen.findByText('pending')).toBeInTheDocument();
    expect(await screen.findByTestId('visualization', {}, { timeout: 3000 })).toHaveTextContent('TABLE:2');
    expect(pollWidgetResultMock).toHaveBeenCalledWith('sales', 'token-1');
  });

  it('should show a widget error with retry and keep other widgets working', async () => {
    getDashboardMock.mockReturnValue(of({ response: dashboard }) as never);
    getWidgetResultMock
      .mockReturnValueOnce(throwError({ status: 500, response: {} }) as never)
      .mockReturnValueOnce(of({ response: done }) as never);
    renderWithStore(<DashboardPage />, '/dashboards/sales');

    expect(await screen.findByText('errors.widget')).toBeInTheDocument();
    expect(widget(1).innerHTML).toContain('Summary');
    fireEvent.click(screen.getByText('retry'));
    expect(await screen.findByTestId('visualization')).toHaveTextContent('TABLE:2');
  });

  it('should reload widgets bypassing the cache on Refresh', async () => {
    getDashboardMock.mockReturnValue(of({ response: dashboard }) as never);
    getWidgetResultMock.mockReturnValue(of({ response: done }) as never);
    renderWithStore(<DashboardPage />, '/dashboards/sales');

    await screen.findByTestId('visualization');
    fireEvent.click(screen.getByTestId(X_PATH.dashboardRefreshButton));
    await waitFor(() => expect(getWidgetResultMock).toHaveBeenLastCalledWith('sales', 2, { region: 'north' }, true));
  });
});
