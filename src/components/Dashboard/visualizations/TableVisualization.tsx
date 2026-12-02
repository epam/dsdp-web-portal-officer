import React, {
  useCallback, useMemo, useRef, useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  makeStyles,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow as MuiTableRow,
  TableSortLabel,
  TextField,
  Tooltip,
} from '@material-ui/core';
import InfoOutlined from '@material-ui/icons/InfoOutlined';
import { useVirtualizer } from '@tanstack/react-virtual';
import isNil from 'lodash/isNil';
import toString from 'lodash/toString';
import { WidgetResultDone, WidgetVisualization } from 'types/dashboard';
import sanitizeHtml from '../utils/sanitizeHtml';
import {
  filterRows,
  getTableOptions,
  getVisibleColumns,
  initRows,
  OrderByItem,
  sortRows,
  TableColumn,
  toggleOrderBy,
} from './redash-compat/table/utils';
import {
  createDateTimeFormatter,
  createNumberFormatter,
  createTextFormatter,
} from './redash-compat/lib/valueFormat';
import styles from './Visualization.styles';

const useStyles = makeStyles(styles, { name: 'TableVisualization' });

/** Pages larger than this are rendered with row virtualization. */
export const VIRTUALIZATION_THRESHOLD = 100;
const ESTIMATED_ROW_HEIGHT = 37;

type CellFormatter = (value: unknown) => string;

interface CellRenderer {
  column: TableColumn;
  format: CellFormatter;
  isHtml: boolean;
}

function createCellRenderer(column: TableColumn): CellRenderer {
  switch (column.displayAs) {
    case 'number':
      return { column, format: createNumberFormatter(column.numberFormat), isHtml: false };
    case 'datetime':
      return { column, format: createDateTimeFormatter(column.dateTimeFormat), isHtml: false };
    case 'boolean': {
      const labels = column.booleanValues || ['false', 'true'];
      return { column, format: (value) => (isNil(value) ? '' : toString(labels[value ? 1 : 0])), isHtml: false };
    }
    case 'string':
      return {
        column,
        format: createTextFormatter(Boolean(column.allowHTML && column.highlightLinks)),
        isHtml: Boolean(column.allowHTML),
      };
    default:
      // `link`, `image`, `json` columns are phase 2: shown as plain text
      return { column, format: (value) => toString(value), isHtml: false };
  }
}

export interface TableVisualizationProps {
  visualization: WidgetVisualization;
  data: WidgetResultDone;
}

