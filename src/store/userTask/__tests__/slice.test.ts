import { UserTask } from '#shared/types/task';
import { Form, FormSubmission } from '#web-components/components/Form/types';
import UserTaskReducer, {
  completeTaskRequest,
  completeTaskSuccess,
  getFormSuccess,
  getTaskRequest,
  getTaskSuccess,
  UserTaskState,
} from '../slice';

describe('UserTask slice', () => {
  const initialState: UserTaskState = {
    data: null,
    form: null,
  };
  const testTaskData: UserTask = {
    assignee: null,
    created: 'someDateString',
    description: 'some description',
    formKey: 'someFormKey',
    id: 'someTaskId',
    name: 'someTaskName',
    processDefinitionId: 'someDId',
    processDefinitionName: 'someDName',
    processInstanceId: 'someIId',
    suspended: false,
  } as any;
  it('getTask action should set isLoading to true', () => {
    expect(UserTaskReducer(initialState, getTaskRequest('someTaskId')))
      .toMatchObject({ ...initialState, data: null, form: null });
  });
  it('getTaskSuccess action should set isLoading to false and set task data to given value', () => {
    expect(UserTaskReducer(
      initialState,
      getTaskSuccess(testTaskData),
    )).toMatchObject({ ...initialState, data: testTaskData });
  });
  it('getFormSuccess action should set isLoading to false and set form data to given value', () => {
    expect(UserTaskReducer(
      initialState,
      getFormSuccess({ _id: 'someFormId' } as Form),
    )).toMatchObject({ ...initialState, form: { _id: 'someFormId' } });
  });
  it('completeTaskRequest action should set submission', () => {
    expect(
      UserTaskReducer(
        initialState,
        completeTaskRequest({ taskId: 'someTaskId11111', formData: { data: {} } as FormSubmission }),
      ),
    )
      .toMatchObject({ ...initialState, data: {} });
  });
  it('completeTaskSuccess action should set isLoading to false', () => {
    expect(UserTaskReducer(initialState, completeTaskSuccess())).toMatchObject({ ...initialState });
  });
});
