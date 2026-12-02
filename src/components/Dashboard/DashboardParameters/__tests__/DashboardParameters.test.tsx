import React from 'react';
import {
  vi, describe, it, expect,
} from 'vitest';
import {
  render, fireEvent, within, screen,
} from '#shared/utils/testUtils';
import { DashboardParameter, ParameterValues } from 'types/dashboard';
import DashboardParameters from '../DashboardParameters';

const applyButton = (container: HTMLElement) => container
  .querySelector('[data-xpath="dashboardApplyButton"]') as HTMLElement;
const input = (container: HTMLElement, name: string) => container
  .querySelector(`[data-xpath="dashboardParameter-${name}"]`) as HTMLInputElement;

const renderPanel = (parameters: DashboardParameter[], values: ParameterValues, extra = {}) => {
  const onApply = vi.fn();
  const onLoadOptions = vi.fn();
  const view = render(
    <DashboardParameters
      parameters={parameters}
      values={values}
      options={{}}
      onApply={onApply}
      onLoadOptions={onLoadOptions}
      {...extra}
    />,
  );
  return { ...view, onApply, onLoadOptions };
};

const openSelect = (element: HTMLElement) => {
  fireEvent.mouseDown(within(element.parentElement as HTMLElement).getByRole('button'));
  return screen.getByRole('listbox');
};

describe('DashboardParameters', () => {
  it('renders nothing without parameters', () => {
    const { container } = renderPanel([], {});

    expect(container.firstChild).toBeNull();
  });

  it('applies changed text and number values', () => {
    const { container, onApply } = renderPanel(
      [
        { name: 'search', type: 'text', value: '*' },
        { name: 'limit', type: 'number', title: 'Limit' },
      ],
      { search: '*', limit: 10 },
    );

    expect(applyButton(container)).toBeDisabled();
    fireEvent.change(input(container, 'search'), { target: { value: 'abc' } });
    fireEvent.change(input(container, 'limit'), { target: { value: '25' } });
    fireEvent.click(applyButton(container));

    expect(onApply).toHaveBeenCalledWith({ search: 'abc', limit: 25 });
  });

  it('goes back to "all" for an emptied text parameter and applies on Enter', () => {
    const { container, onApply } = renderPanel(
      [{ name: 'search', type: 'text', value: '*' }, { name: 'limit', type: 'number' }],
      { search: 'abc', limit: 5 },
    );

    fireEvent.change(input(container, 'search'), { target: { value: '' } });
    fireEvent.change(input(container, 'limit'), { target: { value: '' } });
    fireEvent.keyDown(input(container, 'search'), { key: 'Enter' });

    expect(onApply).toHaveBeenCalledWith({ search: '*', limit: null });
  });

  it('selects enum and query values and requests query options once', () => {
    const { container, onApply, onLoadOptions } = renderPanel(
      [
        { name: 'status', type: 'enum', enumOptions: 'open\nclosed' },
        {
          name: 'region', type: 'query', multi: true,
        },
      ],
      { status: 'open', region: [] },
      { options: { region: [{ name: 'North', value: 'N' }, { name: 'South', value: 'S' }] } },
    );

    expect(onLoadOptions).not.toHaveBeenCalled();
    fireEvent.click(within(openSelect(input(container, 'status'))).getByText('closed'));
    fireEvent.click(within(openSelect(input(container, 'region'))).getByText('South'));
    fireEvent.click(applyButton(container));

    expect(onApply).toHaveBeenCalledWith({ status: 'closed', region: ['S'] });
  });

  it('loads options of query parameters that have none yet', () => {
    const { onLoadOptions } = renderPanel([{ name: 'region', type: 'query' }], { region: null });

    expect(onLoadOptions).toHaveBeenCalledWith('region');
  });

  it('edits custom dates, date-times and ranges', () => {
    const { container, onApply } = renderPanel(
      [
        { name: 'day', type: 'date' },
        { name: 'at', type: 'datetime-with-seconds' },
        { name: 'period', type: 'date-range' },
      ],
      { day: '2026-01-01', at: '2026-01-01 10:00:15', period: { start: '2026-01-01', end: '2026-01-31' } },
    );
    const dateInputs = container.querySelectorAll('input[type="date"], input[type="datetime-local"]');

    expect(dateInputs).toHaveLength(4);
    expect((dateInputs[1] as HTMLInputElement).value).toBe('2026-01-01T10:00:15');
    fireEvent.change(dateInputs[0], { target: { value: '2026-02-02' } });
    fireEvent.change(dateInputs[1], { target: { value: '2026-02-02T11:12:13' } });
    fireEvent.change(dateInputs[2], { target: { value: '2026-02-01' } });
    fireEvent.change(dateInputs[3], { target: { value: '2026-02-28' } });
    fireEvent.click(applyButton(container));

    expect(onApply).toHaveBeenCalledWith({
      day: '2026-02-02',
      at: '2026-02-02 11:12:13',
      period: { start: '2026-02-01', end: '2026-02-28' },
    });
  });

  it('switches between dynamic and custom date values', () => {
    const { container, onApply } = renderPanel(
      [{ name: 'period', type: 'date-range' }, { name: 'day', type: 'date' }],
      { period: 'd_last_7_days', day: 'd_now' },
    );

    expect(container.querySelectorAll('input[type="date"]')).toHaveLength(0);
    const [periodSelect, daySelect] = Array.from(container.querySelectorAll('[role="button"]'));
    fireEvent.mouseDown(periodSelect);
    fireEvent.click(within(screen.getByRole('listbox')).getByText('parameters.customValue'));
    fireEvent.mouseDown(daySelect);
    fireEvent.click(within(screen.getByRole('listbox')).getByText('parameters.customValue'));
    fireEvent.click(applyButton(container));

    expect(onApply).toHaveBeenCalledWith({ period: { start: '', end: '' }, day: '' });
  });
});
