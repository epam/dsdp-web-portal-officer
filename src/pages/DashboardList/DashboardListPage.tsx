import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router';
import { Chip, makeStyles } from '@material-ui/core';
import { DateTime } from 'luxon';
import StandardLayout from 'components/Layouts/Standard';
import CriticalError from 'components/CriticalError';
import AnalyticsUnavailable from 'components/Dashboard/AnalyticsUnavailable';
import SearchInput from '#web-components/components/SearchInput';
import { MenuEmptyListPlaceholder } from '#web-components/components/MenuPanel';
import { ERROR_TYPE } from '#shared/types/common';
import { ROUTES } from 'constants/routes';
import { X_PATH } from 'constants/xPath';
import { DashboardSummary } from 'types/dashboard';
import { isAnalyticsUnavailableError } from 'utils/dashboardErrors';
import {
  getDashboardListRequest,
  selectDashboardList,
  selectDashboardListError,
  selectDashboardListIsLoading,
} from 'store/dashboards';
import styles from './DashboardListPage.styles';

const useStyles = makeStyles(styles, { name: 'DashboardListPage' });

/** Service tags (publication gate, language versions) and version-like tags are not shown to users. */
const isServiceTag = (tag: string) => tag === 'portal' || tag === 'portal-preview'
  || tag.startsWith('lang:') || tag.startsWith('group:') || /^[\d.]+$/.test(tag);

export const getVisibleTags = (tags: string[] = []) => tags.filter((tag) => !isServiceTag(tag));

export default function DashboardListPage() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation('pages');
  const [search, setSearch] = useState('');
  const list = useSelector(selectDashboardList);
  const isLoading = useSelector(selectDashboardListIsLoading);
  const error = useSelector(selectDashboardListError);

  // the list is reloaded when the language changes: the BFF selects language versions by Accept-Language
  useEffect(() => {
    dispatch(getDashboardListRequest(search ? { search } : undefined));
  }, [dispatch, search, i18n.language]);

  const handleSearch = useCallback((value: string) => setSearch(value.trim()), []);
  const handleRetry = useCallback(() => {
    dispatch(getDashboardListRequest(search ? { search } : undefined));
  }, [dispatch, search]);

  const formatDate = (value?: string) => (value
    ? DateTime.fromISO(value).setLocale(i18n.language).toLocaleString(DateTime.DATE_MED)
    : '');

  const renderItem = (item: DashboardSummary) => (
    <RouterLink
      key={item.slug}
      to={ROUTES.DASHBOARD.replace(':slug', encodeURIComponent(item.slug))}
      className={classes.item}
      data-xpath={X_PATH.dashboardListItem}
    >
      <span className={classes.name}>{item.name}</span>
      {getVisibleTags(item.tags).length > 0 && (
        <span className={classes.tags}>
          {getVisibleTags(item.tags).map((tag) => <Chip key={tag} label={tag} size="small" variant="outlined" />)}
        </span>
      )}
      {item.updatedAt && (
        <span className={classes.meta}>{t('dashboardList.updatedAt', { date: formatDate(item.updatedAt) })}</span>
      )}
      {item.languageFallback && item.lang && (
        <span className={classes.meta}>{t('dashboardList.languageFallback', { language: item.lang })}</span>
      )}
    </RouterLink>
  );

  const renderContent = () => {
    if (isAnalyticsUnavailableError(error)) {
      return <AnalyticsUnavailable onRetry={handleRetry} />;
    }
    if (error && error.type === ERROR_TYPE.COMPONENT) {
      return <CriticalError error={error} />;
    }
    if (!isLoading && !list.length) {
      return (
        <MenuEmptyListPlaceholder
          message={t('dashboardList.empty')}
          description={t('dashboardList.emptyDescription')}
        />
      );
    }
    return <div className={classes.list}>{list.map(renderItem)}</div>;
  };

  return (
    <StandardLayout
      title={t('dashboardList.title')}
      description={t('domains:appSections.dashboards.description')}
      isLoading={isLoading}
    >
      <div className={classes.search} data-xpath={X_PATH.dashboardListSearch}>
        <SearchInput
          placeholder={t('dashboardList.searchPlaceholder')}
          onSearch={handleSearch}
          value={search}
          clearIcon
        />
      </div>
      {renderContent()}
    </StandardLayout>
  );
}
