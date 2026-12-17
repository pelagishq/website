import { getRequestConfig } from 'next-intl/server';
import { i18n, type Locale } from './i18n';

const messages: Record<Locale, () => Promise<{ default: Record<string, unknown> }>> = {
  tr: () => import('../../translations/tr.json'),
  en: () => import('../../translations/en.json'),
  de: () => import('../../translations/de.json'),
  fr: () => import('../../translations/fr.json'),
  es: () => import('../../translations/es.json'),
  it: () => import('../../translations/it.json'),
  pt: () => import('../../translations/pt.json'),
  nl: () => import('../../translations/nl.json'),
  ru: () => import('../../translations/ru.json'),
};

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !i18n.locales.includes(locale as Locale)) {
    locale = i18n.defaultLocale;
  }

  return {
    locale,
    messages: (await messages[locale as Locale]()).default
  };
});