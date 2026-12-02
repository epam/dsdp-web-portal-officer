import { ProcessDefinition } from '#shared/types/processDefinition';
import { processDefinitionFormatter } from 'utils/processDefinition';

describe('Process definition utils', () => {
  it('should create name for process definition without name', () => {
    const processDefinitions: Array<ProcessDefinition> = [
      {
        id: 'withName',
        name: 'someName',
      },
      {
        id: 'withoutName',
      },
    ] as unknown as Array<ProcessDefinition>;
    const formatted = processDefinitionFormatter(processDefinitions);
    expect(formatted).toEqual([
      {
        id: 'withName',
        name: 'someName',
      },
      {
        id: 'withoutName',
        name: 'Process definition 2',
      },
    ]);
  });
});
