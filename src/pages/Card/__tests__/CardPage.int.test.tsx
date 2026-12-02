import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { getCommonReduxMockState } from 'utils/testUtils';
import { getCardRequest } from 'store/cards';
import { ERROR_TYPE } from '#shared/types/common';
import { portalRender as render, screen } from '#shared/utils/testUtils';
import CardPage from '../CardPage';

type FormLayoutMockProps = {
  title: string,
  isLoading: boolean,
  components: unknown[],
  error?: unknown,
};

let formLayoutProps: FormLayoutMockProps | undefined;

vi.mock('components/Layouts/Form', () => ({
  default: (props: FormLayoutMockProps) => {
    formLayoutProps = props;
    return <div data-xpath="form-layout">{props.title}</div>;
  },
}));

vi.mock('react-router', async (importOriginal) => {
  const router: typeof import('react-router') = await importOriginal();
  return {
    ...router,
    useParams: () => ({ cardId: 'card-id' }),
  };
});

const cardComponents = [{ key: 'textField', type: 'textfield' }];

describe('CardPage', () => {
  beforeEach(() => {
    formLayoutProps = undefined;
  });

  it('should request card by id from route params on mount', () => {
    const dispatchMock = vi.fn();
    render(<CardPage />, {
      preloadedState: getCommonReduxMockState({ cards: { list: [], card: null } }),
      dispatchMock,
    });

    expect(dispatchMock).toHaveBeenCalledWith(getCardRequest('card-id'));
  });

  it('should pass localized card title and components to FormLayout', () => {
    const error = { type: ERROR_TYPE.VALIDATION, message: 'error' };
    render(<CardPage />, {
      preloadedState: getCommonReduxMockState({
        asyncAction: {
          asyncActionMap: {
            'cards/getCard': { isLoading: true, isLoaded: false, errors: [error] },
          },
        },
        cards: { list: [], card: { title: 'cardTitle', components: cardComponents } },
      }),
      dispatchMock: vi.fn(),
    });

    expect(screen.getByTestId('form-layout')).toHaveTextContent('regulation:cardTitle');
    expect(formLayoutProps).toEqual({
      title: 'regulation:cardTitle',
      isLoading: true,
      components: cardComponents,
      error,
    });
  });

  it('should pass empty title and components when card is not loaded', () => {
    render(<CardPage />, {
      preloadedState: getCommonReduxMockState({ cards: { list: [], card: null } }),
      dispatchMock: vi.fn(),
    });

    expect(formLayoutProps).toEqual(expect.objectContaining({
      title: '',
      isLoading: false,
      components: [],
      error: undefined,
    }));
  });

  it('should pass empty title when card has no title', () => {
    render(<CardPage />, {
      preloadedState: getCommonReduxMockState({ cards: { list: [], card: { components: cardComponents } } }),
      dispatchMock: vi.fn(),
    });

    expect(formLayoutProps?.title).toBe('');
    expect(formLayoutProps?.components).toBe(cardComponents);
  });
});
