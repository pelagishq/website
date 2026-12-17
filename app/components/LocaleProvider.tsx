"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getCookie, setCookie } from "cookies-next/client";

import { i18n, type Locale } from "../i18n/i18n";

import tr from "../../translations/tr.json";
import en from "../../translations/en.json";
import de from "../../translations/de.json";
import fr from "../../translations/fr.json";
import es from "../../translations/es.json";
import it from "../../translations/it.json";
import pt from "../../translations/pt.json";
import nl from "../../translations/nl.json";
import ru from "../../translations/ru.json";

const LOCALE_COOKIE = "NEXT_LOCALE";

const messages: Record<Locale, typeof en> = {
  tr: tr as unknown as typeof en,
  en,
  de,
  fr,
  es,
  it,
  pt,
  nl,
  ru,
};

const LOCALE_BCP47: Record<Locale, string> = {
  tr: "tr-TR",
  en: "en-US",
  de: "de-DE",
  fr: "fr-FR",
  es: "es-ES",
  it: "it-IT",
  pt: "pt-PT",
  nl: "nl-NL",
  ru: "ru-RU",
};

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function useLocaleContext() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocaleContext must be used within LocaleProvider");
  return ctx;
}

type LocaleProviderProps = {
  children: React.ReactNode;
  defaultLocale?: Locale;
};

function LocaleProvider({ children, defaultLocale = i18n.defaultLocale }: LocaleProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = getCookie(LOCALE_COOKIE) as Locale | undefined;
    if (stored && i18n.locales.includes(stored)) {
      setLocaleState(stored);
    }
    setMounted(true);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    setCookie(LOCALE_COOKIE, next, { path: "/", maxAge: 60 * 60 * 24 * 365 });
    if (typeof document !== "undefined") {
      document.documentElement.lang = LOCALE_BCP47[next] ?? "en-US";
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.lang = LOCALE_BCP47[locale] ?? "en-US";
  }, [locale, mounted]);

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="Europe/Istanbul">
        {children}
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}

export default LocaleProvider
