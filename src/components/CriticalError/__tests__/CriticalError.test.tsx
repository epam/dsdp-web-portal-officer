import React from 'react';
import {
  vi, describe, it, expect, afterEach,
} from 'vitest';
import { ErrorInfo } from '#shared/types/common';
import { render, screen, fireEvent } from '#shared/utils/testUtils';

import CriticalError from '../CriticalError';

describe('CriticalError', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render error title, message, help block and reload button', () => {
    render(<CriticalError error={{} as ErrorInfo} />);

    expect(screen.getByText('errorLayout.smthWentWrong')).toBeInTheDocument();
    expect(screen.getByText('errorLayout.reloadPageAndContactAdministrator')).toBeInTheDocument();
    expect(screen.getByText('errorLayout.systemErrorDescription')).toBeInTheDocument();
    expect(screen.getByText('errorLayout.needHelp')).toBeInTheDocument();
    expect(screen.getByText('errorLayout.copySystemErrorDescription')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'errorLayout.reloadPage' })).toBeInTheDocument();
  });

  it('should show only page url when traceId is absent', () => {
    render(<CriticalError error={{} as ErrorInfo} />);

    expect(screen.getByText('errorLayout.pageUrl')).toBeInTheDocument();
    expect(screen.getByText(window.location.href)).toBeInTheDocument();
    expect(screen.queryByText('errorLayout.traceId')).not.toBeInTheDocument();
  });

  it('should show traceId before page url when traceId is present', () => {
    render(<CriticalError error={{ traceId: 'trace-123' } as ErrorInfo} />);

    const traceLabel = screen.getByText('errorLayout.traceId');
    const urlLabel = screen.getByText('errorLayout.pageUrl');
    expect(screen.getByText('trace-123')).toBeInTheDocument();
    // eslint-disable-next-line no-bitwise
    expect(traceLabel.compareDocumentPosition(urlLabel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('should reload page on reload button click', () => {
    const reload = vi.fn();
    const originalLocation = window.location;
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, href: originalLocation.href, reload },
    });

    try {
      render(<CriticalError error={{} as ErrorInfo} />);
      fireEvent.click(screen.getByRole('button', { name: 'errorLayout.reloadPage' }));
      expect(reload).toHaveBeenCalledTimes(1);
    } finally {
      Object.defineProperty(window, 'location', { configurable: true, value: originalLocation });
    }
  });
});
