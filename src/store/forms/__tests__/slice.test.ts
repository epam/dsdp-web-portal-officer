import { Form } from '#web-components/components/Form/types';
import FormReducer, {
  FormsState, getFormSuccess,
} from '../slice';

describe('Card slice', () => {
  const initialState: FormsState = {
    form: null,
  };
  it('getInfoSuccess action should set form data', () => {
    expect(FormReducer(initialState, getFormSuccess({ title: 'title', name: 'name' } as Form)))
      .toMatchObject({ ...initialState, form: { title: 'title', name: 'name' } });
  });
});
