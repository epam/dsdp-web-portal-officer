import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';

import { render, screen, fireEvent } from '#shared/utils/testUtils';

import ChannelItem from '..';

const media = vi.hoisted(() => ({ isSmall: false }));

vi.mock('@material-ui/core', async (importOriginal) => {
  const mui: typeof import('@material-ui/core') = await importOriginal();
  return {
    ...mui,
    // invoke the query callback with a stub theme so breakpoint selectors are exercised
    useMediaQuery: vi.fn((query: unknown) => {
      if (typeof query === 'function') {
        query({ breakpoints: new Proxy({}, { get: () => () => '' }) });
      }
      return media.isSmall;
    }),
  };
});

function TestIcon() {
  return <svg data-xpath="channel-icon" />;
}

const CHANNEL = 'test@mail.com';

function getProps(overrides: Partial<React.ComponentProps<typeof ChannelItem>> = {}) {
  return {
    label: 'label',
    placeholder: <span data-xpath="placeholder">placeholder</span>,
    icon: TestIcon,
    isActive: false,
    text: {
      hint: 'hint',
      hintActive: 'hintActive',
    },
    ...overrides,
  };
}

describe('ChannelItem', () => {
  beforeEach(() => {
    media.isSmall = false;
  });

  it('should render label and placeholder when there is no channel', () => {
    render(<ChannelItem {...getProps()} />);

    expect(screen.getByText('label')).toBeInTheDocument();
    expect(screen.getByTestId('placeholder')).toBeInTheDocument();
    expect(screen.queryByTestId('channel-icon')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('should render placeholder on small screens', () => {
    media.isSmall = true;
    render(<ChannelItem {...getProps()} />);

    expect(screen.getByTestId('placeholder')).toBeInTheDocument();
  });

  it('should render inactive channel with allow messages button', () => {
    const onActivate = vi.fn();
    const onDeactivate = vi.fn();
    render(<ChannelItem {...getProps({ channel: CHANNEL, onActivate, onDeactivate })} />);

    expect(screen.queryByTestId('placeholder')).not.toBeInTheDocument();
    expect(screen.getByTestId('channel-icon')).toBeInTheDocument();
    expect(screen.getByText(CHANNEL)).toBeInTheDocument();
    expect(screen.getByText('hint')).toBeInTheDocument();
    expect(screen.queryByText('hintActive')).not.toBeInTheDocument();
    expect(screen.queryByText('settings.edit')).not.toBeInTheDocument();

    const button = screen.getByTestId(`${CHANNEL}.settings.allowMessages`);
    expect(button).toHaveTextContent('settings.allowMessages');

    fireEvent.click(button);

    expect(onActivate).toHaveBeenCalledTimes(1);
    expect(onDeactivate).not.toHaveBeenCalled();
  });

  it('should render active channel with turn off button', () => {
    const onActivate = vi.fn();
    const onDeactivate = vi.fn();
    render(<ChannelItem {...getProps({
      channel: CHANNEL, isActive: true, onActivate, onDeactivate,
    })}
    />);

    expect(screen.getByText('hintActive')).toBeInTheDocument();
    expect(screen.queryByText('hint')).not.toBeInTheDocument();

    const button = screen.getByTestId(`${CHANNEL}.settings.turnOffMessage`);
    expect(button).toHaveTextContent('settings.turnOffMessage');

    fireEvent.click(button);

    expect(onDeactivate).toHaveBeenCalledTimes(1);
    expect(onActivate).not.toHaveBeenCalled();
  });

  it('should render edit button and call onEdit on click', () => {
    const onEdit = vi.fn();
    render(<ChannelItem {...getProps({ channel: CHANNEL, onEdit })} />);

    fireEvent.click(screen.getByText('settings.edit'));

    expect(onEdit).toHaveBeenCalledTimes(1);
  });
});
