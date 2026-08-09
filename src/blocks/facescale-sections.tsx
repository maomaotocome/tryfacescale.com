import {
  ArrowUpRight,
  Eye,
  Gauge,
  LockKeyhole,
  Ruler,
  ScanFace,
} from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { m } from '@/paraglide/messages.js';
import { PslLearningHub } from '@/blocks/psl-learning-hub';

const metrics = [
  { number: '01', title: 'proportion', icon: Gauge },
  { number: '02', title: 'symmetry', icon: ScanFace },
  { number: '03', title: 'balance', icon: Eye },
  { number: '04', title: 'features', icon: Ruler },
] as const;

const steps = ['choose', 'check', 'read'] as const;

const faqs = [
  'accuracy',
  'privacy',
  'psl',
  'photo',
  'meaning',
  'definition',
  'chadlite',
  'high_tier_normie',
  'safe',
  'real',
] as const;

export function FaceScaleSections() {
  return (
    <>
      <section
        id="what-we-measure"
        className="border-border bg-background border-b"
      >
        <div className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 xl:gap-24">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="text-primary text-xs font-extrabold tracking-[0.14em] uppercase">
                {m['facescale.measure.eyebrow']()}
              </p>
              <h2 className="mt-5 max-w-lg font-serif text-4xl leading-[1.04] font-bold tracking-[-0.055em] text-balance sm:text-5xl">
                {m['facescale.measure.title']()}
              </h2>
              <p className="text-muted-foreground mt-6 max-w-md text-sm leading-7">
                {m['facescale.measure.description']()}
              </p>
              <MeasurementPlate />
            </div>

            <div className="border-foreground border-t lg:mt-8">
              {metrics.map(({ number, title, icon: Icon }) => (
                <div
                  key={title}
                  className="border-foreground/35 grid gap-4 border-b py-7 sm:grid-cols-[3.5rem_1fr_2.75rem] sm:items-start"
                >
                  <span className="text-primary font-serif text-xl font-bold">
                    {number}
                  </span>
                  <div>
                    <h3 className="font-serif text-2xl font-bold tracking-[-0.035em]">
                      {m[`facescale.measure.${title}.title`]()}
                    </h3>
                    <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-7">
                      {m[`facescale.measure.${title}.description`]()}
                    </p>
                  </div>
                  <span className="border-foreground/25 hidden size-10 items-center justify-center rounded-full border sm:flex">
                    <Icon className="text-muted-foreground size-4" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="facescale-dark-grid bg-foreground text-background relative overflow-hidden border-b"
      >
        <div
          className="facescale-rule absolute top-0 right-[8%] h-3 w-48 opacity-25"
          aria-hidden="true"
        />
        <div className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-background text-xs font-extrabold tracking-[0.14em] uppercase">
                {m['facescale.how.eyebrow']()}
              </p>
              <h2 className="mt-4 font-serif text-4xl font-bold tracking-[-0.055em] sm:text-5xl">
                {m['facescale.how.title']()}
              </h2>
            </div>
            <p className="text-background/72 max-w-md text-sm leading-7">
              {m['facescale.how.description']()}
            </p>
          </div>

          <div className="border-background/25 mt-12 grid border-t md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step}
                className="border-background/25 relative border-b py-8 md:min-h-72 md:border-r md:border-b-0 md:px-8 md:first:pl-0 md:last:border-r-0"
              >
                <div className="flex items-center gap-3">
                  <span className="text-background font-serif text-2xl font-bold">
                    0{index + 1}
                  </span>
                  <span className="bg-primary size-1.5 rounded-full" />
                  <span className="bg-background/20 h-px flex-1" />
                </div>
                <h3 className="mt-12 text-lg font-extrabold">
                  {m[`facescale.how.${step}.title`]()}
                </h3>
                <p className="text-background/72 mt-3 text-sm leading-7">
                  {m[`facescale.how.${step}.description`]()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="facescale-paper border-border relative overflow-hidden border-b">
        <div
          className="facescale-rule absolute top-0 left-[12%] h-3 w-36 opacity-35"
          aria-hidden="true"
        />
        <div className="mx-auto grid max-w-[90rem] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-12 lg:py-20">
          <div className="flex items-start gap-5">
            <span className="bg-foreground text-background flex size-12 shrink-0 items-center justify-center rounded-md">
              <LockKeyhole className="size-5" />
            </span>
            <div>
              <span className="bg-primary block h-px w-12" aria-hidden="true" />
              <h2 className="mt-4 font-serif text-3xl font-bold tracking-[-0.045em] sm:text-4xl">
                {m['facescale.privacy.title']()}
              </h2>
            </div>
          </div>
          <div>
            <p className="text-muted-foreground text-base leading-8">
              {m['facescale.privacy.description']()}
            </p>
            <Link
              href="/privacy"
              className="decoration-primary focus-visible:ring-primary mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold underline decoration-2 underline-offset-4 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {m['facescale.privacy.link']()}
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <PslLearningHub />

      <section className="border-border bg-background border-b">
        <div className="mx-auto max-w-[70rem] px-5 py-20 sm:px-8 lg:py-28">
          <div className="max-w-2xl">
            <p className="text-primary text-xs font-extrabold tracking-[0.14em] uppercase">
              {m['facescale.faq.eyebrow']()}
            </p>
            <h2 className="mt-5 font-serif text-4xl font-bold tracking-[-0.055em] sm:text-5xl">
              {m['facescale.faq.title']()}
            </h2>
          </div>
          <div className="border-foreground mt-10 border-t">
            {faqs.map((faq) => (
              <details
                key={faq}
                className="group border-foreground/30 border-b"
              >
                <summary className="hover:text-primary focus-visible:ring-primary flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-6 text-base font-extrabold transition-colors marker:hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none">
                  {m[`facescale.faq.${faq}.question`]()}
                  <span className="border-foreground/25 text-primary flex size-9 shrink-0 items-center justify-center rounded-full border text-xl font-light transition-transform duration-200 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="text-muted-foreground max-w-3xl pb-6 text-sm leading-7">
                  {m[`facescale.faq.${faq}.answer`]()}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="facescale-cta-grid bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-[90rem] gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center lg:px-12 lg:py-16">
          <div>
            <p className="text-xs font-extrabold tracking-[0.14em] uppercase opacity-75">
              {m['facescale.related.eyebrow']()}
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold tracking-[-0.045em] sm:text-4xl">
              {m['facescale.related.title']()}
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/psl-scale"
              className="border-primary-foreground/50 hover:bg-primary-foreground hover:text-primary focus-visible:ring-primary-foreground focus-visible:ring-offset-primary inline-flex min-h-11 items-center rounded-md border px-5 py-3 text-sm font-bold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {m['facescale.related.psl']()}
            </Link>
            <Link
              href="/methodology"
              className="bg-primary-foreground text-primary hover:bg-foreground hover:text-background focus-visible:ring-primary-foreground focus-visible:ring-offset-primary inline-flex min-h-11 items-center rounded-md px-5 py-3 text-sm font-bold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {m['facescale.related.methodology']()}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function MeasurementPlate() {
  return (
    <div
      className="facescale-measurement-plate border-foreground/30 relative mt-10 aspect-[4/3] max-w-md overflow-hidden border"
      aria-hidden="true"
    >
      <div className="border-foreground/20 absolute inset-4 border">
        <span className="border-primary absolute -top-px -left-px size-5 border-t-2 border-l-2" />
        <span className="border-primary absolute -right-px -bottom-px size-5 border-r-2 border-b-2" />
      </div>
      <svg viewBox="0 0 360 270" className="absolute inset-0 size-full">
        <path
          d="M180 37c-49 0-76 39-76 94 0 66 34 108 76 108s76-42 76-108c0-55-27-94-76-94Z"
          fill="none"
          className="stroke-foreground/65"
          strokeWidth="1.4"
        />
        <path
          d="M180 22v232M84 102h192M91 139h178M104 191h152"
          fill="none"
          className="stroke-foreground/25"
          strokeDasharray="3 5"
          strokeWidth="1"
        />
        <path
          d="M134 105c11-8 23-8 34 0M192 105c11-8 23-8 34 0M161 164c13 7 25 7 38 0"
          fill="none"
          className="stroke-foreground"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <path
          d="M104 126H73m183 0h31M132 54V26m96 28V26M120 213l-24 20m144-20 24 20"
          fill="none"
          className="stroke-primary"
          strokeWidth="1.2"
        />
        {[134, 168, 180, 192, 226].map((cx, index) => (
          <circle
            key={cx}
            cx={cx}
            cy={index < 2 ? 105 : index === 2 ? 139 : index === 3 ? 164 : 105}
            r="2.8"
            className="fill-primary"
          />
        ))}
      </svg>
      <span className="text-muted-foreground absolute top-6 right-7 font-mono text-[0.58rem] font-bold tracking-[0.12em]">
        01—04
      </span>
      <span className="text-muted-foreground absolute bottom-6 left-7 font-mono text-[0.58rem] font-bold tracking-[0.12em]">
        478 PT
      </span>
    </div>
  );
}
