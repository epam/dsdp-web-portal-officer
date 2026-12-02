import React, { Component } from 'react';
import { WithTranslation } from 'react-i18next';
import Table from 'components/Table';
import { ProcessInstanceHistoryListItem } from '#shared/types/processInstance';
import { dateTimeFormatter } from '#web-components/utils';
import { ColumnDefinition, FilterParams, ListItem } from '#web-components/types/table';

import LocalizedTableCell from 'components/LocalizedTableCell';
import { REGULATION_NS, SERVER_MESSAGES_NS } from '#shared/constants/common';
import { memoize } from 'lodash';
import EndedProcessInstanceTableAction from '../EndedProcessInstanceTableAction';

interface Props extends WithTranslation {
  processInstances: Array<ProcessInstanceHistoryListItem>;
  getProcessInstances: (filterParams: FilterParams, isInitialRequest?: boolean) => void;
  filterParams: FilterParams,
  isLoadingProcess: boolean,
}

class EndedProcessInstanceTable extends Component<Props> {
  // eslint-disable-next-line react/sort-comp
  localizedDateFormatter = (prop: string) => (listItem: ListItem) => dateTimeFormatter(
    listItem,
    prop,
    this.props.i18n.language,
  );

  columnDefinitions = memoize((_lang: string): ColumnDefinition[] => [
    {
      title: this.props.t('processInstancesList.components.table.columns.name'),
      property: 'processDefinitionName',
      width: 416,
      sortable: false,
      Component: LocalizedTableCell,
    },
    {
      title: this.props.t('processInstancesList.components.table.columns.businessKey'),
      property: 'businessKey',
      width: 416,
      sortable: false,
      Component: LocalizedTableCell,
    },
    {
      title: this.props.t('processInstancesList.components.table.columns.startDateTime'),
      property: 'startTime',
      formatter: this.localizedDateFormatter('startTime'),
      width: '234px',
    },
    {
      title: this.props.t('processInstancesList.components.table.columns.endDateTime'),
      property: 'endTime',
      formatter: this.localizedDateFormatter('endTime'),
      width: '234px',
    },
    {
      title: this.props.t('processInstancesList.components.table.columns.result'),
      property: 'excerptResult',
      width: 288,
      sortable: false,
      // TODO: Declare this component outside parent component "EndedProcessInstanceTable" or memoize it.
      //  If you want to allow component creation in props, set allowAsProps option to true
      // eslint-disable-next-line react/no-unstable-nested-components
      Component: ({ item, columnDefinition }) => {
        const { status, excerptId } = item as ProcessInstanceHistoryListItem;
        if (excerptId) {
          return <EndedProcessInstanceTableAction excerptId={excerptId} />;
        }
        if (this.props.i18n.exists(status.title, { ns: REGULATION_NS })) {
          return <LocalizedTableCell columnDefinition={columnDefinition} item={item} path="status.title" />;
        }
        return (
          <LocalizedTableCell
            columnDefinition={columnDefinition}
            item={item}
            ns={SERVER_MESSAGES_NS}
            path="status.title"
          />
        );
      },
    },
  ]);

  componentDidMount() {
    const { getProcessInstances, filterParams } = this.props;
    getProcessInstances(filterParams, true);
  }

  handleFilterChange = (filterParams: FilterParams) => {
    const { getProcessInstances } = this.props;
    getProcessInstances(filterParams, false);
  };

  render() {
    const {
      processInstances,
      filterParams: {
        page,
        rowsPerPage,
        order,
        orderField,
      },
      isLoadingProcess,
      t,
      i18n,
    } = this.props;

    return (
      <Table
        columnDefinitions={this.columnDefinitions(i18n.language)}
        list={processInstances}
        order={order}
        orderField={orderField}
        emptyPlaceholder={t('processInstancesList.components.table.emptyPlaceholderEnded')}
        hideEmptyPlaceholder={isLoadingProcess}
        pagination={{
          page,
          rowsPerPage,
        }}
        onFilterChange={this.handleFilterChange}
      />
    );
  }
}

export default EndedProcessInstanceTable;
