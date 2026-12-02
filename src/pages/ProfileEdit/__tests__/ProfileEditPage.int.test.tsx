import React from 'react';
import {
  vi, describe, it, expect,
} from 'vitest';
import { getSettingsRequest, validateChannelRequest } from 'store/settings';
import { getCommonReduxMockState } from 'utils/testUtils';
import { ChannelType } from 'types/settings';
import {
  portalRender as render,
  act,
  fireEvent,
  screen,
} from '#shared/utils/testUtils';

import ProfileEditPage from '../ProfileEditPage';

const mockState = getCommonReduxMockState({
  settings: {},
});

vi.mock('react-router', async (importOriginal) => {
  const router: typeof import('react-router') = await importOriginal();
  return {
    ...router,
    useLocation: () => ({ state: {} }),
    useNavigate: () => vi.fn(),
  };
});

describe('ProfileEditPage', () => {
  describe('initial render', () => {
    it('should get initial data', () => {
      const dispatchMock = vi.fn();

      render(<ProfileEditPage />, { preloadedState: mockState, dispatchMock });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({ type: getSettingsRequest.type }));
    });
  });

  describe('submit', () => {
    it('should validate email on BE when data is correct', async () => {
      const dispatchMock = vi.fn();

      render(<ProfileEditPage />, { preloadedState: mockState, dispatchMock });

      const submitButton = screen.getByRole('button', { name: 'profile.edit.submitButton' });
      const input = screen.getByRole('textbox');

      await act(async () => {
        fireEvent.change(input, { target: { value: 'test@mail.com' } });
        fireEvent.click(submitButton);
      });

      expect(dispatchMock).toHaveBeenCalledWith({
        type: validateChannelRequest.type,
        payload: {
          channel: ChannelType.EMAIL,
          address: 'test@mail.com',
        },
      });
    });
  });
});
