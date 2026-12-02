// @vitest-environment jsdom
// jsdom: DOMPurify (HTML cells) does not sanitize in happy-dom.
import React from 'react';
import {
  vi, describe, it, expect, beforeEach,
} from 'vitest';
import Plotly from 'plotly.js-basic-dist-min';
import {
  render, screen, fireEvent, within, waitFor,
} from '#shared/utils/testUtils';
import { WidgetResultDone } from 'types/dashboard';
import VisualizationRenderer from '../VisualizationRenderer';
import TableVisualization from '../TableVisualization';
import CounterVisualization from '../CounterVisualization';

// Minimal Plotly: like the real one, newPlot decorates the element with `layout` and an event emitter API.
vi.mock('plotly.js-basic-dist-min', () => ({
  default: {
    newPlot: vi.fn((element: Record<string, unknown>) => {
      Object.assign(element, {
        layout: { xaxis: {}, yaxis: { range: [0, 10] } },
        on: vi.fn(),
        removeAllListeners: vi.fn(),
      });
      return Promise.resolve();
    }),
    relayout: vi.fn(() => Promise.resolve()),
    purge: vi.fn(),
    register: vi.fn(),
  },
}));

const tableData: WidgetResultDone = {
  status: 'done',
  columns: [{ name: 'name', type: 'string' }, { name: 'count', type: 'integer' }, { name: 'html', type: 'string' }],
  rows: [
    { name: 'b', count: 1200, html: '<b>bold</b><script>alert(1)</script>' },
    { name: 'a', count: null, html: '<a href="javascript:alert(1)">x</a>' },
    { name: 'c', count: 3, html: 'plain' },
  ],
};

const getRows = (): HTMLElement[] => screen.getAllByRole('row').slice(1);

describe('TableVisualization', () => {
  it('should render visible columns with formats, null values and sanitized HTML', () => {
    render(
      <TableVisualization
        data={tableData}
        visualization={{
          type: 'TABLE',
          options: {
            columns: [
              { name: 'name', title: 'Name', visible: true },
              { name: 'count', title: 'Count', visible: true },
              { name: 'html', title: 'Html', allowHTML: true },
            ],
          },
        }}
      />,
    );

    const headers = screen.getAllByRole('columnheader').map((cell: HTMLElement) => cell.textContent);
    expect(headers).toEqual(['Name', 'Count', 'Html']);
    const [first, second] = getRows();
    expect(within(first).getByText('1,200')).toBeInTheDocument();
    expect(within(second).getByText('null')).toBeInTheDocument();
    expect(first.innerHTML).toContain('<b>bold</b>');
    expect(first.innerHTML).not.toContain('script');
    expect(second.innerHTML).not.toMatch(/javascript/i);
  });

  it('should hide invisible columns and sort by a column on click', () => {
    render(
      <TableVisualization
        data={tableData}
        visualization={{ type: 'TABLE', options: { columns: [{ name: 'html', visible: false }] } }}
      />,
    );

    expect(screen.queryByText('html')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('name'));
    expect(getRows().map((row) => row.firstChild?.textContent)).toEqual(['a', 'b', 'c']);
    fireEvent.click(screen.getByText('name'));
    expect(getRows().map((row) => row.firstChild?.textContent)).toEqual(['c', 'b', 'a']);
  });

  it('should search in columns with allowSearch and paginate by itemsPerPage', () => {
    render(
      <TableVisualization
        data={tableData}
        visualization={{ type: 'TABLE', options: { itemsPerPage: 2, columns: [{ name: 'name', allowSearch: true }] } }}
      />,
    );

    expect(getRows()).toHaveLength(2);
    expect(screen.getByText('displayedRows')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'C' } });
    expect(getRows()).toHaveLength(1);
    expect(getRows()[0].firstChild?.textContent).toBe('c');
  });
});

describe('CounterVisualization', () => {
  it('should render the value, the target and the trend', () => {
    render(
      <CounterVisualization
        data={{ status: 'done', columns: [], rows: [{ value: 1234.5, target: 1000 }] }}
        visualization={{
          type: 'COUNTER',
          name: 'Total',
          options: {
            counterColName: 'value', targetColName: 'target', stringDecimal: 1, stringPrefix: '$', stringThouSep: ',',
          },
        }}
      />,
    );

    expect(screen.getByText('$1,234.5')).toBeInTheDocument();
    expect(screen.getByText('(1000)')).toBeInTheDocument();
    expect(screen.getByText('Total')).toBeInTheDocument();
  });
});

describe('VisualizationRenderer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    ['SANKEY', {}],
    ['CHART', { globalSeriesType: 'heatmap' }],
    ['CHART', { globalSeriesType: 'custom' }],
  ])('should render the placeholder for %s %j', (type, options) => {
    render(
      <VisualizationRenderer
        visualization={{ type, options }}
        data={tableData}
        language="en"
        onError={vi.fn()}
        unsupportedPlaceholder={<div>unsupported</div>}
      />,
    );
    expect(screen.getByText('unsupported')).toBeInTheDocument();
    expect(Plotly.newPlot).not.toHaveBeenCalled();
  });

  it('should plot a horizontal bar chart with Plotly', async () => {
    render(
      <VisualizationRenderer
        visualization={{
          type: 'CHART',
          options: {
            globalSeriesType: 'column',
            swappedAxes: true,
            columnMapping: { name: 'x', count: 'y' },
            xAxis: { type: 'category' },
            showDataLabels: true,
          },
        }}
        data={tableData}
        language="en"
        onError={vi.fn()}
        unsupportedPlaceholder={<div>unsupported</div>}
      />,
    );

    await waitFor(() => expect(Plotly.newPlot).toHaveBeenCalledTimes(1));
    const [, data, layout, config] = vi.mocked(Plotly.newPlot).mock.calls[0];
    expect(data[0]).toEqual(expect.objectContaining({
      type: 'bar', textposition: 'inside', text: ['0', '1,200', '3'],
    }));
    expect(layout.xaxis).toEqual(expect.objectContaining({ type: 'category' }));
    expect(config).toEqual(expect.objectContaining({ displayModeBar: false, locale: 'en' }));
    // axes are swapped after the first plot (Redash updateAxes): categories go to the Y axis
    await waitFor(() => expect(data[0].orientation).toBe('h'));
    expect(data[0].y).toEqual(['a', 'b', 'c']);
    expect(data[0].x).toEqual([0, 1200, 3]);
  });

  it('should plot a pie chart', async () => {
    render(
      <VisualizationRenderer
        visualization={{
          type: 'CHART',
          options: { globalSeriesType: 'pie', columnMapping: { name: 'x', count: 'y' } },
        }}
        data={tableData}
        language="en"
        onError={vi.fn()}
        unsupportedPlaceholder={<div>unsupported</div>}
      />,
    );

    await waitFor(() => expect(Plotly.newPlot).toHaveBeenCalledTimes(1));
    const [, data] = vi.mocked(Plotly.newPlot).mock.calls[0];
    expect(data[0]).toEqual(expect.objectContaining({ type: 'pie', labels: ['b', 'a', 'c'], textinfo: 'percent' }));
  });
});