export default function TableVisualization({ visualization, data }: Readonly<TableVisualizationProps>) {
  const classes = useStyles();
  const { t } = useTranslation('pages', { keyPrefix: 'dashboard.table' });
  const [orderBy, setOrderBy] = useState<OrderByItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const options = useMemo(
    () => getTableOptions(visualization.options || {}, { columns: data.columns }),
    [visualization.options, data.columns],
  );
  const renderers = useMemo(() => getVisibleColumns(options.columns).map(createCellRenderer), [options.columns]);
  const searchColumns = useMemo(() => renderers.filter(({ column }) => column.allowSearch), [renderers]);
  const itemsPerPage = Math.max(1, Number(options.itemsPerPage) || 25);

  const rows = useMemo(() => {
    const all = initRows(data.rows);
    const filtered = filterRows(
      all,
      searchTerm,
      searchColumns.map(({ column }) => column),
      (column, record) => {
        const renderer = searchColumns.find((item) => item.column.name === column.name);
        return renderer ? renderer.format(record[column.name]) : toString(record[column.name]);
      },
    );
    return sortRows(filtered, orderBy);
  }, [data.rows, searchTerm, searchColumns, orderBy]);

  const pageRows = useMemo(
    () => rows.slice(page * itemsPerPage, (page + 1) * itemsPerPage),
    [rows, page, itemsPerPage],
  );
  const virtualize = pageRows.length > VIRTUALIZATION_THRESHOLD;
  const virtualizer = useVirtualizer({
    count: virtualize ? pageRows.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ESTIMATED_ROW_HEIGHT,
    overscan: 10,
  });

  const handleSort = useCallback((columnName: string, event: React.MouseEvent) => {
    setOrderBy((current) => toggleOrderBy(columnName, current, event.shiftKey));
  }, []);

  const handleSearch = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(0);
  }, []);

  const renderCell = (renderer: CellRenderer, record: Record<string, unknown>) => {
    const { column, format, isHtml } = renderer;
    const value = record[column.name];
    if (value === null) {
      return (
        <TableCell key={column.name} className={classes.cell} align={column.alignContent}>
          <span className={classes.nullValue}>{column.nullValue}</span>
        </TableCell>
      );
    }
    const text = format(value);
    return (
      <TableCell key={column.name} className={classes.cell} align={column.alignContent}>
        {isHtml
          // eslint-disable-next-line react/no-danger
          ? <span dangerouslySetInnerHTML={{ __html: sanitizeHtml(text) }} />
          : text}
      </TableCell>
    );
  };

  const renderRows = () => {
    if (!virtualize) {
      return pageRows.map((row) => (
        <MuiTableRow key={row.key}>
          {renderers.map((renderer) => renderCell(renderer, row.record))}
        </MuiTableRow>
      ));
    }
    const items = virtualizer.getVirtualItems();
    const paddingTop = items.length ? items[0].start : 0;
    const paddingBottom = items.length ? virtualizer.getTotalSize() - items[items.length - 1].end : 0;
    return (
      <>
        {paddingTop > 0 && <tr style={{ height: paddingTop }} />}
        {items.map((item) => {
          const row = pageRows[item.index];
          return (
            <MuiTableRow key={row.key} data-index={item.index} ref={virtualizer.measureElement}>
              {renderers.map((renderer) => renderCell(renderer, row.record))}
            </MuiTableRow>
          );
        })}
        {paddingBottom > 0 && <tr style={{ height: paddingBottom }} />}
      </>
    );
  };

  return (
    <div className={classes.table}>
      {searchColumns.length > 0 && (
        <TextField
          className={classes.tableSearch}
          value={searchTerm}
          onChange={handleSearch}
          placeholder={t('search')}
          inputProps={{ 'aria-label': t('search') }}
          size="small"
          fullWidth
        />
      )}
      <TableContainer className={classes.tableContainer} ref={scrollRef}>
        <Table stickyHeader size="small">
          <TableHead>
            <MuiTableRow>
              {renderers.map(({ column }) => {
                const sort = orderBy.find((item) => item.name === column.name);
                return (
                  <TableCell
                    key={column.name}
                    className={classes.headCell}
                    align={column.alignContent}
                    sortDirection={sort ? ({ ascend: 'asc', descend: 'desc' } as const)[sort.direction] : false}
                  >
                    {column.description && (
                      <Tooltip title={column.description} placement="top">
                        <InfoOutlined className={classes.descriptionIcon} aria-label={column.description} />
                      </Tooltip>
                    )}
                    <TableSortLabel
                      active={Boolean(sort)}
                      direction={sort?.direction === 'descend' ? 'desc' : 'asc'}
                      onClick={(event) => handleSort(column.name, event)}
                      title={column.title}
                    >
                      {column.title}
                    </TableSortLabel>
                  </TableCell>
                );
              })}
            </MuiTableRow>
          </TableHead>
          <TableBody>
            {renderRows()}
          </TableBody>
        </Table>
      </TableContainer>
      {rows.length > itemsPerPage && (
        <TablePagination
          className={classes.pagination}
          component="div"
          count={rows.length}
          page={Math.min(page, Math.ceil(rows.length / itemsPerPage) - 1)}
          rowsPerPage={itemsPerPage}
          rowsPerPageOptions={[]}
          onPageChange={(_event, nextPage) => setPage(nextPage)}
          labelDisplayedRows={({ from, to, count }) => t('displayedRows', { from, to, count })}
        />
      )}
    </div>
  );
}
