import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type ConsentState = {
  decided: boolean;
  ads: boolean;
  updatedAt: string | null;
};

const STORAGE_KEY = 'inboxblink-consent-v1';

const DEFAULT_CONSENT: ConsentState = {
  decided: false,
  ads: false,
  updatedAt: null,
};

function readStoredConsent(): ConsentState {
  if (typeof window === 'undefined') return DEFAULT_CONSENT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONSENT;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    if (typeof parsed.decided === 'boolean' && typeof parsed.ads === 'boolean') {
      return {
        decided: parsed.decided,
        ads: parsed.ads,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
      };
    }
  } catch {
    return DEFAULT_CONSENT;
  }
  return DEFAULT_CONSENT;
}

type ConsentContextValue = {
  consent: ConsentState;
  preferencesOpen: boolean;
  openPreferences: () => void;
  closePreferences: () => void;
  acceptAll: () => void;
  rejectAll: () => void;
  savePreferences: (ads: boolean) => void;
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<ConsentState>(DEFAULT_CONSENT);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    setConsent(readStoredConsent());
  }, []);

  const persist = (ads: boolean) => {
    const next: ConsentState = {
      decided: true,
      ads,
      updatedAt: new Date().toISOString(),
    };
    setConsent(next);
    setPreferencesOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  };

  const value = useMemo<ConsentContextValue>(
    () => ({
      consent,
      preferencesOpen,
      openPreferences: () => setPreferencesOpen(true),
      closePreferences: () => setPreferencesOpen(false),
      acceptAll: () => persist(true),
      rejectAll: () => persist(false),
      savePreferences: (ads: boolean) => persist(ads),
    }),
    [consent, preferencesOpen],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent() {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error('useConsent must be used inside ConsentProvider');
  return ctx;
}
