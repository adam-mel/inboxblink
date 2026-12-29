import { useEffect, useRef, useState } from 'react';
import { useConsent } from '@/lib/consent';
import { useI18n } from '@/lib/i18n';

export type AdPlacement = 'home-banner' | 'inbox-banner' | 'home-native' | 'inbox-native';

const ADS_ENABLED = import.meta.env.VITE_ENABLE_ADS !== 'false';
const POP_SESSION_KEY = 'inboxblink-popunder-shown';
const POP_DELAY_MS = 5000;

const NATIVE_BANNER = {
  containerId: 'container-e23722386504694ff33de31f803e9c8f',
  scriptSrc: 'https://bauval.org/21/e23722386504694ff33de31f803e9c8f',
};

const SOCIAL_BAR_SRC = 'https://bauval.org/14/795e9ea90d0a1c36473ff1e884f14eba';

const BANNER_728X90 = {
  key: '21e30cee5152a3b7f139b92afcef54bc',
  width: 728,
  height: 90,
  scriptSrc: 'https://bauval.org/22/21e30cee5152a3b7f139b92afcef54bc',
};

const BANNER_300X250 = {
  key: 'b8097138c5aac6d718e646ccfdbee05b',
  width: 300,
  height: 250,
  scriptSrc: 'https://bauval.org/22/b8097138c5aac6d718e646ccfdbee05b',
};

const POPADS_SITE_CONFIG_KEY = 'ff1aaa686127faf7b52f812534845d88';
const POPADS_SOURCES = [
  'd3d3LmNkbjRhZHMuY29tL21qcXVlcnkucmF0ZXlvLm1pbi5jc3M=',
  'ZDNnNW92Zm5nanc5YncuY2xvdWRmcm9udC5uZXQvQS9taW50ZXJwb2xhdGUubWluLmpz',
];

function buildBannerSrcDoc(banner: { key: string; width: number; height: number; scriptSrc: string }) {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <style>html,body{margin:0;padding:0;overflow:hidden;display:flex;align-items:center;justify-content:center;background:transparent;}</style>
  </head>
  <body>
    <script>
      atOptions = {
        'key' : '${banner.key}',
        'format' : 'iframe',
        'height' : ${banner.height},
        'width' : ${banner.width},
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="${banner.scriptSrc}"></script>
  </body>
</html>`;
}

function useIsDesktop(breakpoint = 768) {
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${breakpoint}px)`);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpoint]);

  return isDesktop;
}

/**
 * Loads global non-essential ad scripts (Adsterra Social Bar + PopAds popunder)
 * ONLY after explicit cookie consent. Pop-unders are delayed, capped at once
 * per browser session, and NEVER triggered on private /inbox/ reading pages.
 */
