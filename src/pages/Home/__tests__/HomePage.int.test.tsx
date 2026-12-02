import React from 'react';
import {
  vi, describe, it, expect, afterEach,
} from 'vitest';
import type { i18n as I18n, TFunction } from 'i18next';

import { getCommonReduxMockState } from 'utils/testUtils';
import { ROUTES } from 'constants/routes';
import { X_PATH } from 'constants/xPath';
import {
  portalRender as render,
  screen,
  within,
} from '#shared/utils/testUtils';

import HomePage from '../HomePage';

const mockState = getCommonReduxMockState({});

type HomePageProps = React.ComponentProps<typeof HomePage>;

function getProps(overrides: Partial<HomePageProps> = {}): HomePageProps {
  return {
    processDefinitionsCount: 1,
    processInstancesCount: 2,
    pendingTasksCount: 3,
    isLoading: false,
    isProcessInstancesCountError: false,
    isProcessDefinitionsCountError: false,
    isPendingTasksCountError: false,
    getProcessDefinitionsCount: vi.fn(),
    getProcessInstancesCountRequest: vi.fn(),
    getPendingTasksCount: vi.fn(),
    t: ((key: string) => key) as unknown as TFunction,
    i18n: {} as I18n,
    tReady: true,
    classes: { root: '', menuItem: '' },
    ...overrides,
  } as HomePageProps;
}

describe('HomePage', () => {
  it('should request all counters on mount', () => {
    const props = getProps();
    render(<HomePage {...props} />, { preloadedState: mockState });

    expect(props.getProcessDefinitionsCount).toHaveBeenCalledTimes(1);
    expect(props.getProcessInstancesCountRequest).toHaveBeenCalledTimes(1);
    expect(props.getPendingTasksCount).toHaveBeenCalledTimes(1);
  });

  it('should render menu panels with counts and links', () => {
    render(<HomePage {...getProps()} />, { preloadedState: mockState });

    expect(screen.getByText('pages:home.title')).toBeInTheDocument();

    const definitions = screen.getByTestId(X_PATH.processDefinitionOption);
    expect(definitions).toHaveAttribute('href', ROUTES.PROCESS_LIST);
    expect(within(definitions).getByText('appSections.processDefinition.title')).toBeInTheDocument();
    expect(within(definitions).getByText('1')).toBeInTheDocument();

    const instances = screen.getByTestId(X_PATH.processActiveOption);
    expect(instances).toHaveAttribute('href', ROUTES.PROCESS_INSTANCE_LIST);
    expect(within(instances).getByText('2')).toBeInTheDocument();

    const tasks = screen.getByTestId(X_PATH.taskOption);
    expect(tasks).toHaveAttribute('href', ROUTES.USER_TASK_LIST);
    expect(within(tasks).getByText('3')).toBeInTheDocument();

    const reports = screen.getByTestId(X_PATH.reportOption);
    expect(reports).toHaveAttribute('href', ROUTES.REPORTS_LIST);
    expect(within(reports).getByText('appSections.report.title')).toBeInTheDocument();

    expect(screen.queryByText('errors:unknown')).not.toBeInTheDocument();
  });

  it('should render error text instead of counts when counters failed to load', () => {
    render(<HomePage {...getProps({
      isProcessDefinitionsCountError: true,
      isProcessInstancesCountError: true,
      isPendingTasksCountError: true,
    })}
    />, { preloadedState: mockState });

    expect(screen.getAllByText('errors:unknown')).toHaveLength(3);
    expect(within(screen.getByTestId(X_PATH.processDefinitionOption)).queryByText('1')).not.toBeInTheDocument();
  });
});

describe('HomePage with the dashboards feature flag', () => {
  const originalEnv = global.ENVIRONMENT_VARIABLES;

  afterEach(() => {
    global.ENVIRONMENT_VARIABLES = originalEnv;
  });

  it('should show the Reports tile and no Dashboards tile when the flag is absent', () => {
    expect(originalEnv.dashboardsEnabled).toBeUndefined();
    render(<HomePage {...getProps()} />, { preloadedState: mockState });

    expect(screen.getByTestId(X_PATH.reportOption)).toHaveAttribute('href', ROUTES.REPORTS_LIST);
    expect(screen.queryByTestId(X_PATH.dashboardOption)).not.toBeInTheDocument();
  });

  it('should show the Dashboards tile instead of Reports when the flag is "true"', () => {
    global.ENVIRONMENT_VARIABLES = { ...originalEnv, dashboardsEnabled: 'true' };
    render(<HomePage {...getProps()} />, { preloadedState: mockState });

    const dashboards = screen.getByTestId(X_PATH.dashboardOption);
    expect(dashboards).toHaveAttribute('href', ROUTES.DASHBOARD_LIST);
    expect(within(dashboards).getByText('appSections.dashboards.title')).toBeInTheDocument();
    expect(screen.queryByTestId(X_PATH.reportOption)).not.toBeInTheDocument();
  });
});
