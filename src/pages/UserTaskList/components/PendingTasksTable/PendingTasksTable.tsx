import React, { Component } from 'react';
import { WithTranslation } from 'react-i18next';
import Table from 'components/Table';
import { ROUTES } from 'constants/routes';
import { UserTask } from '#shared/types/task';
import { ColumnDefinition, FilterParams, ListItem } from '#web-components/types/table';
import { dateTimeFormatter } from '#web-components/utils';
import { OkSignIcon } from '#web-components/components/Icons';

import LocalizedTableCell from 'components/LocalizedTableCell';
import { memoize } from 'lodash';
import { customNavigate } from '#shared/utils/common';
import PendingTasksTableAction from '../PendingTasksTableAction';

interface PendingTasksTableProps extends WithTranslation {
  tasksList: UserTask[],
  getPendingTasksList: (filterParams: FilterParams, isInitialRequest?: boolean) => void,
  filterParams: FilterParams,
  claimTask: (id: string, name: string) => void,
  isLoadingTasks: boolean,
}

export default class PendingTasksTable extends Component<PendingTasksTableProps> {
  // eslint-disable-next-line react/sort-comp
  localizedDateFormatter = (prop: string) => (listItem: ListItem) => dateTimeFormatter(
    listItem,
    prop,
    this.props.i18n.language,
  );

  columnDefinitions = memoize((_lang: string): ColumnDefinition[] => [
    {
      title: this.props.t('tasksList.components.pendingTasksTable.columns.processDefinitionName'),
      property: 'processDefinitionName',
      width: 408,
      sortable: false,
      Component: LocalizedTableCell,
    },
    {
      title: this.props.t('tasksList.components.pendingTasksTable.columns.businessKey'),
      property: 'businessKey',
      width: 408,
      sortable: false,
      Component: LocalizedTableCell,
    },
    {
      title: this.props.t('tasksList.components.pendingTasksTable.columns.name'),
      property: 'name',
      width: 352,
      sortable: false,
      Component: LocalizedTableCell,
    },
    {
      title: this.props.t('tasksList.components.pendingTasksTable.columns.dateCreated'),
      property: 'created',
      formatter: this.localizedDateFormatter('created'),
      width: '234px',
    },
    {
      title: this.props.t('tasksList.components.pendingTasksTable.columns.action'),
      property: '',
      sortable: false,
      width: '150px',
      // TODO: Declare this component outside parent component "PendingTasksTable" or memoize it.
      //  If you want to allow component creation in props, set allowAsProps option to true
      // eslint-disable-next-line react/no-unstable-nested-components
      Component: (props) => {
        const { item } = props;
        const hasAssignee = !!(item as UserTask).assignee;
        const isSuspended = !!(item as UserTask).suspended;
        const taskName = (item as UserTask).name || '';
        return (
          <PendingTasksTableAction
            taskId={(item as UserTask).id}
            taskName={taskName}
            hasAssignee={hasAssignee}
            isDisabled={isSuspended}
            onExecute={this.handleTaskExecute}
            onClaim={this.handleTaskClaim}
          />
        );
      },
    },
  ]);

  componentDidMount() {
    const { getPendingTasksList, filterParams } = this.props;
    getPendingTasksList(filterParams, true);
  }

  handleFilterChange = (filterParams: FilterParams) => {
    const { getPendingTasksList } = this.props;
    getPendingTasksList(filterParams, false);
  };

  handleTaskExecute = (id: string) => {
    customNavigate(ROUTES.USER_TASK.replace(':taskId', id));
  };

  handleTaskClaim = (id: string, name: string) => {
    const { claimTask } = this.props;
    claimTask(id, name);
  };

  render() {
    const {
      tasksList,
      t,
      isLoadingTasks,
      filterParams: {
        page,
        rowsPerPage,
        order,
        orderField,
      },
      i18n,
    } = this.props;
    return (
      <Table
        columnDefinitions={this.columnDefinitions(i18n.language)}
        onFilterChange={this.handleFilterChange}
        list={tasksList}
        order={order}
        orderField={orderField}
        pagination={{
          page,
          rowsPerPage,
        }}
        emptyPlaceholder={t('tasksList.components.pendingTasksTable.emptyPlaceholder')}
        emptyPlaceholderIcon={<OkSignIcon />}
        hideEmptyPlaceholder={isLoadingTasks}
        dataXpathTableRowPropName="processInstanceId"
      />
    );
  }
}
