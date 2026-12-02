import React from 'react';
import { useTranslation } from 'react-i18next';
import { MenuEmptyListPlaceholder } from '#web-components/components/MenuPanel';
import Button, { ButtonVariants } from '#web-components/components/Button';
import { X_PATH } from 'constants/xPath';

export interface AnalyticsUnavailableProps {
  onRetry: () => void;
}

/** Shown instead of the system error page when Redash or the dashboards module is temporarily unavailable. */
export default function AnalyticsUnavailable({ onRetry }: Readonly<AnalyticsUnavailableProps>) {
  const { t } = useTranslation('pages', { keyPrefix: 'dashboardList.unavailable' });
  return (
    <div data-xpath={X_PATH.dashboardsUnavailable}>
      <MenuEmptyListPlaceholder message={t('title')} description={t('description')} />
      <Button variant={ButtonVariants.secondary} size="small" onClick={onRetry}>
        {t('retry')}
      </Button>
    </div>
  );
}
