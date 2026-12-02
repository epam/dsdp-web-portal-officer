import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { WithTranslation } from 'react-i18next';
import { ProcessInstanceListItem, ProcessInstanceStatusCode } from '#shared/types/processInstance';
import { FilterParams, Order } from '#web-components/types/table';
import { X_PATH } from 'constants/xPath';
import {
  portalRender as render, screen, fireEvent, within,
} from '#shared/utils/testUtils';
import ActiveProcessInstanceTable from '../ActiveProcessInstanceTable';

const createItem = (id: string, name: string, key: string, statusTitle: string) => ({
  processInstanceId: id,
  processDefinitionName: name,
  businessKey: key,
  startTime: '2023-01-01T10:00:00Z',
  status: { code: ProcessInstanceStatusCode.ACTIVE, title: statusTitle },
}) as unknown as ProcessInstanceListItem;

const processInstances = [
  createItem('1', 'Process 1', 'Key 1', 'inProgress'),
  createItem('2', 'Process 2', 'Key 2', 'pending'),
];

const filterParams: FilterParams = {
  page: 0,
  rowsPerPage: 10,
  order: Order.desc,
  orderField: 'startTime',
};

type Props = React.ComponentProps<typeof ActiveProcessInstanceTable>;

const getProcessInstancesMock = vi.fn();

const defaultProps = {
  processInstances,
  getProcessInstances: getProcessInstancesMock,
  filterParams,
  isLoadingProcess: false,
  t: (key: string) => key,
  i18n: { language: 'en', t: (key: string) => key },
} as unknown as Props & WithTranslation;

const renderTable = (props: Partial<Props> = {}) => render(
  <ActiveProcessInstanceTable {...defaultProps} {...props} />,
  { preloadedState: {} },
);

describe('ActiveProcessInstanceTable', () => {
  beforeEach(() => {
    getProcessInstancesMock.mockClear();
  });

  it('should load instances on mount as initial request', () => {
    renderTable();

    expect(getProcessInstancesMock).toHaveBeenCalledTimes(1);
    expect(getProcessInstancesMock).toHaveBeenCalledWith(filterParams, true);
  });

  it('should render column titles and rows with localized status', () => {
    renderTable();

    [
      'processInstancesList.components.table.columns.name',
      'processInstancesList.components.table.columns.businessKey',
      'processInstancesList.components.table.columns.startDateTime',
      'processInstancesList.components.table.columns.status',
    ].forEach((title) => expect(screen.getByText(title)).toBeInTheDocument());

    expect(document.querySelectorAll('tbody tr')).toHaveLength(2);
    const firstRow = screen.getByText('Process 1').closest('tr') as HTMLElement;
    const secondRow = screen.getByText('Process 2').closest('tr') as HTMLElement;
    expect(within(firstRow).getByText('Key 1')).toBeInTheDocument();
    expect(within(firstRow).getByText('serverMessages:inProgress')).toBeInTheDocument();
    expect(within(secondRow).getByText('Key 2')).toBeInTheDocument();
    expect(within(secondRow).getByText('serverMessages:pending')).toBeInTheDocument();
  });

  it('should render empty placeholder when there are no instances', () => {
    renderTable({ processInstances: [] });

    expect(screen.getByText('processInstancesList.components.table.emptyPlaceholderActive')).toBeInTheDocument();
  });

  it('should hide empty placeholder while loading', () => {
    renderTable({ processInstances: [], isLoadingProcess: true });

    expect(screen.queryByText('processInstancesList.components.table.emptyPlaceholderActive'))
      .not.toBeInTheDocument();
  });

  it('should request instances (non-initial) when filter changes', () => {
    renderTable({ filterParams: { ...filterParams, rowsPerPage: 1 } });
    getProcessInstancesMock.mockClear();

    fireEvent.click(screen.getByTestId(X_PATH.tableNextPage));

    expect(getProcessInstancesMock).toHaveBeenCalledWith({
      page: 1,
      rowsPerPage: 1,
      order: Order.desc,
      orderField: 'startTime',
    }, false);
  });
});
