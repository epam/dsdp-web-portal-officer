import { ProcessDefinition } from '#shared/types/processDefinition';
import { Form } from '#web-components/components/Form/types';
import ProcessDefinitionsReducer, {
  getProcessDefinitionFormClean, getProcessDefinitionFormSuccess, getProcessDefinitionSuccess, ProcessDefinitionsState,
} from '../slice';

describe('ProcessDefinitions slice', () => {
  const initialState: ProcessDefinitionsState = {
    list: [],
    groupData: {
      groups: [],
      ungrouped: [],
    },
    form: null,
    current: null,
    count: 0,
    formData: null,
  };
  it('getProcessDefinitionFormSuccess action should set form ', () => {
    expect(ProcessDefinitionsReducer(initialState, getProcessDefinitionFormSuccess({ _id: 'someFormId' } as Form)))
      .toMatchObject({ ...initialState, form: { _id: 'someFormId' } });
  });
  it('getProcessDefinitionSuccess action should set current process', () => {
    expect(ProcessDefinitionsReducer(
      initialState,
      getProcessDefinitionSuccess({ id: 'someProcessId' } as ProcessDefinition),
    ))
      .toMatchObject({ ...initialState, current: { id: 'someProcessId' } });
  });
  it('getProcessDefinitionFormClean action should clear form and current process', () => {
    expect(ProcessDefinitionsReducer(
      { ...initialState, form: {} as Form, current: {} as ProcessDefinition },
      getProcessDefinitionFormClean(),
    ))
      .toMatchObject({ ...initialState, form: null, current: null });
  });
});
