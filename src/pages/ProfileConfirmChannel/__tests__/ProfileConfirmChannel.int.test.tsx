import React from 'react';
import { Route, Routes } from 'react-router';
import { vi, describe, it } from 'vitest';

import { activateChannelRequest, verifyChannelRequest } from 'store/settings';
import { ChannelType } from 'types/settings';
import { getCommonReduxMockState } from 'utils/testUtils';
import { portalRender as render, waitFor, fireEvent } from '#shared/utils/testUtils';

import ProfileConfirmChannel from '../ProfileConfirmChannel';

const mockState = getCommonReduxMockState({
  settings: {},
});

vi.mock('api', () => {
  return {
    localesApi: {
      get$: (() => ({
        toPromise: () => Promise.resolve({ response: {} }),
      })),
    },
  };
});

describe('ProfileConfirmChannel', () => {
  describe('initial render', () => {
    it('should render Cancel Button', () => {
      const wrapper = render(<ProfileConfirmChannel />, { preloadedState: mockState });
      expect(wrapper.getByText('cancelButton')).toBeInTheDocument();
    });

    it('should call verifyChannelRequest with email address', () => {
      const dispatchMock = vi.fn();
      render(<Routes><Route element={<ProfileConfirmChannel />} path="/:channel" /></Routes>, {
        preloadedState: mockState,
        locationSettings: { pathname: `/${ChannelType.EMAIL}`, search: '?address=test@mail.com' },
        dispatchMock,
      });

      expect(dispatchMock).toHaveBeenCalledWith({
        type: verifyChannelRequest.type,
        payload: { address: 'test@mail.com', channel: ChannelType.EMAIL },
      });
    });
  });

  describe('submit', () => {
    it('should call submit when 6-th character is entered', () => {
      const dispatchMock = vi.fn();
      const wrapper = render(<Routes><Route element={<ProfileConfirmChannel />} path="/:channel" /></Routes>, {
        preloadedState: mockState,
        locationSettings: { pathname: `/${ChannelType.EMAIL}`, search: '?address=test@mail.com' },
        dispatchMock,
      });
      const input = wrapper.getByLabelText(`${ChannelType.EMAIL}.codeInput.label`);

      fireEvent.change(input, { target: { value: '123456' } });

      expect(dispatchMock).toHaveBeenCalledWith({
        type: activateChannelRequest.type,
        payload: { address: 'test@mail.com', channel: ChannelType.EMAIL, verificationCode: '123456' },
      });
    });

    it('should only call submit with a maximum of 6 characters is entered', () => {
      const dispatchMock = vi.fn();
      const wrapper = render(<Routes><Route element={<ProfileConfirmChannel />} path="/:channel" /></Routes>, {
        preloadedState: mockState,
        locationSettings: { pathname: `/${ChannelType.EMAIL}`, search: '?address=test@mail.com' },
        dispatchMock,
      });
      const input = wrapper.getByLabelText(`${ChannelType.EMAIL}.codeInput.label`);

      fireEvent.change(input, { target: { value: '1234567' } });

      expect(dispatchMock).toHaveBeenCalledWith({
        type: activateChannelRequest.type,
        payload: { address: 'test@mail.com', channel: ChannelType.EMAIL, verificationCode: '123456' },
      });
    });
  });

  describe('timer', () => {
    const timeoutSeconds = 2;

    it('should not render refresh button before timeout', () => {
      const state = {
        ...mockState,
        settings: {
          timeout: timeoutSeconds,
        },
      };
      const wrapper = render(<ProfileConfirmChannel />, { preloadedState: state });
      expect(wrapper.queryByText('sendAgain')).toBeNull();
    });

    it('should render refresh button after timeout', async () => {
      const state = {
        ...mockState,
        settings: {
          timeout: timeoutSeconds,
        },
      };
      const wrapper = render(<ProfileConfirmChannel />, { preloadedState: state });

      await waitFor(() => {
        expect(wrapper.queryByText('sendAgain')).not.toBeNull();
      }, { timeout: timeoutSeconds * 1000 + 1000 });
    });
  });
});
