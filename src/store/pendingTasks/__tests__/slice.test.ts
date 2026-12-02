import { ROWS_PER_PAGE_OPTIONS } from '#web-components/components/Table';
import { Order } from '#web-components/types/table';
import PendingTasksReducer, {
  PendingTasksState,
  getPendingTasksCountSuccess,
  getPendingTasksListSuccess,
  getPendingTasksCountClean,
  getPendingTasksListClean,
} from '../slice';

export const initialState: PendingTasksState = {
  list: [],
  count: 0,
  filterParams: {
    page: 0,
    rowsPerPage: ROWS_PER_PAGE_OPTIONS[0],
    order: Order.desc,
    orderField: 'created',
  },
};

describe('PendingTasks slice', () => {
  it('getPendingTasksCountSuccess should set correct state', () => {
    expect(
      PendingTasksReducer(
        initialState,
        getPendingTasksCountSuccess(42),
      ),
    ).toEqual({
      ...initialState,
      count: 42,
    });
  });
  it('getPendingTasksListSuccess should set correct state', () => {
    expect(
      PendingTasksReducer(
        initialState,
        getPendingTasksListSuccess({ list: [{ id: 'someTaskId' }], filterParams: initialState.filterParams } as any),
      ),
    ).toEqual({
      ...initialState,
      list: [{ id: 'someTaskId' }],
    });
  });
  it('getPendingTasksCountClean should clean count', () => {
    expect(
      PendingTasksReducer(
        {
          ...initialState,
          count: 48,
        },
        getPendingTasksCountClean(),
      ),
    ).toEqual(initialState);
  });

  it('getPendingTasksListClean should clean list', () => {
    expect(
      PendingTasksReducer(
        {
          ...initialState,
          list: [{ id: 'someTaskId' }] as any,
        },
        getPendingTasksListClean(),
      ),
    ).toEqual(initialState);
  });
});
