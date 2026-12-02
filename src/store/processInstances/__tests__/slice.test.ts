import { ProcessInstanceListItem } from '#shared/types/processInstance';
import { ROWS_PER_PAGE_OPTIONS } from '#web-components/components/Table';
import { Order } from '#web-components/types/table';

import ProcessInstancesReducer, {
  getProcessInstancesCountSuccess,
  getProcessInstancesSuccess,
  ProcessInstancesState,
} from '../slice';

describe('ProcessInstances slice', () => {
  const initialState: ProcessInstancesState = {
    list: [],
    count: 0,
    filterParams: {
      page: 0,
      rowsPerPage: ROWS_PER_PAGE_OPTIONS[0],
      order: Order.desc,
      orderField: '',
    },
  };
  const testProcessInstance = {
    processDefinitionName: 'string',
    startTime: 'string',
    processDefinitionId: 'string',
  } as ProcessInstanceListItem;

  it('getProcessInstancesCountSuccess action should set isLoading to false and set count to given value', () => {
    expect(ProcessInstancesReducer(
      initialState,
      getProcessInstancesCountSuccess(42),
    )).toMatchObject({ ...initialState, count: 42 });
  });

  it('getProcessInstancesSuccess action should set isLoading to false and set list to given value', () => {
    expect(
      ProcessInstancesReducer(initialState, getProcessInstancesSuccess({
        list: [testProcessInstance],
        filterParams: {
          page: 10,
          rowsPerPage: 10,
          order: Order.desc,
          orderField: '',
        },
      })),
    )
      .toMatchObject({
        ...initialState,
        list: [testProcessInstance],
        filterParams: {
          page: 10,
          rowsPerPage: 10,
          order: Order.desc,
          orderField: '',
        },
      });
  });
});
