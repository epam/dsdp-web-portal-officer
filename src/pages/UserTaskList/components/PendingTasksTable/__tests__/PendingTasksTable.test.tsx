import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { WithTranslation } from 'react-i18next';
import { portalRender as render, screen, fireEvent } from '#shared/utils/testUtils';
import { Order } from '#web-components/types/table';
import { UserTask } from '#shared/types/task';
import { customNavigate } from '#shared/utils/common';
import { ROUTES } from 'constants/routes';
import { getCommonReduxMockState } from 'utils/testUtils';

import PendingTasksTable from '../PendingTasksTable';

vi.mock('#shared/utils/common', async (importOriginal) => {
  const original = await importOriginal<typeof import('#shared/utils/common')>();
  return {
    ...original,
    customNavigate: vi.fn(),
  };
});

const tasks = [
  {
    id: 'task-1',
    name: 'Assigned task',
    assignee: 'officer',
    created: '2023-01-01T10:00:00Z',
    processDefinitionName: 'Process 1',
    businessKey: 'Key 1',
    processInstanceId: 'pi-1',
    suspended: false,
  },
  {
    id: 'task-2',
    name: 'Unassigned task',
    assignee: null,
    created: '2023-01-02T10:00:00Z',
    processDefinitionName: 'Process 2',
    businessKey: 'Key 2',
    processInstanceId: 'pi-2',
    suspended: false,
  },
  {
    id: 'task-3',
    name: '',
    assignee: null,
    created: '2023-01-03T10:00:00Z',
    processDefinitionName: 'Process 3',
    processInstanceId: 'pi-3',
    suspended: true,
  },
] as unknown as UserTask[];

const filterParams = {
  page: 0,
  rowsPerPage: 10,
  order: Order.desc,
  orderField: 'created',
};

const getPendingTasksList = vi.fn();
const claimTask = vi.fn();

const defaultProps = {
  tasksList: tasks,
  getPendingTasksList,
  claimTask,
  filterParams,
  isLoadingTasks: false,
  t: (key: string) => key,
  i18n: { language: 'en' },
} as unknown as WithTranslation & React.ComponentProps<typeof PendingTasksTable>;

const preloadedState = getCommonReduxMockState({});

describe('PendingTasksTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should call getPendingTasksList on mount as initial request', () => {
    render(<PendingTasksTable {...defaultProps} />, { preloadedState });

    expect(getPendingTasksList).toHaveBeenCalledTimes(1);
    expect(getPendingTasksList).toHaveBeenCalledWith(filterParams, true);
  });

  it('should render column titles and task data', () => {
    render(<PendingTasksTable {...defaultProps} />, { preloadedState });

    [
      'processDefinitionName',
      'businessKey',
      'name',
      'dateCreated',
      'action',
    ].forEach((column) => {
      expect(screen.getByText(`tasksList.components.pendingTasksTable.columns.${column}`)).toBeInTheDocument();
    });

    expect(screen.getByText('Process 1')).toBeInTheDocument();
    expect(screen.getByText('Key 1')).toBeInTheDocument();
    expect(screen.getByText('Assigned task')).toBeInTheDocument();
    expect(screen.getByText('Unassigned task')).toBeInTheDocument();
  });

  it('should render action buttons depending on assignee and suspended state', () => {
    render(<PendingTasksTable {...defaultProps} />, { preloadedState });

    expect(screen.getAllByTestId('components.pendingTasksTable.executeAction')).toHaveLength(1);
    const acceptButtons = screen.getAllByTestId('components.pendingTasksTable.acceptAction');
    expect(acceptButtons).toHaveLength(2);
    expect(acceptButtons.filter((button) => (button as HTMLButtonElement).disabled)).toHaveLength(1);
  });

  it('should navigate to the task page on execute', () => {
    render(<PendingTasksTable {...defaultProps} />, { preloadedState });

    fireEvent.click(screen.getByTestId('components.pendingTasksTable.executeAction'));

    expect(customNavigate).toHaveBeenCalledWith(ROUTES.USER_TASK.replace(':taskId', 'task-1'));
    expect(claimTask).not.toHaveBeenCalled();
  });

  it('should claim the task on accept', () => {
    render(<PendingTasksTable {...defaultProps} />, { preloadedState });

    const enabledAccept = screen.getAllByTestId('components.pendingTasksTable.acceptAction')
      .find((button) => !(button as HTMLButtonElement).disabled) as HTMLElement;
    fireEvent.click(enabledAccept);

    expect(claimTask).toHaveBeenCalledWith('task-2', 'Unassigned task');
    expect(customNavigate).not.toHaveBeenCalled();
  });

  it('should request list with new filter params on sort change', () => {
    render(<PendingTasksTable {...defaultProps} />, { preloadedState });
    getPendingTasksList.mockClear();

    fireEvent.click(screen.getByText('tasksList.components.pendingTasksTable.columns.dateCreated'));

    expect(getPendingTasksList).toHaveBeenCalledWith(expect.objectContaining({
      orderField: 'created',
      order: Order.asc,
    }), false);
  });

  it('should show empty placeholder when list is empty', () => {
    render(<PendingTasksTable {...defaultProps} tasksList={[]} />, { preloadedState });

    expect(screen.getByText('tasksList.components.pendingTasksTable.emptyPlaceholder')).toBeInTheDocument();
  });

  it('should hide empty placeholder while loading', () => {
    render(<PendingTasksTable {...defaultProps} tasksList={[]} isLoadingTasks />, { preloadedState });

    expect(screen.queryByText('tasksList.components.pendingTasksTable.emptyPlaceholder')).not.toBeInTheDocument();
  });
});
