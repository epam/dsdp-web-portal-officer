import React, {
  useCallback, useEffect, useMemo, useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import {
  FormControl,
  InputLabel,
  makeStyles,
  MenuItem,
  Select,
  TextField,
} from '@material-ui/core';
import Button, { ButtonVariants } from '#web-components/components/Button';
import { X_PATH } from 'constants/xPath';
import {
  DashboardParameter,
  DateRangeValue,
  ParameterOption,
  ParameterValue,
  ParameterValues,
} from 'types/dashboard';
import {
  getChangedParameterNames,
  getEnumOptions,
  isDynamicDateValue,
  isRangeParameter,
} from 'utils/dashboardParameters';
import { getDynamicOptions } from 'utils/dynamicDates';
import styles from './DashboardParameters.styles';

const useStyles = makeStyles(styles, { name: 'DashboardParameters' });

/** Redash convention: `'*'` as the default of a text parameter means "all". */
const ALL_VALUE = '*';
const CUSTOM_VALUE = '';

const INPUT_TYPES: Record<string, string> = {
  date: 'date',
  'date-range': 'date',
  'datetime-local': 'datetime-local',
  'datetime-range': 'datetime-local',
  'datetime-with-seconds': 'datetime-local',
  'datetime-range-with-seconds': 'datetime-local',
};

// Redash stores date-times as `YYYY-MM-DD HH:mm[:ss]`, HTML inputs use `YYYY-MM-DDTHH:mm[:ss]`
const toInputValue = (value: string) => value.replace(' ', 'T');
const fromInputValue = (value: string) => value.replace('T', ' ');
const withSeconds = (type: string) => type.endsWith('with-seconds');

export interface DashboardParametersProps {
  parameters: DashboardParameter[];
  values: ParameterValues;
  options: Record<string, ParameterOption[]>;
  onLoadOptions?: (name: string) => void;
  onApply: (values: ParameterValues) => void;
  compact?: boolean;
}

export default function DashboardParameters({
  parameters, values, options, onLoadOptions, onApply, compact,
}: Readonly<DashboardParametersProps>) {
  const classes = useStyles();
  const { t } = useTranslation('pages', { keyPrefix: 'dashboard' });
  const [draft, setDraft] = useState<ParameterValues>(values);

  useEffect(() => {
    setDraft(values);
  }, [values]);

  useEffect(() => {
    parameters
      .filter((parameter) => parameter.type === 'query' && !options[parameter.name])
      .forEach((parameter) => onLoadOptions?.(parameter.name));
    // options are requested once per parameter when the panel is shown
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parameters, onLoadOptions]);

  const isChanged = useMemo(() => getChangedParameterNames(values, draft).length > 0, [values, draft]);

  const setValue = useCallback((name: string, value: ParameterValue) => {
    setDraft((current) => ({ ...current, [name]: value }));
  }, []);

  const handleApply = useCallback(() => onApply(draft), [onApply, draft]);

  const getLabel = (parameter: DashboardParameter) => parameter.title || parameter.name;
  const xpath = (parameter: DashboardParameter) => `${X_PATH.dashboardParameter}-${parameter.name}`;

  const renderSelect = (parameter: DashboardParameter, items: Array<{ value: string, label: string }>) => {
    const value = draft[parameter.name];
    const multiple = Boolean(parameter.multi);
    const selectValue = multiple
      ? (Array.isArray(value) ? value : []).map(String)
      : String(value ?? '');
    const labelId = `${xpath(parameter)}-label`;
    return (
      <FormControl className={classes.control} size="small">
        <InputLabel id={labelId}>{getLabel(parameter)}</InputLabel>
        <Select
          labelId={labelId}
          multiple={multiple}
          value={selectValue}
          displayEmpty={false}
          onChange={(event) => setValue(parameter.name, event.target.value as string | string[])}
          inputProps={{ 'data-xpath': xpath(parameter) }}
        >
          {items.map((item) => (
            <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  };

  const renderDateInput = (
    parameter: DashboardParameter,
    label: string,
    value: string,
    onChange: (v: string) => void,
  ) => (
    <TextField
      className={classes.control}
      label={label}
      type={INPUT_TYPES[parameter.type]}
      value={toInputValue(value)}
      onChange={(event) => onChange(fromInputValue(event.target.value))}
      InputLabelProps={{ shrink: true }}
      inputProps={{ step: withSeconds(parameter.type) ? 1 : undefined }}
      size="small"
    />
  );

  const renderDate = (parameter: DashboardParameter) => {
    const value = draft[parameter.name];
    const dynamicOptions = getDynamicOptions(parameter);
    const dynamic = isDynamicDateValue(value) ? String(value) : CUSTOM_VALUE;
    const range = isRangeParameter(parameter);
    const rangeValue = (!isDynamicDateValue(value) && value && typeof value === 'object' && !Array.isArray(value)
      ? value : { start: '', end: '' }) as DateRangeValue;
    return (
      <div className={classes.parameter} data-xpath={xpath(parameter)}>
        <FormControl className={classes.dynamicSelect} size="small">
          <InputLabel id={`${xpath(parameter)}-dynamic`}>{getLabel(parameter)}</InputLabel>
          <Select
            labelId={`${xpath(parameter)}-dynamic`}
            value={dynamic}
            displayEmpty
            onChange={(event) => {
              const next = event.target.value as string;
              setValue(parameter.name, next || (range ? { start: '', end: '' } : ''));
            }}
          >
            <MenuItem value={CUSTOM_VALUE}>{String(t('parameters.customValue'))}</MenuItem>
            {dynamicOptions.map((option) => (
              <MenuItem key={option} value={option}>{String(t(`dynamicDates.${option}`))}</MenuItem>
            ))}
          </Select>
        </FormControl>
        {!dynamic && !range && renderDateInput(
          parameter,
          t('parameters.customValue'),
          typeof value === 'string' ? value : '',
          (next) => setValue(parameter.name, next),
        )}
        {!dynamic && range && (
          <>
            {renderDateInput(parameter, t('parameters.start'), rangeValue.start, (start) => setValue(
              parameter.name,
              { ...rangeValue, start },
            ))}
            {renderDateInput(parameter, t('parameters.end'), rangeValue.end, (end) => setValue(
              parameter.name,
              { ...rangeValue, end },
            ))}
          </>
        )}
      </div>
    );
  };

  const renderText = (parameter: DashboardParameter, type: 'text' | 'number') => {
    const value = draft[parameter.name];
    const isAll = value === ALL_VALUE;
    return (
      <TextField
        className={classes.control}
        label={getLabel(parameter)}
        type={type}
        value={isAll || value === null || value === undefined ? '' : String(value)}
        placeholder={parameter.value === ALL_VALUE ? t('parameters.all') : undefined}
        InputLabelProps={{ shrink: isAll || undefined }}
        onChange={(event) => {
          const next = event.target.value;
          if (type === 'number') {
            setValue(parameter.name, next === '' ? null : Number(next));
          } else {
            setValue(parameter.name, next === '' && parameter.value === ALL_VALUE ? ALL_VALUE : next);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            handleApply();
          }
        }}
        inputProps={{ 'data-xpath': xpath(parameter) }}
        size="small"
      />
    );
  };

  const renderParameter = (parameter: DashboardParameter) => {
    switch (parameter.type) {
      case 'number':
        return renderText(parameter, 'number');
      case 'enum':
        return renderSelect(parameter, getEnumOptions(parameter).map((option) => ({ value: option, label: option })));
      case 'query':
        return renderSelect(parameter, (options[parameter.name] || []).map((option) => ({
          value: String(option.value),
          label: String(option.name ?? option.value),
        })));
      case 'date':
      case 'datetime-local':
      case 'datetime-with-seconds':
      case 'date-range':
      case 'datetime-range':
      case 'datetime-range-with-seconds':
        return renderDate(parameter);
      default:
        return renderText(parameter, 'text');
    }
  };

  if (!parameters.length) {
    return null;
  }

  return (
    <div className={clsx(classes.root, { [classes.compact]: compact })}>
      {parameters.map((parameter) => (
        <React.Fragment key={parameter.name}>
          {renderParameter(parameter)}
        </React.Fragment>
      ))}
      <Button
        variant={ButtonVariants.secondary}
        size="small"
        onClick={handleApply}
        disabled={!isChanged}
        data-xpath={X_PATH.dashboardApplyButton}
      >
        {t('apply')}
      </Button>
    </div>
  );
}
