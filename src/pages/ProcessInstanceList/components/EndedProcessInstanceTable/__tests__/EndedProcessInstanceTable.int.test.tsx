import {
  vi, describe, it, expect,
} from 'vitest';
import React from 'react';
import { portalRender as render, screen } from '#shared/utils/testUtils';
import '@testing-library/jest-dom';
import { ProcessInstanceHistoryListItem } from '#shared/types/processInstance';
import { WithTranslation } from 'react-i18next';
import EndedProcessInstanceTable from '../EndedProcessInstanceTable';

const mockProcessInstances = [
  {
    processDefinitionName: 'Process 1',
    businessKey: 'Key 1',
    startTime: '2023-01-01T00:00:00Z',
    endTime: '2023-01-02T00:00:00Z',
    status: { title: 'Completed' },
    excerptId: '1',
  },
  {
    processDefinitionName: 'Process 2',
    businessKey: 'Key 2',
    startTime: '2023-01-03T00:00:00Z',
    endTime: '2023-01-04T00:00:00Z',
    status: { title: 'Failed' },
    excerptId: null,
  },
] as Array<ProcessInstanceHistoryListItem>;

const mockGetProcessInstances = vi.fn();

const defaultProps: WithTranslation & {
  processInstances: Array<ProcessInstanceHistoryListItem>;
  getProcessInstances: (filterParams: any, isInitialRequest?: boolean) => void;
  filterParams: any;
  isLoadingProcess: boolean;
} = {
  processInstances: mockProcessInstances,
  getProcessInstances: mockGetProcessInstances,
  filterParams: {
    page: 0, rowsPerPage: 10, order: 'asc', orderField: 'startTime',
  },
  isLoadingProcess: false,
  t: (key: string) => key,
  i18n: { language: 'en', exists: () => true } as any,
} as any;

describe('EndedProcessInstanceTable', () => {
  it('renders table with process instances', () => {
    render(<EndedProcessInstanceTable {...defaultProps} />);

    expect(screen.getByText('processInstancesList.components.table.columns.name')).toBeInTheDocument();
    expect(screen.getByText('processInstancesList.components.table.columns.businessKey')).toBeInTheDocument();
    expect(screen.getByText('processInstancesList.components.table.columns.startDateTime')).toBeInTheDocument();
    expect(screen.getByText('processInstancesList.components.table.columns.endDateTime')).toBeInTheDocument();
    expect(screen.getByText('processInstancesList.components.table.columns.result')).toBeInTheDocument();

    expect(screen.getByText('Process 1')).toBeInTheDocument();
    expect(screen.getByText('Key 1')).toBeInTheDocument();
    expect(screen.getByText('Process 2')).toBeInTheDocument();
    expect(screen.getByText('Key 2')).toBeInTheDocument();
  });

  it('calls getProcessInstances on mount', () => {
    render(<EndedProcessInstanceTable {...defaultProps} />);
    expect(mockGetProcessInstances).toHaveBeenCalledWith(defaultProps.filterParams, true);
  });

  it('displays loading state', () => {
    render(<EndedProcessInstanceTable {...defaultProps} isLoadingProcess />);
    expect(screen.queryByText('processInstancesList.components.table.emptyPlaceholderEnded')).not.toBeInTheDocument();
  });

  it('displays empty placeholder when no process instances', () => {
    render(<EndedProcessInstanceTable {...defaultProps} processInstances={[]} />);
    expect(screen.getByText('processInstancesList.components.table.emptyPlaceholderEnded')).toBeInTheDocument();
  });
});