export function GlobalAdScripts({ isInboxPage }: { isInboxPage: boolean }) {
  const { consent } = useConsent();

  useEffect(() => {
    if (!ADS_ENABLED || !consent.decided || !consent.ads) return;

    const existingSocial = document.getElementById('inboxblink-social-bar');
    if (!existingSocial) {
      const social = document.createElement('script');
      social.id = 'inboxblink-social-bar';
      social.async = true;
      social.setAttribute('data-cfasync', 'false');
      social.src = SOCIAL_BAR_SRC;
      document.body.appendChild(social);
    }

    return () => {
      // Remove script element if consent is revoked later
    };
  }, [consent.decided, consent.ads]);

  useEffect(() => {
    if (!ADS_ENABLED || !consent.decided || !consent.ads || isInboxPage) return;

    try {
      if (window.sessionStorage.getItem(POP_SESSION_KEY) === '1') return;
    } catch {
      return;
    }

    const timer = window.setTimeout(() => {
      try {
        if (window.sessionStorage.getItem(POP_SESSION_KEY) === '1') return;
        window.sessionStorage.setItem(POP_SESSION_KEY, '1');
      } catch {
        return;
      }

      const w = window as unknown as Record<string, unknown>;
      if (w[POPADS_SITE_CONFIG_KEY]) return;

      const config = [
        ['siteId', 326 - 453 - 426 - 313 + 392 + 5332359],
        ['minBid', 0],
        ['popundersPerIP', '1'],
        ['delayBetween', 3600],
        ['default', false],
        ['defaultPerDay', 1],
        ['topmostLayer', 'auto'],
      ];
      try {
        Object.freeze(config);
        w[POPADS_SITE_CONFIG_KEY] = config;
      } catch {
        // ignore
      }

      let idx = -1;
      let timeoutId: number | undefined;
      const loadNext = () => {
        if (timeoutId) window.clearTimeout(timeoutId);
        idx += 1;
        if (POPADS_SOURCES[idx]) {
          const script = document.createElement('script');
          script.type = 'text/javascript';
          script.async = true;
          script.crossOrigin = 'anonymous';
          script.setAttribute('data-cfasync', 'false');
          script.src = 'https://' + atob(POPADS_SOURCES[idx]);
          script.onerror = loadNext;
          script.onload = () => {
            if (timeoutId) window.clearTimeout(timeoutId);
            const loadedKey =
              POPADS_SITE_CONFIG_KEY.slice(0, 16) + POPADS_SITE_CONFIG_KEY.slice(0, 16);
            if (!w[loadedKey]) loadNext();
          };
          timeoutId = window.setTimeout(loadNext, 5000);
          document.head.appendChild(script);
        }
      };
      loadNext();
    }, POP_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [consent.decided, consent.ads, isInboxPage]);

  useEffect(() => {
    if (consent.decided && !consent.ads) {
      document.getElementById('inboxblink-social-bar')?.remove();
    }
  }, [consent.decided, consent.ads]);

  return null;
}

function NativeBannerSlot({
  placement,
  label,
  className = '',
}: {
  placement: AdPlacement;
  label: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setHasError(false);
    container.innerHTML = '';

    const target = document.createElement('div');
    target.id = NATIVE_BANNER.containerId;
    container.appendChild(target);

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = NATIVE_BANNER.scriptSrc;
    script.onerror = () => setHasError(true);
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [placement]);

  if (hasError) return null;

  return (
    <aside
      aria-label={label}
      className={`mx-auto my-6 flex w-full max-w-[1240px] flex-col items-center justify-center overflow-hidden ${className}`}
      data-ad-placement={placement}
    >
      <span className="mb-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground))]">
        {label}
      </span>
      <div ref={containerRef} className="w-full" />
    </aside>
  );
}

function ResponsiveBannerSlot({
  placement,
  label,
  className = '',
}: {
  placement: AdPlacement;
  label: string;
  className?: string;
}) {
  const isDesktop = useIsDesktop(768);
  const [failed, setFailed] = useState(false);
  const banner = isDesktop ? BANNER_728X90 : BANNER_300X250;

  if (failed) return null;

  return (
    <aside
      aria-label={label}
      className={`mx-auto my-6 flex w-full flex-col items-center justify-center overflow-hidden ${className}`}
      data-ad-placement={placement}
    >
      <span className="mb-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[hsl(var(--muted-foreground))]">
        {label}
      </span>
      <iframe
        key={banner.key}
        title={label}
        srcDoc={buildBannerSrcDoc(banner)}
        width={banner.width}
        height={banner.height}
        scrolling="no"
        frameBorder={0}
        onError={() => setFailed(true)}
        style={{ border: 0, width: banner.width, height: banner.height, maxWidth: '100%' }}
        loading="lazy"
      />
    </aside>
  );
}

export function AdSlot({
  placement,
  className = '',
}: {
  placement: AdPlacement;
  className?: string;
}) {
  const { consent } = useConsent();
  const { bundle } = useI18n();

  if (!ADS_ENABLED || !consent.decided || !consent.ads) {
    return null;
  }

  const label = bundle.home.sponsoredLabel;

  if (placement === 'home-native' || placement === 'inbox-native') {
    return <NativeBannerSlot placement={placement} label={label} className={className} />;
  }

  return <ResponsiveBannerSlot placement={placement} label={label} className={className} />;
}
