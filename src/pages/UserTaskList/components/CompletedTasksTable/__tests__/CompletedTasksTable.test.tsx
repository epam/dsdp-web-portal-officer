import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { WithTranslation } from 'react-i18next';
import { portalRender as render, screen, fireEvent } from '#shared/utils/testUtils';
import { Order } from '#web-components/types/table';
import { UserTaskHistory } from '#shared/types/task';
import { getCommonReduxMockState } from 'utils/testUtils';

import CompletedTasksTable from '../CompletedTasksTable';

const tasks = [
  {
    activityInstanceId: 'a-1',
    taskDefinitionName: 'Task definition 1',
    processDefinitionName: 'Process 1',
    businessKey: 'Key 1',
    processInstanceId: 'pi-1',
    startTime: '2023-01-01T10:00:00Z',
    endTime: '2023-01-02T10:00:00Z',
  },
  {
    activityInstanceId: 'a-2',
    taskDefinitionName: 'Task definition 2',
    processDefinitionName: 'Process 2',
    processInstanceId: 'pi-2',
    startTime: '2023-01-03T10:00:00Z',
    endTime: '2023-01-04T10:00:00Z',
  },
] as unknown as UserTaskHistory[];

const filterParams = {
  page: 0,
  rowsPerPage: 10,
  order: Order.desc,
  orderField: 'endTime',
};

const getCompetedTasksList = vi.fn();

const defaultProps = {
  tasksList: tasks,
  getCompetedTasksList,
  filterParams,
  isLoadingTasks: false,
  t: (key: string) => key,
  i18n: { language: 'en' },
} as unknown as WithTranslation & React.ComponentProps<typeof CompletedTasksTable>;

const preloadedState = getCommonReduxMockState({});

describe('CompletedTasksTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should call getCompetedTasksList on mount as initial request', () => {
    render(<CompletedTasksTable {...defaultProps} />, { preloadedState });

    expect(getCompetedTasksList).toHaveBeenCalledTimes(1);
    expect(getCompetedTasksList).toHaveBeenCalledWith(filterParams, true);
  });

  it('should render column titles and task data', () => {
    render(<CompletedTasksTable {...defaultProps} />, { preloadedState });

    [
      'processDefinitionName',
      'businessKey',
      'name',
      'dateCreated',
      'dateCompleted',
    ].forEach((column) => {
      expect(screen.getByText(`tasksList.components.completedTasksTable.columns.${column}`)).toBeInTheDocument();
    });

    expect(screen.getByText('Process 1')).toBeInTheDocument();
    expect(screen.getByText('Key 1')).toBeInTheDocument();
    expect(screen.getByText('Task definition 1')).toBeInTheDocument();
    expect(screen.getByText('Process 2')).toBeInTheDocument();
    expect(screen.getByText('Task definition 2')).toBeInTheDocument();
  });

  it('should request list with new filter params on sort change', () => {
    render(<CompletedTasksTable {...defaultProps} />, { preloadedState });
    getCompetedTasksList.mockClear();

    fireEvent.click(screen.getByText('tasksList.components.completedTasksTable.columns.dateCreated'));

    expect(getCompetedTasksList).toHaveBeenCalledWith(expect.objectContaining({
      orderField: 'startTime',
      order: Order.asc,
      page: 0,
      rowsPerPage: 10,
    }), false);
  });

  it('should show empty placeholder when list is empty', () => {
    render(<CompletedTasksTable {...defaultProps} tasksList={[]} />, { preloadedState });

    expect(screen.getByText('tasksList.components.completedTasksTable.emptyPlaceholder')).toBeInTheDocument();
  });

  it('should hide empty placeholder while loading', () => {
    render(<CompletedTasksTable {...defaultProps} tasksList={[]} isLoadingTasks />, { preloadedState });

    expect(screen.queryByText('tasksList.components.completedTasksTable.emptyPlaceholder')).not.toBeInTheDocument();
  });
});
