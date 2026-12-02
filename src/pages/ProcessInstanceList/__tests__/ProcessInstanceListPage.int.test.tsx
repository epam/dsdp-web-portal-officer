import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { getCommonReduxMockState } from 'utils/testUtils';
import { getProcessInstancesClean, getProcessInstancesRequest } from 'store/processInstances';
import { getProcessInstancesHistoryClean, getProcessInstancesHistoryRequest } from 'store/processInstancesHistory';
import { FilterParams, Order } from '#web-components/types/table';
import { ERROR_TYPE } from '#shared/types/common';
import { portalRender as render, screen, fireEvent } from '#shared/utils/testUtils';
import ProcessInstanceListPage from '../ProcessInstanceListPage';

type TableMockProps = {
  processInstances: Array<{ processDefinitionName: string }>,
  getProcessInstances: (filterParams: FilterParams, isInitialRequest?: boolean) => void,
  filterParams: FilterParams,
  isLoadingProcess: boolean,
};

type LayoutMockProps = {
  title: string,
  isLoading?: boolean,
  error?: unknown,
  children?: React.ReactNode,
};

const navigateMock = vi.fn();
const { layoutSpy } = vi.hoisted(() => ({ layoutSpy: vi.fn() }));
// Pick the latest render call made with props (the mocked export may also be invoked without arguments)
const getLayoutProps = (): LayoutMockProps | undefined => layoutSpy.mock.calls
  .map(([props]) => props as LayoutMockProps | undefined)
  .filter(Boolean)
  .pop();

vi.mock('react-router', async (importOriginal) => {
  const router: typeof import('react-router') = await importOriginal();
  return {
    ...router,
    useNavigate: () => navigateMock,
  };
});

vi.mock('components/Layouts/Standard', () => ({
  default: (props: LayoutMockProps) => {
    layoutSpy(props);
    return <div data-xpath="standard-layout">{props.children}</div>;
  },
}));

const { createTableMock } = vi.hoisted(() => ({
  createTableMock: (name: string) => function TableMock(props: TableMockProps) {
    const {
      processInstances, getProcessInstances, filterParams, isLoadingProcess,
    } = props;
    return (
      <div data-xpath={name} data-loading={String(isLoadingProcess)} data-rows={filterParams.rowsPerPage}>
        {processInstances.map((item) => <span key={item.processDefinitionName}>{item.processDefinitionName}</span>)}
        <button type="button" onClick={() => getProcessInstances(filterParams, true)}>{`${name}-initial`}</button>
        <button type="button" onClick={() => getProcessInstances(filterParams, false)}>{`${name}-filter`}</button>
      </div>
    );
  },
}));

vi.mock('../components/ActiveProcessInstanceTable', () => ({
  default: createTableMock('active-table'),
}));

vi.mock('../components/EndedProcessInstanceTable', () => ({
  default: createTableMock('ended-table'),
}));

const activeFilterParams: FilterParams = {
  page: 0, rowsPerPage: 10, order: Order.desc, orderField: 'startTime',
};
const endedFilterParams: FilterParams = {
  page: 1, rowsPerPage: 20, order: Order.asc, orderField: 'endTime',
};

const getState = (asyncActionMap: Record<string, unknown> = {}) => getCommonReduxMockState({
  asyncAction: { asyncActionMap },
  processInstances: {
    list: [{ processDefinitionName: 'Active process' }],
    count: 0,
    filterParams: activeFilterParams,
  },
  processInstancesHistory: {
    list: [{ processDefinitionName: 'Ended process' }],
    filterParams: endedFilterParams,
  },
});

const ACTIVE_KEY = 'processInstances/getProcessInstances';
const HISTORY_KEY = 'processInstancesHistory/getProcessInstancesHistory';

