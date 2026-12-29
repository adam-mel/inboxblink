import { renderToString } from 'react-dom/server';
import { AppContent } from './App';
import { LOCALE_CONTENT } from './lib/content';
import {
  ALL_PAGE_SLUGS,
  getAlternateLinks,
  localizedPath,
  localizedUrl,
  PUBLISHED_LOCALES,
  SITE_ORIGIN,
  type PageSlug,
  type PublishedLocale,
} from './lib/routes';

export { ALL_PAGE_SLUGS, getAlternateLinks, localizedPath, localizedUrl, PUBLISHED_LOCALES, SITE_ORIGIN };

function escapeAttr(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildHeadHtml(locale: PublishedLocale, slug: PageSlug | '404') {
  const bundle = LOCALE_CONTENT[locale];
  if (slug === '404') {
    return [
      `<title>${escapeAttr(bundle.notFound.title)}</title>`,
      `<meta name="description" content="${escapeAttr(bundle.notFound.body)}" />`,
      `<meta name="robots" content="noindex, nofollow" />`,
      `<meta property="og:title" content="${escapeAttr(bundle.notFound.title)}" />`,
      `<meta property="og:description" content="${escapeAttr(bundle.notFound.body)}" />`,
    ].join('\n    ');
  }

  const isHome = slug === '';
  const title = isHome ? bundle.home.metaTitle : bundle.pages[slug].title;
  const description = isHome ? bundle.home.metaDescription : bundle.pages[slug].description;
  const canonical = localizedUrl(locale, slug);
  const alternates = getAlternateLinks(slug)
    .map((alt) => `<link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />`)
    .join('\n    ');

  const schemas: object[] = [];
  if (isHome) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'InboxBlink',
      url: canonical,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      inLanguage: locale,
      description,
    });
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'InboxBlink',
      url: SITE_ORIGIN,
      inLanguage: locale,
    });
  }

  const faqList = isHome ? bundle.pages.faq.faqs : bundle.pages[slug].faqs;
  if (faqList && faqList.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqList.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  const jsonLd = schemas
    .map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`)
    .join('\n    ');

  return [
    `<title>${escapeAttr(title)}</title>`,
    `<meta name="description" content="${escapeAttr(description)}" />`,
    `<meta name="robots" content="index, follow" />`,
    `<link rel="canonical" href="${canonical}" />`,
    alternates,
    `<meta property="og:locale" content="${bundle.ogLocale}" />`,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
    jsonLd,
  ]
    .filter(Boolean)
    .join('\n    ');
}

export function renderRoute(pathname: string): string {
  return renderToString(<AppContent ssrPath={pathname} />);
}
