import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import {
  portalRender as render,
  screen,
  fireEvent,
} from '#shared/utils/testUtils';
import { Order } from '#web-components/types/table';
import { ErrorInfo } from '#shared/types/common';
import { getCommonReduxMockState } from 'utils/testUtils';
import { X_PATH } from 'constants/xPath';
import { TAB_QUERY_PARAM, UserTaskListTabs } from 'constants/tabs';
import {
  claimTaskRequest,
  getPendingTasksListClean,
  getPendingTasksListRequest,
} from 'store/pendingTasks';
import {
  getCompletedTasksListClean,
  getCompletedTasksListRequest,
} from 'store/completedTasks';

import UserTaskListPage from '../UserTaskListPage';

const navigateMock = vi.fn();

vi.mock('react-router', async (importOriginal) => {
  const router = await importOriginal<typeof import('react-router')>();
  return {
    ...router,
    useNavigate: () => navigateMock,
  };
});

vi.mock('components/Layouts/Standard', () => ({
  default: ({
    title, isLoading, error, children,
  }: Readonly<{ title: string, isLoading?: boolean, error?: ErrorInfo, children?: React.ReactNode }>) => (
    <div data-xpath="standard-layout" data-loading={String(!!isLoading)}>
      <h1>{title}</h1>
      {error && <div data-xpath="layout-error">{error.message}</div>}
      {children}
    </div>
  ),
}));

const filterParams = {
  page: 0,
  rowsPerPage: 10,
  order: Order.desc,
  orderField: 'created',
};

const pendingTask = {
  id: 'task-1',
  name: 'Pending task',
  assignee: null,
  created: '2023-01-01T10:00:00Z',
  processDefinitionName: 'Pending process',
  processInstanceId: 'pi-1',
  suspended: false,
};

const completedTask = {
  activityInstanceId: 'a-1',
  taskDefinitionName: 'Completed task',
  processDefinitionName: 'Completed process',
  processInstanceId: 'pi-2',
  startTime: '2023-01-01T10:00:00Z',
  endTime: '2023-01-02T10:00:00Z',
};

const getState = (asyncActionMap: Record<string, unknown> = {}) => getCommonReduxMockState({
  asyncAction: { asyncActionMap },
  pendingTasks: { list: [pendingTask], count: 1, filterParams },
  completedTasks: { list: [completedTask], filterParams: { ...filterParams, orderField: 'endTime' } },
});

const closedTabLocation = { pathname: '/user-tasks', search: `?${TAB_QUERY_PARAM}=${UserTaskListTabs.closed}` };

