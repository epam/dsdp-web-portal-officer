import React from 'react';
import { Provider } from 'react-redux';

import { CssBaseline, ThemeProvider } from '@material-ui/core';
import { Helmet } from 'react-helmet';
import '#web-components/styles/index';
import ErrorBoundary from 'components/ErrorBoundary';
import { useTranslation } from 'react-i18next';
import Routes from './routes/Routes';
import { store } from './store/store';
import createTheme from './styles/theme';
import './App.scss';
import 'formiojs/dist/formio.full.css';

const App: React.FC = () => {
  const { t } = useTranslation('text', { keyPrefix: 'metaTags' });
  return (
    <>
      <Helmet>
        <title>{t('title')}</title>
        <meta name="description" content={t('description')} />
      </Helmet>
      <ThemeProvider theme={createTheme()}>
        <CssBaseline />
        <ErrorBoundary>
          <Provider store={store}>
            <Routes />
          </Provider>
        </ErrorBoundary>
      </ThemeProvider>
    </>

  );
};
export default App;
