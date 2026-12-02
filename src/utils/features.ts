/**
 * Runtime feature flags read from `environment.js`.
 *
 * Flags are strings because the Helm chart renders only string values into `environment.js`.
 * A flag is enabled only by the exact string `'true'`; a missing key, `''`, `'false'`
 * or any other value keeps the feature disabled.
 */
export const isDashboardsEnabled = (): boolean => ENVIRONMENT_VARIABLES?.dashboardsEnabled === 'true';
