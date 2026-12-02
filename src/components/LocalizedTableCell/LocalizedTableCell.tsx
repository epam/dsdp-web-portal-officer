import React from 'react';
import { Theme, useMediaQuery } from '@material-ui/core';
import { CellComponentProps } from '#web-components/types/table';
import { get } from 'lodash';
import { useTranslation } from 'react-i18next';
import { REGULATION_NS } from '#shared/constants/common';
import Typography from '#web-components/components/Typography';

type LocalizedTableCellProps = CellComponentProps & {
  ns?: string,
  path?: string
};

export default function LocalizedTableCell({
  item, columnDefinition, ns, path,
}: LocalizedTableCellProps) {
  const { t } = useTranslation(ns ?? REGULATION_NS);
  const isLessThanTabletL = useMediaQuery((theme: Theme) => theme.breakpoints.down('tabletL'));
  const key = get(item, path ?? columnDefinition.property);
  const emptyValue = isLessThanTabletL ? '–' : '';

  return (
    <Typography variant="textBig">
      {key ? t(key, { nsSeparator: false }) : emptyValue}
    </Typography>
  );
}
