/**
 * Types of the dashboards BFF API (`cms-bff-service`, module `dashboards`).
 * Kong exposes it as `/officer/api/dashboards/**`. These types are local to `portal-officer`
 * on purpose: shared libraries are not changed by the dashboards feature.
 */

export interface DashboardSummary {
  slug: string;
  name: string;
  tags: string[];
  updatedAt?: string;
  group?: string;
  lang?: string;
  availableLanguages?: string[];
  languageFallback?: boolean;
}

export interface DashboardListResponse {
  items: DashboardSummary[];
  total: number;
}

export interface DashboardListQuery {
  search?: string;
  page?: number;
  pageSize?: number;
}

export type DashboardParameterType =
  | 'text'
  | 'number'
  | 'enum'
  | 'query'
  | 'date'
  | 'datetime-local'
  | 'datetime-with-seconds'
  | 'date-range'
  | 'datetime-range'
  | 'datetime-range-with-seconds';

export interface DateRangeValue {
  start: string;
  end: string;
}

/** Value of a dashboard parameter in the Redash format. */
export type ParameterValue = string | number | string[] | DateRangeValue | null;

export type ParameterValues = Record<string, ParameterValue>;

export interface MultiValuesOptions {
  prefix?: string;
  suffix?: string;
  separator?: string;
}

export interface DashboardParameter {
  name: string;
  title?: string;
  type: DashboardParameterType;
  value?: ParameterValue;
  multi?: boolean;
  /** `enum` options; Redash stores them as a newline-separated string. */
  enumOptions?: string | string[];
  multiValuesOptions?: MultiValuesOptions;
}

export interface ParameterOption {
  name: string;
  value: string | number;
}

export interface WidgetPosition {
  col: number;
  row: number;
  sizeX: number;
  sizeY: number;
}

export type ParameterMappingType = 'dashboard' | 'static' | 'widget';

export interface WidgetVisualization {
  type: string;
  name?: string;
  description?: string;
  // Visualization options are passed through from Redash as is
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  options: Record<string, any>;
}

export interface Widget {
  id: number;
  kind: 'text' | 'visualization';
  text?: string;
  position: WidgetPosition;
  visualization?: WidgetVisualization;
  parameterMapping?: Record<string, ParameterMappingType>;
  /** Definitions of `widget`-level parameters (parameter controls shown on the widget). */
  parameters?: DashboardParameter[];
  refreshable?: boolean;
  supported?: boolean;
}

export interface CompatibilityIssue {
  /** Absent for dashboard-level issues. */
  widgetId?: number;
  /** `UNSUPPORTED_VISUALIZATION`, `UNSUPPORTED_OPTION`, `UNSAFE_PARAMETER_USAGE`, … */
  code: string;
  /** Type, option or parameter name. */
  detail?: string;
}

export interface CompatibilityReport {
  supported: boolean;
  issues: CompatibilityIssue[];
}

export interface Dashboard {
  slug: string;
  name: string;
  updatedAt?: string;
  group?: string;
  lang?: string;
  languageFallback?: boolean;
  parameters: DashboardParameter[];
  widgets: Widget[];
  /** Present only for the `dashboard-preview` role. */
  compatibility?: CompatibilityReport;
}

export interface ResultColumn {
  name: string;
  type?: string | null;
  friendly_name?: string;
}

export type ResultRow = Record<string, unknown>;

export interface WidgetResultDone {
  status: 'done';
  retrievedAt?: string;
  columns: ResultColumn[];
  rows: ResultRow[];
  truncated?: boolean;
}

export interface WidgetResultPending {
  status: 'pending';
  resultToken: string;
}

export type WidgetResult = WidgetResultDone | WidgetResultPending;

export interface WidgetResultRequestBody {
  parameters: ParameterValues;
  /** Requests a fresh execution (Redash `max_age=0`), used by the Refresh button. */
  refresh?: boolean;
}

export enum WidgetResultStatus {
  loading = 'loading',
  pending = 'pending',
  done = 'done',
  error = 'error',
}

export interface WidgetErrorInfo {
  status?: number;
  code?: string;
}

export interface WidgetResultState {
  status: WidgetResultStatus;
  data?: WidgetResultDone;
  error?: WidgetErrorInfo;
  retrievedAt?: string;
}

export type ExportFormat = 'csv' | 'xlsx';
