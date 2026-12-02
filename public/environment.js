// apiUrl, redashUrl exist here only for local development, in CI environment apiUrl variable should be replaced to empty string
// or to any falsy value. redashUrl should be replaced to current env redashUrl

const ENVIRONMENT_VARIABLES = {
  apiUrl: '',
  signWidgetUrl: '',
  redashUrl: '',
  digitalDocumentsMaxFileSize: '100MB',
  digitalDocumentsMaxTotalFileSize: '100MB',
  emailBlacklist: [],
  language: 'en',
  supportedLanguages: ['en'],
  region: 'global',
  dashboardsEnabled: 'false',
};
