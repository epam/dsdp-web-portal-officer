import React from 'react';
import { Provider } from 'react-redux';
import { Action, applyMiddleware, createStore } from 'redux';
import { createEpicMiddleware } from 'redux-observable';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { rootEpic } from 'store/rootEpic';
import { rootReducer, RootState } from 'store/rootReducer';
import { ROUTES } from 'constants/routes';
import { render } from '#shared/utils/testUtils';

/** Renders dashboard pages with the real store and epics (API modules are mocked by the tests). */
export const renderWithStore = (element: React.ReactElement, pathname: string) => {
  const epicMiddleware = createEpicMiddleware<Action, Action, RootState>();
  const store = createStore(rootReducer(), applyMiddleware(epicMiddleware));
  epicMiddleware.run(rootEpic);
  const router = createMemoryRouter([
    { path: ROUTES.DASHBOARD_LIST, element },
    { path: ROUTES.DASHBOARD, element },
  ], { initialEntries: [pathname] });
  const result = render(<Provider store={store}><RouterProvider router={router} /></Provider>);
  return { ...result, store, router };
};
