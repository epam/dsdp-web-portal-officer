import React from 'react';
import {
  vi, describe, it, expect, afterEach,
} from 'vitest';
import { getCommonReduxMockState } from 'utils/testUtils';
import { X_PATH } from 'constants/xPath';
import { portalRender as render, screen, fireEvent } from '#shared/utils/testUtils';
import ReportListPage from '../ReportListPage';

const mockState = getCommonReduxMockState({});

describe('ReportListPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render title, description and link button', () => {
    render(<ReportListPage />, { preloadedState: mockState });

    expect(screen.getByText('title')).toBeInTheDocument();
    expect(screen.getByText('description')).toBeInTheDocument();
    expect(screen.getByText('linkText')).toBeInTheDocument();
    expect(screen.getByTestId(X_PATH.reportsLinkButton)).toBeInTheDocument();
  });

  it('should open redash url for current language in a new tab on link click', () => {
    const originalEnv = global.ENVIRONMENT_VARIABLES;
    global.ENVIRONMENT_VARIABLES = { ...originalEnv, redashUrl: 'https://redash.test' };
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const createElementSpy = vi.spyOn(document, 'createElement');

    render(<ReportListPage />, { preloadedState: mockState });
    fireEvent.click(screen.getByText('linkText'));

    const anchor = createElementSpy.mock.results
      .map((result) => result.value as HTMLElement)
      .find((el) => el instanceof HTMLAnchorElement && el.target === '_blank') as HTMLAnchorElement;

    expect(anchor).toBeDefined();
    expect(anchor.href).toBe('https://redash.test/en');
    expect(clickSpy).toHaveBeenCalledTimes(1);

    global.ENVIRONMENT_VARIABLES = originalEnv;
  });
});
