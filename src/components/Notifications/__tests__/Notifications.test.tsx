import React from 'react';
import {
  vi, describe, it, expect, beforeEach, afterEach,
} from 'vitest';
import { useMediaQuery } from '@material-ui/core';
import { dismissNotification, STATUSES } from 'reapop';
import { getCommonReduxMockState } from 'utils/testUtils';
import {
  portalRender as render, screen, fireEvent, act, within,
} from '#shared/utils/testUtils';
import Notifications from '..';

vi.mock('@material-ui/core', async (importOriginal) => {
  const core: typeof import('@material-ui/core') = await importOriginal();
  return {
    ...core,
    useMediaQuery: vi.fn(() => false),
  };
});

// reapop ships CJS only; with `server.deps.inline` its default import resolves to the whole
// module namespace in tests, so unwrap the real NotificationsSystem component.
vi.mock('reapop', async (importOriginal) => {
  const reapop: typeof import('reapop') = await importOriginal();
  const defaultExport = reapop.default as unknown as { default?: typeof reapop.default };
  return {
    ...reapop,
    default: defaultExport.default ?? reapop.default,
  };
});

const useMediaQueryMock = vi.mocked(useMediaQuery);

const infoNotification = {
  id: 'info-id',
  title: 'Info title',
  message: 'Info message',
  status: STATUSES.info,
};

const errorNotification = {
  id: 'error-id',
  title: 'Error title',
  message: 'Error message',
  status: STATUSES.error,
  traceId: 'trace-123',
};

const getState = (notifications: Array<Record<string, unknown>>) => getCommonReduxMockState({ notifications });

const getHelpButton = () => screen.getByRole('button', { name: 'notification.helpButton' });

describe('Notifications', () => {
  beforeEach(() => {
    useMediaQueryMock.mockReturnValue(false);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render notifications from store', () => {
    render(<Notifications />, { preloadedState: getState([infoNotification]), dispatchMock: vi.fn() });

    expect(screen.getByText('Info title')).toBeInTheDocument();
    expect(screen.getByText('Info message')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'notification.helpButton' })).not.toBeInTheDocument();
  });

  it('should dismiss error notifications on mount (location change) but keep others', () => {
    const dispatchMock = vi.fn();
    render(<Notifications />, {
      preloadedState: getState([infoNotification, errorNotification]),
      dispatchMock,
    });

    expect(dispatchMock).toHaveBeenCalledWith(dismissNotification(errorNotification.id));
    expect(dispatchMock).not.toHaveBeenCalledWith(dismissNotification(infoNotification.id));
  });

  it('should dismiss notification on close click', () => {
    const dispatchMock = vi.fn();
    render(<Notifications />, { preloadedState: getState([infoNotification]), dispatchMock });

    const notification = screen.getByText('Info title').parentElement?.parentElement as HTMLElement;
    fireEvent.click(within(notification).getByRole('button'));

    expect(dispatchMock).toHaveBeenCalledWith(dismissNotification(infoNotification.id));
  });

  it('should dismiss notification automatically after timeout', () => {
    vi.useFakeTimers();
    const dispatchMock = vi.fn();
    render(<Notifications />, { preloadedState: getState([infoNotification]), dispatchMock });
    expect(dispatchMock).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(8000);
    });

    expect(dispatchMock).toHaveBeenCalledWith(dismissNotification(infoNotification.id));
  });

  it('should open help modal with trace id and dismiss notification on help button click', () => {
    const dispatchMock = vi.fn();
    render(<Notifications />, { preloadedState: getState([errorNotification]), dispatchMock });
    dispatchMock.mockClear();

    expect(screen.queryByText('notification.errorModal.title')).not.toBeInTheDocument();

    fireEvent.click(getHelpButton());

    expect(dispatchMock).toHaveBeenCalledWith(dismissNotification(errorNotification.id));
    expect(screen.getByText('notification.errorModal.title')).toBeInTheDocument();
    expect(screen.getByText('notification.errorModal.writeMail')).toBeInTheDocument();
    expect(screen.getByText('notification.errorModal.copyTraceId')).toBeInTheDocument();
    expect(screen.getByText('Trace ID: trace-123')).toBeInTheDocument();
    expect(screen.getByText('notification.errorModal.description')).toBeInTheDocument();
    expect(screen.getByText('notification.errorModal.thanks')).toBeInTheDocument();
    expect(screen.queryByText('notification.errorModal.emptyTraceId')).not.toBeInTheDocument();
  });

  it('should show empty trace id message when notification has no trace id', () => {
    render(<Notifications />, {
      preloadedState: getState([{ ...errorNotification, traceId: undefined }]),
      dispatchMock: vi.fn(),
    });

    fireEvent.click(getHelpButton());

    expect(screen.getByText('notification.errorModal.emptyTraceId')).toBeInTheDocument();
  });

  it('should close help modal on close button click', async () => {
    render(<Notifications />, { preloadedState: getState([errorNotification]), dispatchMock: vi.fn() });

    fireEvent.click(getHelpButton());
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'notification.errorModal.closeButton' }));

    await vi.waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('should open help modal in full screen on small screens', () => {
    useMediaQueryMock.mockReturnValue(true);
    render(<Notifications />, { preloadedState: getState([errorNotification]), dispatchMock: vi.fn() });

    fireEvent.click(getHelpButton());

    expect(screen.getByRole('dialog').className).toMatch(/MuiDialog-paperFullScreen/);
  });
});
