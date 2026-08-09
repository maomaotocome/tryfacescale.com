import { createFileRoute } from '@tanstack/react-router';

import { envConfigs } from '@/config';
import { baseLocale, locales, localizeUrl } from '@/paraglide/runtime.js';

const ENTRIES = [
  {
    path: '',
    lastModified: '2026-08-10',
    changeFrequency: 'weekly',
    priority: 1,
  },
  {
    path: '/psl-rating',
    lastModified: '2026-08-10',
    changeFrequency: 'monthly',
    priority: 0.9,
  },
  {
    path: '/psl-score',
    lastModified: '2026-08-10',
    changeFrequency: 'monthly',
    priority: 0.9,
  },
  {
    path: '/psl-test',
    lastModified: '2026-08-10',
    changeFrequency: 'monthly',
    priority: 0.9,
  },
  {
    path: '/psl-calculator',
    lastModified: '2026-08-10',
    changeFrequency: 'monthly',
    priority: 0.9,
  },
  {
    path: '/psl-scale-woman',
    lastModified: '2026-08-10',
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: '/psl-scale',
    lastModified: '2026-08-10',
    changeFrequency: 'monthly',
    priority: 0.9,
  },
  {
    path: '/methodology',
    lastModified: '2026-08-10',
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: '/privacy',
    lastModified: '2026-08-10',
    changeFrequency: 'yearly',
    priority: 0.5,
  },
  {
    path: '/about',
    lastModified: '2026-08-10',
    changeFrequency: 'yearly',
    priority: 0.5,
  },
  {
    path: '/terms',
    lastModified: '2026-08-10',
    changeFrequency: 'yearly',
    priority: 0.4,
  },
] as const;

function urlFor(path: string, locale: string) {
  return localizeUrl(`${envConfigs.app_url}${path || '/'}`, {
    locale: locale as (typeof locales)[number],
  }).href;
}

function entryXml(
  entry: (typeof ENTRIES)[number],
  currentLocale: (typeof locales)[number]
) {
  const alternates = locales
    .map(
      (locale) =>
        `    <xhtml:link rel="alternate" hreflang="${locale}" href="${urlFor(entry.path, locale)}"/>`
    )
    .concat([
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlFor(entry.path, baseLocale)}"/>`,
    ])
    .join('\n');
  return [
    '  <url>',
    `    <loc>${urlFor(entry.path, currentLocale)}</loc>`,
    alternates,
    `    <lastmod>${entry.lastModified}</lastmod>`,
    `    <changefreq>${entry.changeFrequency}</changefreq>`,
    `    <priority>${entry.priority}</priority>`,
    '  </url>',
  ].join('\n');
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () => {
        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
          ...ENTRIES.flatMap((entry) =>
            locales.map((locale) => entryXml(entry, locale))
          ),
          '</urlset>',
          '',
        ].join('\n');
        return new Response(xml, {
          headers: { 'Content-Type': 'application/xml; charset=utf-8' },
        });
      },
    },
  },
});
