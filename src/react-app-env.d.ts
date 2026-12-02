interface EnvironmentVariables {
  apiUrl?: string;
  signWidgetUrl: string;
  signWidgetHeight?: number;
  redashUrl: string;
  digitalDocumentsMaxFileSize: string;
  digitalDocumentsMaxTotalFileSize: string;
  emailBlacklist?: Array<string>;
  language: string;
  supportedLanguages: string[];
  region?: 'global' | 'ua';
  /** Feature flag for the Dashboards section. Only the string 'true' enables it; absent means disabled. */
  dashboardsEnabled?: string;
}

interface RegistryEnvironmentVariables {
  supportEmail: string;
  theme: string;
}

interface RegistrySettings {
  settings: {
    general: {
      title: string,
      titleFull: string,
    },
  },
}

interface ApplicationTheme {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  colors: any;
}

// / <reference types="react-scripts" />
// eslint-disable-next-line
declare var ENVIRONMENT_VARIABLES: EnvironmentVariables;
// eslint-disable-next-line
declare var REGISTRY_ENVIRONMENT_VARIABLES: RegistryEnvironmentVariables;
// eslint-disable-next-line
declare var REGISTRY_SETTINGS: RegistrySettings;
// eslint-disable-next-line
declare var APPLICATION_THEME: ApplicationTheme;
declare module '*.png';
declare module '*.woff2';
declare module '*.svg';
declare module '*.svg?react';
declare module '*.json';

interface ImportMeta {
  readonly env: Record<string, string>;
}
