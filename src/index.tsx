import React from 'react';
import { createRoot } from 'react-dom/client';

import './localization';
import * as serviceWorker from './serviceWorker';
import App from './App';

global.APPLICATION_THEME = undefined as unknown as ApplicationTheme;

const renderReact = () => {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const root = createRoot(document.getElementById('root')!);
  root.render(
    <App />,
  );
};

if (!REGISTRY_ENVIRONMENT_VARIABLES.theme) {
  renderReact();
} else {
  const themeScript = document.createElement('script');
  const themeName = REGISTRY_ENVIRONMENT_VARIABLES.theme;
  themeScript.setAttribute('src', `${import.meta.env.BASE_URL}/themes/${themeName}/${themeName}.js`);
  themeScript.async = false;

  document.head.append(themeScript);

  themeScript.onload = renderReact;
  themeScript.onerror = renderReact;
}

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
serviceWorker.unregister();