describe('UserTaskListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render title and pending tasks tab by default', () => {
    const dispatchMock = vi.fn();
    render(<UserTaskListPage />, { preloadedState: getState(), dispatchMock });

    expect(screen.getByText('title')).toBeInTheDocument();
    expect(screen.getAllByTestId(X_PATH.tabsButton, { exact: false }).length).toBeGreaterThan(0);
    expect(screen.getByText('components.tabs.inProgress')).toBeInTheDocument();
    expect(screen.getByText('components.tabs.closed')).toBeInTheDocument();
    expect(screen.getByText('Pending process')).toBeInTheDocument();
    expect(screen.queryByText('Completed process')).not.toBeInTheDocument();
    expect(screen.getByTestId('standard-layout')).toHaveAttribute('data-loading', 'false');
  });

  it('should request pending tasks on mount', () => {
    const dispatchMock = vi.fn();
    render(<UserTaskListPage />, { preloadedState: getState(), dispatchMock });

    expect(dispatchMock).toHaveBeenCalledWith(getPendingTasksListRequest({ isInitialRequest: true, filterParams }));
    expect(dispatchMock).not.toHaveBeenCalledWith(expect.objectContaining({
      type: getCompletedTasksListRequest.type,
    }));
  });

  it('should dispatch claim task request on accept click', () => {
    const dispatchMock = vi.fn();
    render(<UserTaskListPage />, { preloadedState: getState(), dispatchMock });

    fireEvent.click(screen.getByTestId('components.pendingTasksTable.acceptAction'));

    expect(dispatchMock).toHaveBeenCalledWith(claimTaskRequest({ taskId: 'task-1', taskName: 'Pending task' }));
  });

  it('should request pending tasks with new filter params on sort change', () => {
    const dispatchMock = vi.fn();
    render(<UserTaskListPage />, { preloadedState: getState(), dispatchMock });

    fireEvent.click(screen.getByText('tasksList.components.pendingTasksTable.columns.dateCreated'));

    expect(dispatchMock).toHaveBeenCalledWith(getPendingTasksListRequest({
      isInitialRequest: false,
      filterParams: { ...filterParams, order: Order.asc },
    }));
  });

  it('should render completed tasks and request them when closed tab is in query', () => {
    const dispatchMock = vi.fn();
    render(<UserTaskListPage />, {
      preloadedState: getState(),
      dispatchMock,
      locationSettings: closedTabLocation,
    });

    expect(screen.getByText('Completed process')).toBeInTheDocument();
    expect(screen.queryByText('Pending process')).not.toBeInTheDocument();
    expect(dispatchMock).toHaveBeenCalledWith(getCompletedTasksListRequest({
      isInitialRequest: true,
      filterParams: { ...filterParams, orderField: 'endTime' },
    }));
  });

  it('should request completed tasks with new filter params on sort change', () => {
    const dispatchMock = vi.fn();
    render(<UserTaskListPage />, {
      preloadedState: getState(),
      dispatchMock,
      locationSettings: closedTabLocation,
    });

    fireEvent.click(screen.getByText('tasksList.components.completedTasksTable.columns.dateCreated'));

    expect(dispatchMock).toHaveBeenCalledWith(getCompletedTasksListRequest({
      isInitialRequest: false,
      filterParams: {
        ...filterParams,
        orderField: 'startTime',
        order: Order.asc,
      },
    }));
  });

  it('should navigate with tab query on tab change', () => {
    render(<UserTaskListPage />, { preloadedState: getState(), dispatchMock: vi.fn() });

    fireEvent.click(screen.getByText('components.tabs.closed'));

    expect(navigateMock).toHaveBeenCalledWith({ search: `?${TAB_QUERY_PARAM}=${UserTaskListTabs.closed}` });
  });

  it('should clean both task lists on unmount', () => {
    const dispatchMock = vi.fn();
    const { unmount } = render(<UserTaskListPage />, { preloadedState: getState(), dispatchMock });
    dispatchMock.mockClear();

    unmount();

    expect(dispatchMock).toHaveBeenCalledWith(getCompletedTasksListClean());
    expect(dispatchMock).toHaveBeenCalledWith(getPendingTasksListClean());
  });

  it.each([
    ['pending tasks', 'pendingTasks/getPendingTasksList'],
    ['completed tasks', 'completedTasks/getCompletedTasksList'],
    ['claim task', 'pendingTasks/claimTask'],
  ])('should show loading state while %s are loading', (_name, actionName) => {
    render(<UserTaskListPage />, {
      preloadedState: getState({ [actionName]: { isLoading: true } }),
      dispatchMock: vi.fn(),
    });

    expect(screen.getByTestId('standard-layout')).toHaveAttribute('data-loading', 'true');
  });

  it.each([
    ['pending tasks', 'pendingTasks/getPendingTasksList', 'pending error'],
    ['completed tasks', 'completedTasks/getCompletedTasksList', 'completed error'],
  ])('should pass %s error to layout', (_name, actionName, message) => {
    render(<UserTaskListPage />, {
      preloadedState: getState({ [actionName]: { isLoading: false, errors: [{ message }] } }),
      dispatchMock: vi.fn(),
    });

    expect(screen.getByTestId('layout-error')).toHaveTextContent(message);
  });
});
