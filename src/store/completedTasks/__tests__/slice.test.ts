import { ROWS_PER_PAGE_OPTIONS } from '#web-components/components/Table';
import { Order } from '#web-components/types/table';
import CompletedTasksReducer,
{
  CompletedTasksState,
  getCompletedTasksListClean,
  getCompletedTasksListSuccess,
} from '../slice';

describe('CompletedTasks slice', () => {
  const initialState: CompletedTasksState = {
    list: [],
    count: 0,
    filterParams: {
      page: 0,
      rowsPerPage: ROWS_PER_PAGE_OPTIONS[0],
      order: Order.desc,
      orderField: 'endTime',
    },
  };
  it('getCompletedTasksListSuccess should set correct state', () => {
    expect(
      CompletedTasksReducer(
        initialState,
        getCompletedTasksListSuccess({
          ...initialState,
          count: 43,
        }),
      ),
    ).toEqual({
      ...initialState,
      count: 43,
    });
  });
  it('getCompletedTasksListClean should clean state', () => {
    expect(
      CompletedTasksReducer(
        {
          ...initialState,
          count: 48,
        },
        getCompletedTasksListClean(),
      ),
    ).toEqual(initialState);
  });
});
