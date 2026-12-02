import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import { getCommonReduxMockState } from 'utils/testUtils';
import { getCardListRequest } from 'store/cards';
import { portalRender as render, screen, fireEvent } from '#shared/utils/testUtils';
import CardList from '..';

const navigateMock = vi.fn();

vi.mock('react-router', async (importOriginal) => {
  const router: typeof import('react-router') = await importOriginal();
  return {
    ...router,
    useNavigate: () => navigateMock,
  };
});

const getState = (list: Array<{ id: string, name: string }>, isLoading = false) => getCommonReduxMockState({
  asyncAction: {
    asyncActionMap: {
      'cards/getCardList': { isLoading, isLoaded: !isLoading },
    },
  },
  cards: { list, card: null },
});

describe('CardListPage', () => {
  beforeEach(() => {
    navigateMock.mockClear();
  });

  it('should request card list on mount and render title', () => {
    const dispatchMock = vi.fn();
    render(<CardList />, { preloadedState: getState([]), dispatchMock });

    expect(dispatchMock).toHaveBeenCalledWith(getCardListRequest());
    expect(screen.getByText('cardList.title')).toBeInTheDocument();
  });

  it('should render empty placeholder when list is empty and not loading', () => {
    render(<CardList />, { preloadedState: getState([]), dispatchMock: vi.fn() });

    expect(screen.getByText('cardList.list.emptyPlaceholder.message')).toBeInTheDocument();
    expect(screen.getByText('cardList.list.emptyPlaceholder.description')).toBeInTheDocument();
  });

  it('should not render empty placeholder while loading', () => {
    render(<CardList />, { preloadedState: getState([], true), dispatchMock: vi.fn() });

    expect(screen.queryByText('cardList.list.emptyPlaceholder.message')).not.toBeInTheDocument();
  });

  it('should render localized card list and hide empty placeholder', () => {
    render(<CardList />, {
      preloadedState: getState([{ id: '1', name: 'first' }, { id: '2', name: 'second' }]),
      dispatchMock: vi.fn(),
    });

    expect(screen.getByText('regulation:first')).toBeInTheDocument();
    expect(screen.getByText('regulation:second')).toBeInTheDocument();
    expect(screen.queryByText('cardList.list.emptyPlaceholder.message')).not.toBeInTheDocument();
  });

  it('should navigate to card page on card select', () => {
    render(<CardList />, {
      preloadedState: getState([{ id: 'card-1', name: 'first' }]),
      dispatchMock: vi.fn(),
    });

    fireEvent.click(screen.getByText('regulation:first'));

    expect(navigateMock).toHaveBeenCalledWith('/card-list/card-1');
  });
});
