import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { X } from 'lucide-react';
import { useConsent } from '@/lib/consent';
import { useI18n } from '@/lib/i18n';
import { localizedPath } from '@/lib/routes';

export function CookieConsentBanner() {
  const { consent, preferencesOpen, openPreferences, closePreferences, acceptAll, rejectAll, savePreferences } =
    useConsent();
  const { bundle, language } = useI18n();
  const t = bundle.consent;
  const [adsChecked, setAdsChecked] = useState(consent.ads);

  useEffect(() => {
    setAdsChecked(consent.ads);
  }, [consent.ads, preferencesOpen]);

  const showBanner = !consent.decided && !preferencesOpen;

  return (
    <>
      {showBanner && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label={t.title}
          data-testid="cookie-consent-banner"
          className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-[hsl(var(--foreground))] bg-[hsl(var(--card))] p-4 shadow-2xl sm:p-5"
        >
          <div className="mx-auto flex max-w-[1240px] flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-bold text-[hsl(var(--foreground))]">{t.title}</p>
              <p className="mt-1 text-xs leading-5 text-[hsl(var(--muted-foreground))]">
                {t.body}{' '}
                <Link
                  href={localizedPath(language, 'privacy')}
                  className="underline underline-offset-2 hover:text-[hsl(var(--foreground))]"
                >
                  {t.privacyLink}
                </Link>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={rejectAll}
                data-testid="button-consent-reject"
                className="min-h-10 rounded-lg border-2 border-[hsl(var(--foreground))] bg-[hsl(var(--card))] px-4 text-xs font-bold text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]"
              >
                {t.reject}
              </button>
              <button
                type="button"
                onClick={acceptAll}
                data-testid="button-consent-accept"
                className="min-h-10 rounded-lg border-2 border-[hsl(var(--foreground))] bg-[hsl(var(--foreground))] px-4 text-xs font-bold text-[hsl(var(--background))] hover:opacity-90"
              >
                {t.accept}
              </button>
              <button
                type="button"
                onClick={openPreferences}
                data-testid="button-consent-preferences"
                className="min-h-10 rounded-lg border border-[hsl(var(--border))] px-3 text-xs font-semibold text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]"
              >
                {t.preferences}
              </button>
            </div>
          </div>
        </div>
      )}

      {preferencesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.preferences}
          data-testid="cookie-consent-modal"
          className="fixed inset-0 z-50 grid place-items-center bg-[hsl(var(--foreground)/.45)] px-5 py-6 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-xl border-2 border-[hsl(var(--foreground))] bg-[hsl(var(--card))] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-bold text-[hsl(var(--foreground))]">{t.title}</h2>
              <button
                type="button"
                onClick={closePreferences}
                aria-label={bundle.inbox.close}
                className="rounded-lg p-1.5 text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-lg border border-[hsl(var(--border))] p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-[hsl(var(--foreground))]">{t.essentialLabel}</span>
                  <input type="checkbox" checked disabled className="size-4" aria-label={t.essentialLabel} />
                </div>
                <p className="mt-1.5 text-xs leading-5 text-[hsl(var(--muted-foreground))]">{t.essentialDesc}</p>
              </div>

              <label className="block cursor-pointer rounded-lg border border-[hsl(var(--border))] p-4 hover:border-[hsl(var(--foreground)/.4)]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-[hsl(var(--foreground))]">{t.adsLabel}</span>
                  <input
                    type="checkbox"
                    checked={adsChecked}
                    onChange={(e) => setAdsChecked(e.target.checked)}
                    data-testid="checkbox-consent-ads"
                    className="size-4"
                  />
                </div>
                <p className="mt-1.5 text-xs leading-5 text-[hsl(var(--muted-foreground))]">{t.adsDesc}</p>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={rejectAll}
                className="min-h-10 rounded-lg border-2 border-[hsl(var(--foreground))] bg-[hsl(var(--card))] px-4 text-xs font-bold text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]"
              >
                {t.reject}
              </button>
              <button
                type="button"
                onClick={() => savePreferences(adsChecked)}
                data-testid="button-consent-save"
                className="min-h-10 rounded-lg border-2 border-[hsl(var(--foreground))] bg-[hsl(var(--foreground))] px-4 text-xs font-bold text-[hsl(var(--background))] hover:opacity-90"
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
