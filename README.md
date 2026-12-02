# Officer portal

## Available Scripts

In the project directory, you can run:

### `npm run start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm run test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run lint`

Runs the code linting for the app based on `.eslintrc.json` and `.eslintignore`. Also checks for typescript errors.

### `npm run build:prod`, `npm run build:clean`, `npm run test:coverage`

Used in CI. Do not remove.
- `build:prod` and `build:clean` should be no different from `build`.
- `test:coverage` also calculates coverage.

## Local development

- You can also change the API url to be used inside `public/environment.js`. Change `ENVIRONMENT_VARIABLES.apiUrl` there.

## CI configuration

### Sonar

You can manage sonar configuration by editing `sonar-project.properties`.

### CI pipes

Steps of all of the pipes are located in this repo. See `stages/`.

### Environment-dependent variables

All of environment-dependent variables should be located inside `public/environment.js.` and `public/registry-environment.js.` files. These files are mounted separately on each env using a config map. The value in this repo is just for local purposes. Their contents are as follows:
- public/environment.js - platform-specific variables
- public/registry-environment.js - registry-specific variables

## Dashboards (feature flag `dashboardsEnabled`)

The Dashboards section renders Redash dashboards natively (no iframe) from the dashboards BFF
(`cms-bff-service`, module `dashboards`, exposed by Kong as `/officer/api/dashboards`).

- The feature is **disabled by default**. It is enabled only when `environment.js` contains
  `dashboardsEnabled: 'true'` (string). A missing key, `''`, `'false'` or any other value keeps it disabled:
  the menu and the Home tile show Reports, `/dashboards*` redirects to Home and no requests are sent to the BFF.
- In the `common-web-app` chart the value comes from `dashboards.enabled` (default `false`).
- Visualizations are rendered with a port of the data preparation code of Redash `viz-lib` v26.3.0
  (`src/components/Dashboard/visualizations/redash-compat`, see `NOTICE` there for the source, changes and
  the upgrade procedure), plotly.js (basic bundle) and MUI v4. They are loaded as lazy chunks only on the dashboard page.

When the `packages/portal-officer` pointer is updated in any root repository (`common-web-app`, `common-web-app-az`),
regenerate the root `package-lock.json` there (`npm install` in the root): this package has its own dependencies
(`plotly.js-basic-dist-min`, `plotly.js-locales`, `@tanstack/react-virtual`, `numeral`, `marked`, `dompurify`).
