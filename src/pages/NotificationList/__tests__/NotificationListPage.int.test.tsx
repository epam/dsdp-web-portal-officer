import React from 'react';

import { getCommonReduxMockState } from 'utils/testUtils';
import { acknowledgeNotificationRequest, getNotificationListRequest } from 'store/userNotifications';
import {
  portalRender as render,
  screen,
  act,
  fireEvent,
} from '#shared/utils/testUtils';

import NotificationListPage from '../NotificationListPage';

const mockState = getCommonReduxMockState({
  userNotifications: {
    list: [
      {
        id: '',
        isAcknowledged: false,
        subject: '',
        message: '',
        createdAt: '',
      },
    ],
    paginationParams: {
      page: 0,
      rowsPerPage: 2,
    },
  },
});

describe('NotificationListPage', () => {
  describe('initial render', () => {
    it('should get initial data', () => {
      const dispatchMock = vi.fn();
      render(<NotificationListPage />, { preloadedState: mockState, dispatchMock });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
        type: getNotificationListRequest.type,
      }));
    });
  });

  describe('openNotification', () => {
    it('should acknowledge notification on open if not acknowledged before', () => {
      const dispatchMock = vi.fn();
      render(<NotificationListPage />, { preloadedState: mockState, dispatchMock });

      const openButton = screen.getByText('notificationList.notification.show');

      act(async () => {
        fireEvent.click(openButton);
      });

      expect(dispatchMock).toHaveBeenCalledWith(expect.objectContaining({
        type: acknowledgeNotificationRequest.type,
      }));
    });
  });
});
