import Plotly from 'plotly.js-basic-dist-min';

// Plotly locales (axis dates, number separators, tooltips) for the portal languages.
// Each locale is a separate small chunk, loaded only when the language is used. `en` is built into Plotly.
const LOCALE_LOADERS: Record<string, () => Promise<{ default: { name: string } }>> = {
  az: () => import('plotly.js-locales/az'),
  ru: () => import('plotly.js-locales/ru'),
  uk: () => import('plotly.js-locales/uk'),
};

const registered = new Set<string>(['en']);

/** Registers the Plotly locale for the language and resolves with the locale name to pass as `config.locale`. */
export async function loadPlotlyLocale(language: string): Promise<string> {
  const lang = (language || 'en').toLowerCase();
  if (registered.has(lang)) {
    return lang;
  }
  const loader = LOCALE_LOADERS[lang];
  if (!loader) {
    return 'en';
  }
  try {
    const module = await loader();
    Plotly.register(module.default);
    registered.add(lang);
    return lang;
  } catch {
    return 'en';
  }
}
