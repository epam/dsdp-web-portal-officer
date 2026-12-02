/* eslint-disable @typescript-eslint/no-explicit-any */
// Port of viz-lib/src/visualizations/table/{utils.tsx,getOptions.ts} and shared/columnUtils.ts
// (Redash v26.3.0, BSD-2-Clause, see NOTICE). Rendering (antd) is not ported: only options and row logic.
import map from 'lodash/map';
import filter from 'lodash/filter';
import includes from 'lodash/includes';
import fromPairs from 'lodash/fromPairs';
import extend from 'lodash/extend';
import omit from 'lodash/omit';
import each from 'lodash/each';
import sortBy from 'lodash/sortBy';
import findIndex from 'lodash/findIndex';
import isNil from 'lodash/isNil';
import some from 'lodash/some';
import toString from 'lodash/toString';
import { visualizationsSettings } from '../settings';

export type OrderDirection = 'ascend' | 'descend';

export interface OrderByItem {
  name: string;
  direction: OrderDirection;
}

export interface TableColumn {
  name: string;
  type?: string | null;
  displayAs: string;
  visible: boolean;
  order: number;
  title: string;
  alignContent: 'left' | 'right' | 'center';
  description?: string;
  allowSearch?: boolean;
  allowHTML?: boolean;
  highlightLinks?: boolean;
  numberFormat?: string;
  dateTimeFormat?: string;
  nullValue?: string;
  booleanValues?: string[];
  [key: string]: any;
}

export interface TableRow {
  key: string;
  record: Record<string, any>;
}

const filterTypes = ['filter', 'multi-filter', 'multiFilter'];

export function getColumnNameWithoutType(column: string) {
  let typeSplit;
  if (column.indexOf('::') !== -1) {
    typeSplit = '::';
  } else if (column.indexOf('__') !== -1) {
    typeSplit = '__';
  } else {
    return column;
  }

  const parts = column.split(typeSplit);
  if (parts[0] === '' && parts.length === 2) {
    return parts[1];
  }

  if (!includes(filterTypes, parts[1])) {
    return column;
  }

  return parts[0];
}

export function getColumnContentAlignment(type: any) {
  return ['integer', 'float', 'boolean', 'date', 'datetime'].indexOf(type) >= 0 ? 'right' : 'left';
}

export function getDefaultColumnsOptions(columns: any[], extraFields = {}): TableColumn[] {
  const displayAs: Record<string, string> = {
    integer: 'number',
    float: 'number',
    boolean: 'boolean',
    date: 'datetime',
    datetime: 'datetime',
  };

  const defaultFields = {
    // `string` cell options
    allowHTML: false,
    highlightLinks: false,
  };

  return map(columns, (col, index) => ({
    name: col.name,
    type: col.type,
    displayAs: displayAs[col.type] || 'string',
    visible: true,
    order: 100000 + index,
    title: getColumnNameWithoutType(col.name),
    alignContent: getColumnContentAlignment(col.type),
    description: '',
    ...defaultFields,
    ...extraFields,
  }));
}

export function getDefaultFormatOptions(column: any) {
  const dateTimeFormat: Record<string, string> = {
    date: visualizationsSettings.dateFormat || 'DD/MM/YYYY',
    datetime: visualizationsSettings.dateTimeFormat || 'DD/MM/YYYY HH:mm',
  };
  const numberFormat: Record<string, string> = {
    integer: visualizationsSettings.integerFormat || '0,0',
    float: visualizationsSettings.floatFormat || '0,0.00',
  };
  return {
    dateTimeFormat: dateTimeFormat[column.type],
    numberFormat: numberFormat[column.type],
    nullValue: visualizationsSettings.nullValue,
    booleanValues: visualizationsSettings.booleanValues || ['false', 'true'],
  };
}

