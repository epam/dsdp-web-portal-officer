import { Notification } from 'types/notification';
import NotificationListSliceReducer,
{
  acknowledgeNotificationSuccess,
  getNotificationListSuccess,
  UserNotificationsState,
} from '../slice';

describe('UserNotifications slice', () => {
  const mockPaginationParams = {
    page: 0,
    rowsPerPage: 10,
  };
  const initialState: UserNotificationsState = {
    paginationParams: mockPaginationParams,
    list: [],
  };
  const testNotificationsList: Array<Notification> = [
    {
      id: '1',
      subject: 'subject',
      message: 'message',
      createdAt: '10.10.2022',
      isAcknowledged: false,
    },
    {
      id: '2',
      subject: 'subject',
      message: 'message',
      createdAt: '10.10.2022',
      isAcknowledged: true,
    },
  ];

  it('getNotificationListSuccess action should set list to given value', () => {
    expect(
      NotificationListSliceReducer(initialState, getNotificationListSuccess({
        list: [...testNotificationsList],
        paginationParams: mockPaginationParams,
      })),
    )
      .toMatchObject({ ...initialState, list: [...testNotificationsList] });
  });

  it('acknowledgeNotificationSuccess action should set notification as acknowled', () => {
    const notificationIdToAcknowledge = '1';
    expect(
      NotificationListSliceReducer({ ...initialState, list: testNotificationsList }, acknowledgeNotificationSuccess({
        notificationId: notificationIdToAcknowledge,
      })),
    )
      .toMatchObject({
        ...initialState,
        list: testNotificationsList
          .map((item) => (item.id === notificationIdToAcknowledge ? { ...item, isAcknowledged: true } : item)),
      });
  });
});
