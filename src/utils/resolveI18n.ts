import { I18nValue } from '#shared/types/common';
import i18n from 'localization';

// Error props from #shared may hold translation keys or { key, params } values.
// Officer API message keys are not guaranteed to have translations: unknown keys resolve
// to undefined so callers fall back to their defaults, and plain (already translated)
// strings are returned as is.
export const resolveI18nField = (
  field: string | I18nValue | undefined,
): string | undefined => {
  if (!field) return undefined;
  if (typeof field === 'string') return i18n.exists(field) ? i18n.t(field) : field;
  return i18n.exists(field.key) ? i18n.t(field.key, field.params) : undefined;
};
