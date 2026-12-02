import { ROWS_PER_PAGE_OPTIONS } from '#web-components/components/Table';
import { Order } from '#web-components/types/table';
import ProcessInstancesHistoryReducer,
{
  ProcessInstancesHistoryState,
  getProcessInstancesHistoryClean,
  getProcessInstancesHistorySuccess,
} from '../slice';

describe('ProcessInstancesHistory slice', () => {
  const initialState: ProcessInstancesHistoryState = {
    list: [],
    count: 0,
    filterParams: {
      page: 0,
      rowsPerPage: ROWS_PER_PAGE_OPTIONS[0],
      order: Order.desc,
      orderField: 'endTime',
    },
  };
  it('getProcessInstancesHistorySuccess should set correct state', () => {
    expect(
      ProcessInstancesHistoryReducer(
        initialState,
        getProcessInstancesHistorySuccess({
          count: 42,
          list: [{ businessKey: 'hello' }] as any,
          filterParams: { page: 1 } as any,
        }),
      ),
    ).toEqual({
      ...initialState,
      count: 42,
      list: [{ businessKey: 'hello' }] as any,
      filterParams: { page: 1 } as any,
    });
  });
  it('getProcessInstancesHistoryClean should clean state', () => {
    expect(
      ProcessInstancesHistoryReducer(
        {
          count: 42,
          list: [{ businessKey: 'hello' }] as any,
          filterParams: { page: 1 } as any,
        },
        getProcessInstancesHistoryClean(),
      ),
    ).toEqual(initialState);
  });
});
