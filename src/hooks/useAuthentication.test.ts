/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  vi, describe, it, expect,
} from 'vitest';

import { useDispatch, useSelector } from 'react-redux';
import { renderHook } from '@testing-library/react-hooks';
import {
  getInfoRequest,
  selectCurrentUserInitialized,
  selectCurrentUserInfo,
} from 'store/currentUser';
import useAuthentication from './useAuthentication';

vi.mock('react-redux', () => {
  const redux = vi.importActual('react-redux');
  return {
    ...redux,
    useSelector: vi.fn(),
    useDispatch: vi.fn(),
  };
});
vi.mock('store/currentUser/selectors', () => {
  return {
    selectCurrentUserInitialized: vi.fn(),
    selectCurrentUserAuthenticated: vi.fn(),
    selectCurrentUserBeenAuthenticated: vi.fn(),
    selectCurrentUserInfo: vi.fn(),
    selectCurrentUserError: vi.fn(),
  };
});

vi.mock('react-router', () => {
  return {
    useLocation: vi.fn(),
  };
});

const useDispatchMock = vi.mocked(useDispatch);
const useSelectorMock = vi.mocked(useSelector);
const selectCurrentUserInitializedMock = vi.mocked(selectCurrentUserInitialized);
const selectCurrentUserInfoMock = vi.mocked(selectCurrentUserInfo);

describe('useAuthentication', () => {
  beforeEach(() => {
    useSelectorMock.mockImplementation((fn) => fn({}));
  });

  it('should call dispatch with loginRequest action when login method called', () => {
    const mockDispatch = vi.fn();
    useDispatchMock.mockReturnValue(mockDispatch);

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    delete window.location;
    (window.location as unknown as { assign: () => void }) = { assign: vi.fn() };
    const { result } = renderHook(() => useAuthentication());
    result.current.login();
    expect(window.location.assign).toHaveBeenCalled();
  });

  it('should call dispatch with getInfoRequest action when auth is not initialized', () => {
    const mockDispatch = vi.fn();
    useDispatchMock.mockReturnValue(mockDispatch);
    selectCurrentUserInitializedMock.mockReturnValueOnce(false);
    renderHook(() => useAuthentication());
    expect(mockDispatch).toHaveBeenCalledWith(getInfoRequest());
  });

  it('should not call dispatch with getInfoRequest action when auth is not initialized', () => {
    const mockDispatch = vi.fn();
    useDispatchMock.mockReturnValue(mockDispatch);
    selectCurrentUserInitializedMock.mockReturnValueOnce(true);
    renderHook(() => useAuthentication());
    expect(mockDispatch).not.toHaveBeenCalled();
  });

  it('should return true, access only for officer', () => {
    const mockDispatch = vi.fn();
    useDispatchMock.mockReturnValue(mockDispatch);
    selectCurrentUserInfoMock.mockReturnValueOnce({ roles: ['officer'] } as any);
    const { result } = renderHook(() => useAuthentication());
    expect(result.current.hasRealmRole('officer')).toEqual(true);
  });

  it('should return false, access only for admin', () => {
    const mockDispatch = vi.fn();
    useDispatchMock.mockReturnValue(mockDispatch);
    selectCurrentUserInfoMock.mockReturnValueOnce({ roles: ['admin'] } as any);
    const { result } = renderHook(() => useAuthentication());
    expect(result.current.hasRealmRole('officer')).toEqual(false);
  });

  it('should return false, roles do not exist', () => {
    const mockDispatch = vi.fn();
    useDispatchMock.mockReturnValue(mockDispatch);
    selectCurrentUserInfoMock.mockReturnValueOnce({} as any);
    const { result } = renderHook(() => useAuthentication());
    expect(result.current.hasRealmRole('officer')).toEqual(false);
  });
});
