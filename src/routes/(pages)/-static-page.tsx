import type { ComponentType } from 'react';
import { notFound, useLoaderData } from '@tanstack/react-router';

import { envConfigs } from '@/config';
import { m } from '@/paraglide/messages.js';
import {
  baseLocale,
  getLocale,
  locales,
  localizeUrl,
} from '@/paraglide/runtime.js';
import { RelatedPslGuides } from '@/blocks/related-psl-guides';

type PageMeta = {
  title: string;
  description: string;
  updated_at: string;
  heading?: string;
  eyebrow?: string;
};

type PageModule = {
  default: ComponentType;
  meta: PageMeta;
};

// Eagerly bundle the static content pages (small legal/info MDX files).
// Keys are absolute from the project root.
const pages = import.meta.glob<PageModule>('/src/content/pages/*.mdx', {
  eager: true,
});

function loadPage(slug: string, locale: string): PageModule | null {
  return (
    pages[`/src/content/pages/${slug}.${locale}.mdx`] ??
    pages[`/src/content/pages/${slug}.${baseLocale}.mdx`] ??
    null
  );
}

type LoaderData = { meta: PageMeta; slug: string; locale: string };

const PSL_GUIDES = new Set([
  'psl-scale',
  'psl-rating',
  'psl-score',
  'psl-test',
  'psl-calculator',
  'psl-scale-woman',
]);

// Shared route options for static MDX pages. Each page gets its own
// explicit route file (e.g. privacy-policy.tsx) so static segments
// always outrank dynamic ones — add a new page by creating the MDX
// content plus a thin route file using this factory.
export function staticPageRouteOptions(slug: string) {
  return {
    loader: (): LoaderData => {
      const locale = getLocale();
      const page = loadPage(slug, locale);
      if (!page) throw notFound();
      return { meta: page.meta, slug, locale };
    },
    head: ({ loaderData }: { loaderData?: LoaderData }) => {
      if (!loaderData) return {};
      const { meta, locale } = loaderData;
      const canonical = localizeUrl(`${envConfigs.app_url}/${slug}`, {
        locale: locale as ReturnType<typeof getLocale>,
      }).href;
      const home = localizeUrl(`${envConfigs.app_url}/`, {
        locale: locale as ReturnType<typeof getLocale>,
      }).href;
      const headline = meta.heading ?? meta.title;
      return {
        meta: [
          { title: meta.title },
          { name: 'description', content: meta.description },
          { property: 'og:title', content: meta.title },
          { property: 'og:description', content: meta.description },
          { property: 'og:type', content: 'article' },
          { property: 'og:site_name', content: envConfigs.app_name },
          { property: 'og:url', content: canonical },
          { property: 'article:modified_time', content: meta.updated_at },
          {
            property: 'og:image',
            content: `${envConfigs.app_url}/og-image.png`,
          },
          { property: 'og:image:width', content: '1200' },
          { property: 'og:image:height', content: '630' },
          { name: 'twitter:card', content: 'summary_large_image' },
          { name: 'twitter:title', content: meta.title },
          { name: 'twitter:description', content: meta.description },
          {
            name: 'twitter:image',
            content: `${envConfigs.app_url}/og-image.png`,
          },
          {
            'script:ld+json': {
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Article',
                  headline,
                  description: meta.description,
                  dateModified: meta.updated_at,
                  mainEntityOfPage: canonical,
                  author: {
                    '@type': 'Organization',
                    name: envConfigs.app_name,
                    url: envConfigs.app_url,
                  },
                  publisher: {
                    '@type': 'Organization',
                    name: envConfigs.app_name,
                    url: envConfigs.app_url,
                    logo: {
                      '@type': 'ImageObject',
                      url: `${envConfigs.app_url}/logo.svg`,
                    },
                  },
                },
                {
                  '@type': 'BreadcrumbList',
                  itemListElement: [
                    {
                      '@type': 'ListItem',
                      position: 1,
                      name: envConfigs.app_name,
                      item: home,
                    },
                    {
                      '@type': 'ListItem',
                      position: 2,
                      name: headline,
                      item: canonical,
                    },
                  ],
                },
              ],
            },
          },
        ],
        links: [
          { rel: 'canonical', href: canonical },
          ...locales.map((loc) => ({
            rel: 'alternate',
            hrefLang: loc,
            href: localizeUrl(`${envConfigs.app_url}/${slug}`, {
              locale: loc,
            }).href,
          })),
          {
            rel: 'alternate',
            hrefLang: 'x-default',
            href: localizeUrl(`${envConfigs.app_url}/${slug}`, {
              locale: baseLocale,
            }).href,
          },
        ],
      };
    },
    component: StaticPage,
  };
}

function StaticPage() {
  const { meta, slug, locale } = useLoaderData({
    strict: false,
  }) as LoaderData;

  const page = loadPage(slug, locale)!;
  const Content = page.default;

  return (
    <article>
      <header className="border-border mb-6 border-b pb-5">
        {meta.eyebrow ? (
          <p className="text-primary mb-3 text-xs font-extrabold tracking-[0.14em] uppercase">
            {meta.eyebrow}
          </p>
        ) : null}
        <h1 className="text-foreground text-3xl font-semibold tracking-tight md:text-4xl">
          {meta.heading ?? meta.title}
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">{meta.description}</p>
        <p className="text-muted-foreground mt-2 text-xs">
          {m['common.pages.last_updated']()}: {meta.updated_at}
        </p>
      </header>
      <div className="text-foreground/90 text-[15px] leading-7">
        <Content />
      </div>
      {PSL_GUIDES.has(slug) ? <RelatedPslGuides current={slug} /> : null}
    </article>
  );
}
