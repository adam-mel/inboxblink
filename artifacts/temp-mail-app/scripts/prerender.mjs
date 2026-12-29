import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');
const distPublic = path.join(appRoot, 'dist', 'public');
const ssrEntry = path.join(appRoot, 'dist', 'server', 'entry-server.js');

const {
  ALL_PAGE_SLUGS,
  PUBLISHED_LOCALES,
  SITE_ORIGIN,
  buildHeadHtml,
  getAlternateLinks,
  localizedPath,
  localizedUrl,
  renderRoute,
} = await import(`file:///${ssrEntry.replace(/\\/g, '/')}`);

const templatePath = path.join(distPublic, 'index.html');
const template = fs.readFileSync(templatePath, 'utf8');

function writeHtml(relFilePath, html) {
  const fullPath = path.join(distPublic, relFilePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, html, 'utf8');
}

let count = 0;

for (const locale of PUBLISHED_LOCALES) {
  for (const slug of ALL_PAGE_SLUGS) {
    const routePath = localizedPath(locale, slug);
    const appHtml = renderRoute(routePath);
    const headHtml = buildHeadHtml(locale, slug);

    const pageHtml = template
      .replace('<html lang="en">', `<html lang="${locale}">`)
      .replace(
        /<title>[^<]*<\/title>\s*<meta name="description"[^>]*\/>\s*<meta name="robots"[^>]*\/>/,
        '',
      )
      .replace('<!--PRERENDER_HEAD-->', headHtml)
      .replace('<!--PRERENDER_APP-->', appHtml);

    const outFile = slug ? path.join(locale, slug, 'index.html') : path.join(locale, 'index.html');
    writeHtml(outFile, pageHtml);
    count += 1;
  }
}

// Custom 404 page (EN fallback)
const notFoundAppHtml = renderRoute('/this-page-does-not-exist');
const notFoundHeadHtml = buildHeadHtml('en', '404');
const notFoundHtml = template
  .replace(
    /<title>[^<]*<\/title>\s*<meta name="description"[^>]*\/>\s*<meta name="robots"[^>]*\/>/,
    '',
  )
  .replace('<!--PRERENDER_HEAD-->', notFoundHeadHtml)
  .replace('<!--PRERENDER_APP-->', notFoundAppHtml);
writeHtml('404.html', notFoundHtml);

// Root index.html kept clean for /inbox/* SPA fallback (marked noindex so fallback never indexes)
const spaFallbackHtml = template
  .replace(
    '<meta name="robots" content="index, follow" />',
    '<meta name="robots" content="noindex, nofollow" />',
  )
  .replace('<!--PRERENDER_HEAD-->', '')
  .replace('<!--PRERENDER_APP-->', '');
writeHtml('index.html', spaFallbackHtml);

// Generate sitemap.xml containing ONLY indexable localized URLs with reciprocal hreflang
const urlEntries = [];
for (const slug of ALL_PAGE_SLUGS) {
  const alternates = getAlternateLinks(slug)
    .map(
      (alt) =>
        `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />`,
    )
    .join('\n');
  const priority = slug === '' ? '1.0' : slug.startsWith('guides/') ? '0.6' : '0.7';
  const changefreq = slug === '' ? 'weekly' : 'monthly';

  for (const locale of PUBLISHED_LOCALES) {
    urlEntries.push(
      [
        '  <url>',
        `    <loc>${localizedUrl(locale, slug)}</loc>`,
        alternates,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n'),
    );
  }
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...urlEntries,
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(path.join(distPublic, 'sitemap.xml'), sitemap, 'utf8');

console.log(
  `Prerendered ${count} localized EN/FR pages + 404.html + sitemap.xml (${urlEntries.length} URLs) for ${SITE_ORIGIN}.`,
);
