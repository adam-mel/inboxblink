import { useEffect } from 'react';

const SITE_ORIGIN = 'https://inboxblink.email';

type PageMetaOptions = {
  title: string;
  description: string;
  canonicalPath?: string;
  noindex?: boolean;
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonical(url: string | null) {
  const existing = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!url) {
    existing?.remove();
    return;
  }
  const link = existing ?? document.createElement('link');
  link.setAttribute('rel', 'canonical');
  link.setAttribute('href', url);
  if (!existing) {
    document.head.appendChild(link);
  }
}

export function usePageMeta({ title, description, canonicalPath, noindex = false }: PageMetaOptions) {
  useEffect(() => {
    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    const canonicalUrl = !noindex && canonicalPath ? `${SITE_ORIGIN}${canonicalPath}` : null;
    setCanonical(canonicalUrl);

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    if (canonicalUrl) {
      upsertMeta('property', 'og:url', canonicalUrl);
    }
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
  }, [title, description, canonicalPath, noindex]);
}
