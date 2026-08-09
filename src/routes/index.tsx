import { createFileRoute } from '@tanstack/react-router';

import { envConfigs } from '@/config';
import { m } from '@/paraglide/messages.js';
import { getLocale, locales, localizeUrl } from '@/paraglide/runtime.js';
import { FaceScaleSections } from '@/blocks/facescale-sections';
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { Hero } from '@/blocks/hero';

function HomePage() {
  const locale = getLocale();
  const faqEntries = [
    {
      question: m['facescale.faq.accuracy.question'](),
      answer: m['facescale.faq.accuracy.answer'](),
    },
    {
      question: m['facescale.faq.privacy.question'](),
      answer: m['facescale.faq.privacy.answer'](),
    },
    {
      question: m['facescale.faq.psl.question'](),
      answer: m['facescale.faq.psl.answer'](),
    },
    {
      question: m['facescale.faq.photo.question'](),
      answer: m['facescale.faq.photo.answer'](),
    },
    {
      question: m['facescale.faq.meaning.question'](),
      answer: m['facescale.faq.meaning.answer'](),
    },
    {
      question: m['facescale.faq.definition.question'](),
      answer: m['facescale.faq.definition.answer'](),
    },
    {
      question: m['facescale.faq.chadlite.question'](),
      answer: m['facescale.faq.chadlite.answer'](),
    },
    {
      question: m['facescale.faq.high_tier_normie.question'](),
      answer: m['facescale.faq.high_tier_normie.answer'](),
    },
    {
      question: m['facescale.faq.safe.question'](),
      answer: m['facescale.faq.safe.answer'](),
    },
    {
      question: m['facescale.faq.real.question'](),
      answer: m['facescale.faq.real.answer'](),
    },
  ];
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${envConfigs.app_url}/#webapp`,
        name: envConfigs.app_name,
        url: envConfigs.app_url,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any modern web browser',
        browserRequirements: 'JavaScript and WebAssembly',
        description: m['facescale.meta.description'](),
        isAccessibleForFree: true,
        softwareVersion: 'facescale-v2.0 / psl-estimate-v1.0',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: [
          'Local in-browser photo processing',
          'Entertainment-oriented PSL estimate range',
          'Auditable 0–100 geometry score',
          'Inspectable normalized measurements and scoring parameters',
          'Facial proportion analysis',
          'Symmetry and balance breakdown',
          'Downloadable privacy-safe result card',
        ],
        inLanguage: locale,
        publisher: { '@id': `${envConfigs.app_url}/#organization` },
      },
      {
        '@type': 'WebSite',
        '@id': `${envConfigs.app_url}/#website`,
        url: envConfigs.app_url,
        name: envConfigs.app_name,
        alternateName: 'FaceScale',
        description: m['facescale.meta.description'](),
        inLanguage: locale,
        publisher: { '@id': `${envConfigs.app_url}/#organization` },
      },
      {
        '@type': 'Organization',
        '@id': `${envConfigs.app_url}/#organization`,
        name: envConfigs.app_name,
        url: envConfigs.app_url,
        email: envConfigs.contact_email,
        logo: {
          '@type': 'ImageObject',
          url: `${envConfigs.app_url}/logo.svg`,
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqEntries.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="bg-background text-foreground min-h-screen">
      <Header />
      <main>
        <Hero />
        <FaceScaleSections />
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />
    </div>
  );
}

export const Route = createFileRoute('/')({
  loader: () => ({ locale: getLocale() }),
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? 'en';
    const urlFor = (loc: string) =>
      localizeUrl(`${envConfigs.app_url}/`, { locale: loc as any }).href;
    const title = m['facescale.meta.title']({}, { locale: locale as any });
    const description = m['facescale.meta.description'](
      {},
      { locale: locale as any }
    );

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: envConfigs.app_name },
        { property: 'og:url', content: urlFor(locale) },
        { property: 'og:image', content: `${envConfigs.app_url}/og-image.png` },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        {
          property: 'og:image:alt',
          content: 'Try Face Scale — a PSL estimate you can inspect',
        },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        {
          name: 'twitter:image',
          content: `${envConfigs.app_url}/og-image.png`,
        },
      ],
      links: [
        { rel: 'canonical', href: urlFor(locale) },
        ...locales.map((loc) => ({
          rel: 'alternate',
          hrefLang: loc,
          href: urlFor(loc),
        })),
        { rel: 'alternate', hrefLang: 'x-default', href: urlFor('en') },
      ],
    };
  },
  component: HomePage,
});
