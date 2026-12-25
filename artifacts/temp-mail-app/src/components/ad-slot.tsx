import { useEffect, useRef, useState } from 'react';

export type AdPlacement = 'home-banner' | 'inbox-banner' | 'home-native' | 'inbox-native';

const ADS_ENABLED = import.meta.env.VITE_ENABLE_ADS !== 'false';

const NATIVE_BANNER = {
  containerId: 'container-e23722386504694ff33de31f803e9c8f',
  scriptSrc: 'https://bauval.org/21/e23722386504694ff33de31f803e9c8f',
};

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
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= breakpoint : true,
  );

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${breakpoint}px)`);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpoint]);

  return isDesktop;
}

function NativeBannerSlot({ placement, className = '' }: { placement: AdPlacement; className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = '';

    const target = document.createElement('div');
    target.id = NATIVE_BANNER.containerId;
    container.appendChild(target);

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = NATIVE_BANNER.scriptSrc;
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [placement]);

  return (
    <aside
      aria-label="Sponsored advertisement"
      className={`mx-auto my-6 flex w-full max-w-[1240px] flex-col items-center justify-center overflow-hidden ${className}`}
      data-ad-placement={placement}
    >
      <div ref={containerRef} className="w-full" />
    </aside>
  );
}

function ResponsiveBannerSlot({ placement, className = '' }: { placement: AdPlacement; className?: string }) {
  const isDesktop = useIsDesktop(768);
  const banner = isDesktop ? BANNER_728X90 : BANNER_300X250;

  return (
    <aside
      aria-label="Sponsored advertisement"
      className={`mx-auto my-5 flex w-full items-center justify-center overflow-hidden ${className}`}
      data-ad-placement={placement}
    >
      <iframe
        key={banner.key}
        title="Advertisement"
        srcDoc={buildBannerSrcDoc(banner)}
        width={banner.width}
        height={banner.height}
        scrolling="no"
        frameBorder={0}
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
  if (!ADS_ENABLED) {
    return null;
  }

  if (placement === 'home-native' || placement === 'inbox-native') {
    return <NativeBannerSlot placement={placement} className={className} />;
  }

  return <ResponsiveBannerSlot placement={placement} className={className} />;
}
