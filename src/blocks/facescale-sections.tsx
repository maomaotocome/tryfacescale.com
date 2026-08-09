import { ArrowUpRight, Eye, Gauge, LockKeyhole, ScanFace } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { m } from '@/paraglide/messages.js';
import { PslLearningHub } from '@/blocks/psl-learning-hub';

const metrics = [
  { number: '01', title: 'proportion', icon: Gauge },
  { number: '02', title: 'symmetry', icon: ScanFace },
  { number: '03', title: 'balance', icon: Eye },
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
          <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
            <div>
              <p className="text-primary text-xs font-extrabold tracking-[0.14em] uppercase">
                {m['facescale.measure.eyebrow']()}
              </p>
              <h2 className="mt-5 max-w-lg font-serif text-4xl leading-[1.04] font-bold tracking-[-0.055em] text-balance sm:text-5xl">
                {m['facescale.measure.title']()}
              </h2>
              <p className="text-muted-foreground mt-6 max-w-md text-sm leading-7">
                {m['facescale.measure.description']()}
              </p>
            </div>

            <div className="border-foreground border-t">
              {metrics.map(({ number, title, icon: Icon }) => (
                <div
                  key={title}
                  className="border-foreground/35 grid gap-4 border-b py-7 sm:grid-cols-[4rem_1fr_auto] sm:items-start"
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
                  <Icon className="text-muted-foreground hidden size-6 sm:block" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="bg-foreground text-background border-b"
      >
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
            <p className="text-background/62 max-w-md text-sm leading-7">
              {m['facescale.how.description']()}
            </p>
          </div>

          <div className="border-background/25 mt-12 grid border-t md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step}
                className="border-background/25 border-b py-8 md:border-r md:border-b-0 md:px-8 md:first:pl-0 md:last:border-r-0"
              >
                <span className="text-background font-serif text-2xl font-bold">
                  0{index + 1}
                </span>
                <h3 className="mt-10 text-lg font-extrabold">
                  {m[`facescale.how.${step}.title`]()}
                </h3>
                <p className="text-background/62 mt-3 text-sm leading-7">
                  {m[`facescale.how.${step}.description`]()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-border bg-card border-b">
        <div className="mx-auto grid max-w-[90rem] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-12 lg:py-20">
          <div className="border-primary border-l-4 pl-6">
            <LockKeyhole className="text-primary size-7" />
            <h2 className="mt-5 font-serif text-3xl font-bold tracking-[-0.045em] sm:text-4xl">
              {m['facescale.privacy.title']()}
            </h2>
          </div>
          <div>
            <p className="text-muted-foreground text-base leading-8">
              {m['facescale.privacy.description']()}
            </p>
            <Link
              href="/privacy"
              className="decoration-primary mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold underline decoration-2 underline-offset-4"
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
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-base font-extrabold marker:hidden">
                  {m[`facescale.faq.${faq}.question`]()}
                  <span className="text-primary text-2xl font-light transition-transform group-open:rotate-45">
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

      <section className="bg-primary text-primary-foreground">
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
              className="border-primary-foreground/50 hover:bg-primary-foreground hover:text-primary rounded-md border px-5 py-3 text-sm font-bold transition-colors"
            >
              {m['facescale.related.psl']()}
            </Link>
            <Link
              href="/methodology"
              className="bg-primary-foreground text-primary hover:bg-foreground hover:text-background rounded-md px-5 py-3 text-sm font-bold transition-colors"
            >
              {m['facescale.related.methodology']()}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
