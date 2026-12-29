import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { LOCALE_CONTENT, type LocaleBundle } from './content';
import { detectLocaleFromPath, type PublishedLocale } from './routes';

export type Language = PublishedLocale;

type I18nValue = {
  language: PublishedLocale;
  bundle: LocaleBundle;
  names: Record<PublishedLocale, string>;
};

const languageNames: Record<PublishedLocale, string> = {
  en: 'English',
  fr: 'Français',
};

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  locale,
  children,
}: {
  locale?: PublishedLocale;
  children: ReactNode;
}) {
  const activeLocale: PublishedLocale =
    locale ?? (typeof window !== 'undefined' ? detectLocaleFromPath(window.location.pathname) : 'en');

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = activeLocale;
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('inboxblink-language', activeLocale);
      } catch {
        // ignore storage errors
      }
    }
  }, [activeLocale]);

  const value = useMemo<I18nValue>(
    () => ({
      language: activeLocale,
      bundle: LOCALE_CONTENT[activeLocale],
      names: languageNames,
    }),
    [activeLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}
