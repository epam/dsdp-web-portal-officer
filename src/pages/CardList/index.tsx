import { withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import { withStyles } from '@material-ui/core';

import { RootState } from 'store/rootReducer';
import {
  getCardListRequest,
  selectCardList,
  selectCardListLoading,
} from 'store/cards';
import { withRouter } from '#shared/utils/withRouter';
import CardListPage from './CardListPage';
import styles from './CardListPage.styles';

export interface PropsFromState {
  list: { id: string, name: string }[];
  isLoading: boolean;
}

export interface DispatchProps {
  getCardList: typeof getCardListRequest;
}

function mapStateToProps(state: RootState): PropsFromState {
  return {
    list: selectCardList(state),
    isLoading: selectCardListLoading(state),
  };
}

const mapDispatchToProps: DispatchProps = {
  getCardList: getCardListRequest,
};

export default connect(mapStateToProps, mapDispatchToProps)(
  withTranslation('pages')(
    withRouter(
      withStyles(styles)(CardListPage) as never,
    ),
  ),
);
