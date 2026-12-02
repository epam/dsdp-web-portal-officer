import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { DYNAMIC_DATE_RANGES, DYNAMIC_DATES } from 'utils/dynamicDates';

const LOCALES_DIR = path.resolve(__dirname, '../../../public/locales');

type Bundle = Record<string, unknown>;

const flattenKeys = (bundle: Bundle, prefix = ''): string[] => Object.entries(bundle).flatMap(([key, value]) => {
  const fullKey = prefix ? `${prefix}.${key}` : key;
  return value && typeof value === 'object' && !Array.isArray(value)
    ? flattenKeys(value as Bundle, fullKey)
    : [fullKey];
});

const locales = fs.readdirSync(LOCALES_DIR)
  .filter((file) => file.endsWith('.json'))
  .map((file) => ({
    name: file,
    keys: flattenKeys(JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, file), 'utf8'))).sort(),
  }));

describe('locale bundles', () => {
  it('should contain the base locale', () => {
    expect(locales.map(({ name }) => name)).toContain('en.json');
  });

  it('should have the same set of keys in every locale', () => {
    const base = locales.find(({ name }) => name === 'en.json');
    locales.forEach(({ name, keys }) => {
      expect({ name, keys }).toEqual({ name, keys: base?.keys });
    });
  });

  it('should contain the keys of the dashboards feature', () => {
    const base = locales.find(({ name }) => name === 'en.json')?.keys || [];
    const required = [
      'domains.appSections.dashboards.title',
      'domains.appSections.dashboards.description',
      'pages.dashboardList.title',
      'pages.dashboardList.empty',
      'pages.dashboard.unsupportedVisualization',
      'pages.dashboard.retrievedAt',
      'pages.dashboard.exportCsv',
      'pages.dashboard.exportXlsx',
      'pages.dashboard.languageFallback',
      ...[...Object.keys(DYNAMIC_DATES), ...Object.keys(DYNAMIC_DATE_RANGES)]
        .map((value) => `pages.dashboard.dynamicDates.${value}`),
      // the legacy Reports keys stay while the feature flag can be off
      'domains.appSections.report.title',
      'pages.reportsList.title',
    ];
    expect(required.filter((key) => !base.includes(key))).toEqual([]);
  });
});
