import {
  describe, it, expect, afterEach,
} from 'vitest';
import { isDashboardsEnabled } from '../features';

describe('isDashboardsEnabled', () => {
  const originalEnv = global.ENVIRONMENT_VARIABLES;

  afterEach(() => {
    global.ENVIRONMENT_VARIABLES = originalEnv;
  });

  it('should be disabled when the key is absent', () => {
    const { dashboardsEnabled, ...env } = originalEnv;
    global.ENVIRONMENT_VARIABLES = env as typeof originalEnv;
    expect(dashboardsEnabled).toBeUndefined();
    expect(isDashboardsEnabled()).toBe(false);
  });

  it.each([
    ['empty string', ''],
    ['false', 'false'],
    ['TRUE (case differs)', 'TRUE'],
    ['1', '1'],
    ['yes', 'yes'],
    ['true with spaces', ' true '],
  ])('should be disabled for %s', (_name, value) => {
    global.ENVIRONMENT_VARIABLES = { ...originalEnv, dashboardsEnabled: value };
    expect(isDashboardsEnabled()).toBe(false);
  });

  it('should be enabled only for the string "true"', () => {
    global.ENVIRONMENT_VARIABLES = { ...originalEnv, dashboardsEnabled: 'true' };
    expect(isDashboardsEnabled()).toBe(true);
  });
});
