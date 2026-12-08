import { useEffect, useRef } from 'react';

export type AdPlacement = 'home-banner' | 'inbox-banner';

type AdSlotConfig = {
  scriptSrc?: string;
  attributes?: Record<string, string>;
};

// Advertising remains disabled by default until real, approved publisher codes
// are configured and VITE_ENABLE_ADS is explicitly set to "true".
const ADS_ENABLED = import.meta.env.VITE_ENABLE_ADS === 'true';

const AD_SLOT_CONFIG: Record<AdPlacement, AdSlotConfig> = {
  'home-banner': {},
  'inbox-banner': {},
};

export function AdSlot({
  placement,
  className = '',
}: {
  placement: AdPlacement;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const config = AD_SLOT_CONFIG[placement];

  useEffect(() => {
    if (!ADS_ENABLED || !config.scriptSrc) return;
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = '';
    const script = document.createElement('script');
    script.src = config.scriptSrc;
    script.async = true;
    if (config.attributes) {
      for (const [key, value] of Object.entries(config.attributes)) {
        script.setAttribute(key, value);
      }
    }
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [placement, config.scriptSrc, config.attributes]);

  if (!ADS_ENABLED || !config.scriptSrc) {
    return null;
  }

  return (
    <aside
      aria-label="Sponsored advertisement"
      className={`mx-auto my-5 flex w-full max-w-[728px] items-center justify-center overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card)/.5)] min-h-[50px] sm:min-h-[90px] ${className}`}
      data-ad-placement={placement}
    >
      <div ref={containerRef} className="flex w-full items-center justify-center" />
    </aside>
  );
}