export function wereColumnsReordered(queryColumns: any[], visualizationColumns: any[]) {
  let queryNames = map(queryColumns, (col) => col.name);
  let visualizationNames = map(visualizationColumns, (col) => col.name);

  // Some columns may be removed - so skip them (but keep original order)
  visualizationNames = filter(visualizationNames, (col) => includes(queryNames, col));
  // Pick query columns that were previously saved with viz (but keep order too)
  queryNames = filter(queryNames, (col) => includes(visualizationNames, col));

  // Both array now have the same size as they both contains only common columns
  // (in fact, it was an intersection, that kept order of items on both arrays).
  // Now check for equality item-by-item; if common columns are in the same order -
  // they were not reordered in editor
  return queryNames.some((name, i) => visualizationNames[i] !== name);
}

export function getColumnsOptions(columns: any[], visualizationColumns: any[], extraFields = {}): TableColumn[] {
  const options = getDefaultColumnsOptions(columns, extraFields);

  let byName: Record<string, any>;
  if (wereColumnsReordered(columns, visualizationColumns)) {
    byName = fromPairs(map(visualizationColumns, (col, index) => [col.name, extend({}, col, { order: index })]));
  } else {
    byName = fromPairs(map(visualizationColumns, (col) => [col.name, omit(col, 'order')]));
  }

  each(options, (col) => extend(col, byName[col.name]));

  return sortBy(options, 'order');
}

const DEFAULT_OPTIONS = {
  itemsPerPage: 25,
  paginationSize: 'default', // not editable through Editor
};

/** Port of `table/getOptions.ts`: merges saved column options with the columns of the query result. */
export function getTableOptions(options: any, { columns }: { columns: any[] }) {
  const result = { ...DEFAULT_OPTIONS, ...options };
  result.columns = map(getColumnsOptions(columns, result.columns, { allowSearch: false }), (col) => ({
    ...getDefaultFormatOptions(col),
    ...col,
  }));
  return result as typeof DEFAULT_OPTIONS & { columns: TableColumn[], [key: string]: any };
}

function nextOrderByDirection(direction: OrderDirection | null | undefined): OrderDirection | null {
  switch (direction) {
    case 'ascend':
      return 'descend';
    case 'descend':
      return null;
    default:
      return 'ascend';
  }
}

export function toggleOrderBy(columnName: string, orderBy: OrderByItem[] = [], multiColumnSort = false): OrderByItem[] {
  const index = findIndex(orderBy, (i) => i.name === columnName);
  const direction = index >= 0 ? nextOrderByDirection(orderBy[index].direction) : 'ascend';

  if (multiColumnSort) {
    if (!direction) {
      return filter(orderBy, (i) => i.name !== columnName);
    }
    const item = { name: columnName, direction };
    if (index >= 0) {
      return orderBy.map((existing, i) => (i === index ? item : existing));
    }
    return [...orderBy, item];
  }
  return direction ? [{ name: columnName, direction }] : [];
}

export function getVisibleColumns(columns: TableColumn[]) {
  return sortBy(filter(columns, 'visible'), 'order');
}

export function initRows(rows: Record<string, any>[]): TableRow[] {
  return map(rows, (record, index) => ({ key: `record${index}`, record }));
}

export function filterRows(
  rows: TableRow[],
  searchTerm: string,
  searchColumns: TableColumn[],
  getText: (column: TableColumn, record: Record<string, any>) => string,
) {
  if (searchTerm !== '' && searchColumns.length > 0) {
    const term = searchTerm.toUpperCase();
    return filter(rows, (row) => some(
      searchColumns,
      (column) => toString(getText(column, row.record)).toUpperCase().indexOf(term) >= 0,
    ));
  }
  return rows;
}

export function sortRows(rows: TableRow[], orderBy: OrderByItem[]) {
  if (orderBy.length === 0 || rows.length === 0) {
    return rows;
  }

  const directions = { ascend: 1, descend: -1 };

  // Create a copy of array before sorting, because .sort() will modify original array
  return [...rows].sort((a, b) => {
    for (let i = 0; i < orderBy.length; i += 1) {
      const va = a.record[orderBy[i].name];
      const vb = b.record[orderBy[i].name];
      if (isNil(va) || va < vb) {
        // if a < b - we should return -1, but take in account direction
        return -1 * directions[orderBy[i].direction];
      }
      if (va > vb || isNil(vb)) {
        // if a > b - we should return 1, but take in account direction
        return 1 * directions[orderBy[i].direction];
      }
    }
    return 0;
  });
}
