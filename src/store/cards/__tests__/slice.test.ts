import { Form } from '#web-components/components/Form/types';
import CardReducer, {
  CardsState, getCardListSuccess, getCardSuccess,
} from '../slice';

describe('Card slice', () => {
  const initialState: CardsState = {
    list: [],
    card: null,
  };
  it('getCardListSuccess action should set list of cards', () => {
    expect(CardReducer(initialState, getCardListSuccess([{ id: 'id', name: 'name' }])))
      .toMatchObject({ ...initialState, list: [{ id: 'id', name: 'name' }] });
  });
  it('getCardSuccess action should set card data', () => {
    expect(CardReducer(initialState, getCardSuccess({ title: 'title', name: 'name' } as Form)))
      .toMatchObject({ ...initialState, card: { title: 'title', name: 'name' } });
  });
});
