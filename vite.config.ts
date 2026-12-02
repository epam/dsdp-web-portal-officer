import { coverageConfigDefaults, defineConfig } from 'vitest/config';

import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import { leafletGlobalPlugin } from '../../vite-plugins';

export default defineConfig({
  base: '/officer',
  plugins: [leafletGlobalPlugin, react(), svgr()],
  build: {
    outDir: 'build',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules\/(react|react-dom)\//,
              priority: 30,
            },
            {
              name: 'vendor-mui',
              test: /node_modules\/@material-ui\//,
              priority: 20,
            },
            {
              name: 'vendor-formio',
              test: /node_modules\/formiojs\//,
              priority: 19,
            },
            {
              // Dashboards: loaded only by the lazy dashboard chunks, never on the initial page load
              name: 'vendor-plotly',
              test: /node_modules\/plotly\.js-(basic-dist-min|locales)\//,
              priority: 25,
            },
            {
              name: 'vendor-dashboards',
              test: /node_modules\/(numeral|marked|@tanstack)\//,
              priority: 24,
            },
            {
              name: 'vendor-state',
              test: /node_modules\/(rxjs|reselect|redux|@reduxjs)\//,
              priority: 15,
            },
            {
              name: 'vendor',
              test: /node_modules\//,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  define: {
    global: 'window',
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    environmentOptions: {
      happyDOM: {
        url: 'http://localhost/officer'
      }
    },
    setupFiles: ['../shared/src/setupTests.jsx', './src/setupTests.jsx'],
    server: {
      deps: {
        inline: [
          'reapop',
          'react-transition-group',
          '@material-ui/core/styles',
          '@material-ui/core',
        ],
      },
    },
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/build/**', '**/storybook/**', '*.stories.tsx', '**/*.styles.ts', 'public/**', 'scripts/**', ...coverageConfigDefaults.exclude],
      reporter: ['lcovonly', 'text-summary']
    }
  },
  resolve: {
    tsconfigPaths: true,
    // This is still important for monorepos
    dedupe: ['react', 'react-dom', 'react-router'],
  },
  css: {
    lightningcss: {
      errorRecovery: true,
    },
    preprocessorOptions: {
      scss: {
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'mixed-decls', 'abs-percent'],
      },
    },
  },
});
