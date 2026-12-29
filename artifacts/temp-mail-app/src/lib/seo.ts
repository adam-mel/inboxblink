import { useEffect } from 'react';
import { getAlternateLinks, localizedUrl, type PageSlug, type PublishedLocale } from './routes';

type PageMetaOptions = {
  title: string;
  description: string;
  locale: PublishedLocale;
  slug?: PageSlug;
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

function setHreflangs(slug: PageSlug | null) {
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  if (slug === null) return;
  for (const alt of getAlternateLinks(slug)) {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', alt.hreflang);
    link.setAttribute('href', alt.href);
    document.head.appendChild(link);
  }
}

export function usePageMeta({ title, description, locale, slug, noindex = false }: PageMetaOptions) {
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    const canonicalUrl = !noindex && slug !== undefined ? localizedUrl(locale, slug) : null;
    setCanonical(canonicalUrl);
    setHreflangs(!noindex && slug !== undefined ? slug : null);

    upsertMeta('property', 'og:locale', locale === 'fr' ? 'fr_FR' : 'en_US');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    if (canonicalUrl) {
      upsertMeta('property', 'og:url', canonicalUrl);
    }
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
  }, [title, description, locale, slug, noindex]);
}
