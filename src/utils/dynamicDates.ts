import { DateTime, Duration, DurationObject } from 'luxon';
import {
  DashboardParameter,
  DateRangeValue,
  ParameterValue,
  ParameterValues,
} from 'types/dashboard';

// Dynamic date values of Redash parameters (`d_*`), as in Redash v26.3.0
// client/app/services/parameters/{DateParameter,DateRangeParameter}.js. Redash resolves them on the client
// before executing a query, so the portal does the same before sending parameters to the BFF.

type Range = [DateTime, DateTime];

const untilNow = (duration: DurationObject) => (): Range => [
  DateTime.local().minus(Duration.fromObject(duration)),
  DateTime.local(),
];

export const DYNAMIC_DATE_RANGES: Record<string, () => Range> = {
  d_today: () => [DateTime.local().startOf('day'), DateTime.local().endOf('day')],
  d_yesterday: () => {
    const day = DateTime.local().minus({ days: 1 });
    return [day.startOf('day'), day.endOf('day')];
  },
  d_this_week: () => [DateTime.local().startOf('week'), DateTime.local().endOf('week')],
  d_this_month: () => [DateTime.local().startOf('month'), DateTime.local().endOf('month')],
  d_this_year: () => [DateTime.local().startOf('year'), DateTime.local().endOf('year')],
  d_last_week: () => {
    const week = DateTime.local().minus({ weeks: 1 });
    return [week.startOf('week'), week.endOf('week')];
  },
  d_last_month: () => {
    const month = DateTime.local().minus({ months: 1 });
    return [month.startOf('month'), month.endOf('month')];
  },
  d_last_year: () => {
    const year = DateTime.local().minus({ years: 1 });
    return [year.startOf('year'), year.endOf('year')];
  },
  d_last_hour: untilNow({ hours: 1 }),
  d_last_8_hours: untilNow({ hours: 8 }),
  d_last_24_hours: untilNow({ hours: 24 }),
  d_last_7_days: untilNow({ days: 7 }),
  d_last_14_days: untilNow({ days: 14 }),
  d_last_30_days: untilNow({ days: 30 }),
  d_last_60_days: untilNow({ days: 60 }),
  d_last_90_days: untilNow({ days: 90 }),
  d_last_12_months: untilNow({ months: 12 }),
  d_last_2_years: untilNow({ years: 2 }),
  d_last_3_years: untilNow({ years: 3 }),
  d_last_10_years: untilNow({ years: 10 }),
};

export const DYNAMIC_DATES: Record<string, () => DateTime> = {
  d_now: () => DateTime.local(),
  d_yesterday: () => DateTime.local().minus({ days: 1 }),
};

const EXECUTION_FORMATS: Record<string, string> = {
  date: 'yyyy-MM-dd',
  'datetime-local': 'yyyy-MM-dd HH:mm',
  'datetime-with-seconds': 'yyyy-MM-dd HH:mm:ss',
  'date-range': 'yyyy-MM-dd',
  'datetime-range': 'yyyy-MM-dd HH:mm',
  'datetime-range-with-seconds': 'yyyy-MM-dd HH:mm:ss',
};

export const getDynamicOptions = (parameter: Pick<DashboardParameter, 'type'>): string[] => {
  if (parameter.type.endsWith('range')) {
    return Object.keys(DYNAMIC_DATE_RANGES);
  }
  if (parameter.type.startsWith('date')) {
    return Object.keys(DYNAMIC_DATES);
  }
  return [];
};

/** Resolves a dynamic date value to the concrete value Redash expects; other values are returned as is. */
export const toExecutionValue = (parameter: DashboardParameter | undefined, value: ParameterValue): ParameterValue => {
  if (!parameter || typeof value !== 'string' || !value.startsWith('d_')) {
    return value;
  }
  const format = EXECUTION_FORMATS[parameter.type];
  if (!format) {
    return value;
  }
  if (parameter.type.endsWith('range')) {
    const range = DYNAMIC_DATE_RANGES[value];
    if (!range) {
      return value;
    }
    const [start, end] = range();
    return { start: start.toFormat(format), end: end.toFormat(format) } as DateRangeValue;
  }
  const date = DYNAMIC_DATES[value];
  return date ? date().toFormat(format) : value;
};

export const toExecutionValues = (definitions: DashboardParameter[], values: ParameterValues): ParameterValues => (
  Object.entries(values).reduce<ParameterValues>((result, [name, value]) => ({
    ...result,
    [name]: toExecutionValue(definitions.find((parameter) => parameter.name === name), value),
  }), {})
);
