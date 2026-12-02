import React, { Component } from 'react';
import { WithTranslation } from 'react-i18next';
import { WithStyles } from '@material-ui/core';
import memoize from 'lodash/memoize';
import { ProcessDefinition, ProcessDefinitionGroup } from '#shared/types/processDefinition';
import StandardLayout from 'components/Layouts/Standard';
import { X_PATH } from 'constants/xPath';
import { ROUTES } from 'constants/routes';
import GroupedEntityList from '#web-components/components/GroupedEntityList';
import { MenuEmptyListPlaceholder } from '#web-components/components/MenuPanel';
import { ListItem } from '#web-components/types/table';
import { EntityGroup } from '#web-components/types/groupedEntity';
import { isUnregisteredRole } from 'utils/user';
import { REGULATION_NS } from '#shared/constants/common';
import { WithRouterProps } from '#shared/utils/withRouter';
import type { PropsFromState, DispatchProps } from './index';
import styles from './ProcessListPage.styles';

interface Props extends PropsFromState, DispatchProps, WithTranslation, WithStyles<typeof styles>, WithRouterProps {
}

class ProcessListPage extends Component<Props> {
  componentDidMount() {
    const { getProcessGroupData } = this.props;
    getProcessGroupData();
  }

  handleClick = (item: ListItem) => {
    const process = item as ProcessDefinition;
    const { startProcess, router, userInfo } = this.props;
    const hasRealmUnregisteredRole = userInfo?.roles
      ? isUnregisteredRole(userInfo.roles)
      : false;
    if (process.formKey) {
      return router.navigate(ROUTES.PROCESS_START_FORM.replace(':processDefinitionKey', process.key));
    }
    return startProcess({ processDefinitionKey: process.key, goToFirstTask: hasRealmUnregisteredRole });
  };

  getGroups = memoize((groups: Array<ProcessDefinitionGroup>): Array<EntityGroup> => {
    return groups.map((group) => ({
      ...group,
      entityList: group.processDefinitions,
    }));
  });

  localizedProcessGroupData = () => {
    return {
      groups: this.props.processGroupData.groups.map((group) => {
        return {
          name: this.props.i18n.t(group.name, { ns: REGULATION_NS, nsSeparator: false }),
          processDefinitions: group.processDefinitions.map((processDefinition) => ({
            ...processDefinition,
            name: this.props.i18n.t(processDefinition.name, { ns: REGULATION_NS, nsSeparator: false }),
          })),
        };
      }),
      ungrouped: this.props.processGroupData.ungrouped.map((group) => ({
        ...group,
        name: this.props.i18n.t(group.name, { ns: REGULATION_NS, nsSeparator: false }),
      })),
    };
  };

  render() {
    const {
      processGroupData, t, isLoading, error,
    } = this.props;
    const convertedGroupList = this.getGroups(this.localizedProcessGroupData().groups);
    const processListEmpty = !processGroupData.groups.length && !processGroupData.ungrouped.length;

    return (
      <StandardLayout
        title={t('processList.title')}
        description={t('processList.description')}
        isLoading={isLoading}
        error={error}
      >
        {
          !processListEmpty && (
            <GroupedEntityList
              groupList={convertedGroupList}
              ungroupedList={this.localizedProcessGroupData().ungrouped}
              onEntitySelect={this.handleClick}
              readonly
              data-xpath={{
                backToGroups: X_PATH.backToGroups,
                groupsTitle: 'processList.groups.groupsTitle',
                ungroupedTitle: 'processList.groups.ungroupsTitle',
              }}
              localization={{
                groupsTitle: t('processList.groups.groupsTitle'),
                ungroupsTitle: t('processList.groups.ungroupsTitle'),
                emptyGroupsPlaceholder: t('processList.groups.emptyGroupsPlaceholder'),
                emptyCurrentGroupPlaceholder: t('processList.groups.emptyCurrentGroupPlaceholder'),
              }}
            />
          )
        }
        {
          (!isLoading && processListEmpty) && (
            <MenuEmptyListPlaceholder
              message={t('processList.list.emptyPlaceholder.message')}
              description={t('processList.list.emptyPlaceholder.description')}
            />
          )
        }
      </StandardLayout>
    );
  }
}

export default ProcessListPage;