describe('ProcessInstanceListPage', () => {
  beforeEach(() => {
    layoutSpy.mockClear();
    navigateMock.mockClear();
  });

  it('should render layout with title and active tab by default', async () => {
    render(<ProcessInstanceListPage />, { preloadedState: getState(), dispatchMock: vi.fn() });

    expect(await screen.findByTestId('active-table')).toHaveAttribute('data-rows', '10');
    expect(getLayoutProps()).toEqual(expect.objectContaining({ title: 'title', isLoading: false, error: undefined }));
    expect(screen.getByText('components.tabs.inProgress')).toBeInTheDocument();
    expect(screen.getByText('components.tabs.closed')).toBeInTheDocument();
    expect(screen.getByText('Active process')).toBeInTheDocument();
    expect(screen.queryByTestId('ended-table')).not.toBeInTheDocument();
  });

  it('should render ended tab when it is selected in query string', () => {
    render(<ProcessInstanceListPage />, {
      preloadedState: getState(),
      dispatchMock: vi.fn(),
      locationSettings: { pathname: '/process-instance-list', search: '?tab=ended' },
    });

    expect(screen.getByTestId('ended-table')).toHaveAttribute('data-rows', '20');
    expect(screen.getByText('Ended process')).toBeInTheDocument();
    expect(screen.queryByTestId('active-table')).not.toBeInTheDocument();
  });

  it('should navigate with tab query on tab change', () => {
    render(<ProcessInstanceListPage />, { preloadedState: getState(), dispatchMock: vi.fn() });

    fireEvent.click(screen.getByText('components.tabs.closed'));

    expect(navigateMock).toHaveBeenCalledWith({ search: '?tab=ended' });
  });

  it('should dispatch active instances request for initial request when not loaded', () => {
    const dispatchMock = vi.fn();
    render(<ProcessInstanceListPage />, { preloadedState: getState(), dispatchMock });

    fireEvent.click(screen.getByText('active-table-initial'));

    expect(dispatchMock).toHaveBeenCalledWith(getProcessInstancesRequest({
      filterParams: activeFilterParams, isInitialRequest: true,
    }));
  });

  it('should skip initial active request when already loaded but dispatch on filter change', () => {
    const dispatchMock = vi.fn();
    render(<ProcessInstanceListPage />, {
      preloadedState: getState({ [ACTIVE_KEY]: { isLoading: false, isLoaded: true } }),
      dispatchMock,
    });

    fireEvent.click(screen.getByText('active-table-initial'));
    expect(dispatchMock).not.toHaveBeenCalledWith(expect.objectContaining({ type: getProcessInstancesRequest.type }));

    fireEvent.click(screen.getByText('active-table-filter'));
    expect(dispatchMock).toHaveBeenCalledWith(getProcessInstancesRequest({
      filterParams: activeFilterParams, isInitialRequest: false,
    }));
  });

  it('should dispatch history request for initial request when not loaded', () => {
    const dispatchMock = vi.fn();
    render(<ProcessInstanceListPage />, {
      preloadedState: getState(),
      dispatchMock,
      locationSettings: { pathname: '/process-instance-list', search: '?tab=ended' },
    });

    fireEvent.click(screen.getByText('ended-table-initial'));

    expect(dispatchMock).toHaveBeenCalledWith(getProcessInstancesHistoryRequest({
      filterParams: endedFilterParams, isInitialRequest: true,
    }));
  });

  it('should skip initial history request when already loaded but dispatch on filter change', () => {
    const dispatchMock = vi.fn();
    render(<ProcessInstanceListPage />, {
      preloadedState: getState({ [HISTORY_KEY]: { isLoading: false, isLoaded: true } }),
      dispatchMock,
      locationSettings: { pathname: '/process-instance-list', search: '?tab=ended' },
    });

    fireEvent.click(screen.getByText('ended-table-initial'));
    expect(dispatchMock).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: getProcessInstancesHistoryRequest.type }),
    );

    fireEvent.click(screen.getByText('ended-table-filter'));
    expect(dispatchMock).toHaveBeenCalledWith(getProcessInstancesHistoryRequest({
      filterParams: endedFilterParams, isInitialRequest: false,
    }));
  });

  it('should be loading when active instances are loading', () => {
    render(<ProcessInstanceListPage />, {
      preloadedState: getState({ [ACTIVE_KEY]: { isLoading: true, isLoaded: false } }),
      dispatchMock: vi.fn(),
    });

    expect(getLayoutProps()?.isLoading).toBe(true);
    expect(screen.getByTestId('active-table')).toHaveAttribute('data-loading', 'true');
  });

  it('should be loading when history instances are loading', () => {
    render(<ProcessInstanceListPage />, {
      preloadedState: getState({ [HISTORY_KEY]: { isLoading: true, isLoaded: false } }),
      dispatchMock: vi.fn(),
    });

    expect(getLayoutProps()?.isLoading).toBe(true);
    expect(screen.getByTestId('active-table')).toHaveAttribute('data-loading', 'false');
  });

  it('should pass active instances error to layout', () => {
    const error = { type: ERROR_TYPE.CRITICAL, message: 'active error' };
    render(<ProcessInstanceListPage />, {
      preloadedState: getState({ [ACTIVE_KEY]: { isLoading: false, isLoaded: false, errors: [error] } }),
      dispatchMock: vi.fn(),
    });

    expect(getLayoutProps()?.error).toEqual(error);
  });

  it('should pass history error to layout when there is no active instances error', () => {
    const error = { type: ERROR_TYPE.CRITICAL, message: 'history error' };
    render(<ProcessInstanceListPage />, {
      preloadedState: getState({ [HISTORY_KEY]: { isLoading: false, isLoaded: false, errors: [error] } }),
      dispatchMock: vi.fn(),
    });

    expect(getLayoutProps()?.error).toEqual(error);
  });

  it('should clean both stores on unmount', () => {
    const dispatchMock = vi.fn();
    const { unmount } = render(<ProcessInstanceListPage />, { preloadedState: getState(), dispatchMock });

    unmount();

    expect(dispatchMock).toHaveBeenCalledWith(getProcessInstancesHistoryClean());
    expect(dispatchMock).toHaveBeenCalledWith(getProcessInstancesClean());
  });
});
