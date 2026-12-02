import React, { Component } from 'react';
import { WithTranslation } from 'react-i18next';
import { WithStyles } from '@material-ui/core';
import StandardLayout from 'components/Layouts/Standard';
import GroupedEntityList from '#web-components/components/GroupedEntityList';
import { MenuEmptyListPlaceholder } from '#web-components/components/MenuPanel';
import { ListItem } from '#web-components/types/table';
import { ROUTES } from 'constants/routes';
import { REGULATION_NS } from '#shared/constants/common';
import { WithRouterProps } from '#shared/utils/withRouter';
import type { PropsFromState, DispatchProps } from './index';
import styles from './CardListPage.styles';

interface Props extends PropsFromState, DispatchProps, WithTranslation, WithStyles<typeof styles>, WithRouterProps {
}

class CardListPage extends Component<Props> {
  componentDidMount() {
    const { getCardList } = this.props;
    getCardList();
  }

  handleClick = (item: ListItem) => {
    const { router } = this.props;
    return router.navigate(ROUTES.CARD.replace(':cardId', item.id as string));
  };

  render() {
    const { list, t, isLoading } = this.props;
    const localizedList = list.map((el) => ({ ...el, name: t(`${REGULATION_NS}:${el.name}`) }));

    return (
      <StandardLayout
        title={t('cardList.title')}
        isLoading={isLoading}
      >
        {
          !!list.length && (
            <GroupedEntityList
              readonly
              groupList={[]}
              ungroupedList={localizedList}
              onEntitySelect={this.handleClick}
              localization={{
                groupsTitle: '',
                ungroupsTitle: '',
                emptyGroupsPlaceholder: '',
                emptyCurrentGroupPlaceholder: '',
              }}
            />
          )
        }
        {
          (!isLoading && !list.length) && (
            <MenuEmptyListPlaceholder
              message={t('cardList.list.emptyPlaceholder.message')}
              description={t('cardList.list.emptyPlaceholder.description')}
            />
          )
        }
      </StandardLayout>
    );
  }
}

export default CardListPage;
