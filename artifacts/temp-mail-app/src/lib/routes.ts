export const SITE_ORIGIN = 'https://inboxblink.email';

export type PublishedLocale = 'en' | 'fr';

export const PUBLISHED_LOCALES: PublishedLocale[] = ['en', 'fr'];
export const DEFAULT_LOCALE: PublishedLocale = 'en';

export type PageSlug =
  | ''
  | 'about'
  | 'how-it-works'
  | 'faq'
  | 'privacy'
  | 'terms'
  | 'contact'
  | 'guides/avoid-spam'
  | 'guides/protect-primary-email'
  | 'guides/how-temp-email-works';

export const ALL_PAGE_SLUGS: PageSlug[] = [
  '',
  'about',
  'how-it-works',
  'faq',
  'privacy',
  'terms',
  'contact',
  'guides/avoid-spam',
  'guides/protect-primary-email',
  'guides/how-temp-email-works',
];

export function localizedPath(locale: PublishedLocale, slug: PageSlug = ''): string {
  return slug ? `/${locale}/${slug}/` : `/${locale}/`;
}

export function localizedUrl(locale: PublishedLocale, slug: PageSlug = ''): string {
  return `${SITE_ORIGIN}${localizedPath(locale, slug)}`;
}

export function getAlternateLinks(slug: PageSlug) {
  return [
    { hreflang: 'en', href: localizedUrl('en', slug) },
    { hreflang: 'fr', href: localizedUrl('fr', slug) },
    { hreflang: 'x-default', href: localizedUrl(DEFAULT_LOCALE, slug) },
  ];
}

export function detectLocaleFromPath(pathname: string): PublishedLocale {
  if (pathname === '/fr' || pathname.startsWith('/fr/')) return 'fr';
  return 'en';
}

export function extractSlugFromPath(pathname: string): PageSlug | null {
  const normalized = pathname.replace(/^\/+|\/+$/g, '');
  if (!normalized || normalized === 'en' || normalized === 'fr') return '';
  const withoutLocale = normalized.replace(/^(en|fr)\//, '');
  if ((ALL_PAGE_SLUGS as string[]).includes(withoutLocale)) {
    return withoutLocale as PageSlug;
  }
  return null;
}

export function switchLocalePath(pathname: string, targetLocale: PublishedLocale): string {
  const slug = extractSlugFromPath(pathname);
  if (slug !== null) {
    return localizedPath(targetLocale, slug);
  }
  return localizedPath(targetLocale, '');
}
