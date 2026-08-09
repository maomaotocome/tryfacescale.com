import { ArrowRight, BookOpen, Calculator, ShieldCheck } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { m } from '@/paraglide/messages.js';

const tiers = [
  ['1.0–2.4', 'I', 'very_low'],
  ['2.5–3.4', 'II', 'lower_middle'],
  ['3.5–4.4', 'III', 'midrange'],
  ['4.5–5.4', 'IV', 'upper_middle'],
  ['5.5–6.4', 'V', 'high'],
  ['6.5–8.0', 'VI', 'top'],
] as const;

export function PslLearningHub() {
  const guides = [
    { href: '/psl-rating', label: m['facescale.cluster.rating']() },
    { href: '/psl-score', label: m['facescale.cluster.score']() },
    { href: '/psl-test', label: m['facescale.cluster.test']() },
    { href: '/psl-calculator', label: m['facescale.cluster.calculator']() },
    { href: '/psl-scale-woman', label: m['facescale.cluster.woman']() },
  ] as const;

  return (
    <section
      id="psl-scale-guide"
      className="border-border bg-background border-b"
    >
      <div className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <div className="min-w-0">
            <p className="text-primary text-xs font-extrabold tracking-[0.14em] uppercase">
              {m['facescale.learn.eyebrow']()}
            </p>
            <h2
              id="psl-scale-guide-title"
              className="mt-5 max-w-xl font-serif text-4xl leading-[1.04] font-bold tracking-[-0.055em] text-balance sm:text-5xl"
            >
              {m['facescale.learn.title']()}
            </h2>
            <p className="text-muted-foreground mt-6 max-w-xl text-base leading-8">
              {m['facescale.learn.intro_1']()}
            </p>
            <p className="text-muted-foreground mt-4 max-w-xl text-base leading-8">
              {m['facescale.learn.intro_2']()}
            </p>
            <Link
              href="/psl-scale"
              className="decoration-primary focus-visible:ring-primary mt-7 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold underline decoration-2 underline-offset-4 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {m['facescale.learn.full_guide']()}
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="min-w-0">
            <div
              role="region"
              aria-labelledby="psl-scale-guide-title"
              tabIndex={0}
              className="border-foreground focus-visible:ring-primary overflow-x-auto overscroll-x-contain border focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
                <caption className="sr-only">
                  {m['facescale.learn.table_caption']()}
                </caption>
                <thead className="bg-foreground text-background">
                  <tr>
                    <th className="px-4 py-3 font-bold">
                      {m['facescale.learn.range']()}
                    </th>
                    <th className="px-4 py-3 font-bold">
                      {m['facescale.learn.display_tier']()}
                    </th>
                    <th className="px-4 py-3 font-bold">
                      {m['facescale.learn.community_language']()}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tiers.map(([range, roman, key]) => (
                    <tr key={range} className="border-foreground/25 border-t">
                      <td className="px-4 py-4 font-mono font-bold tabular-nums">
                        {range}
                      </td>
                      <td className="px-4 py-4">
                        {m['facescale.learn.tier']()} {roman}
                      </td>
                      <td className="text-muted-foreground px-4 py-4">
                        {m[`facescale.learn.${key}`]()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-muted-foreground mt-4 text-xs leading-6">
              {m['facescale.learn.tier_note']()}
            </p>
          </div>
        </div>

        <div className="border-foreground mt-20 grid border-y lg:grid-cols-[1.1fr_0.9fr]">
          <article className="facescale-paper p-7 sm:p-9 lg:row-span-2 lg:border-r lg:p-10">
            <div className="flex items-center justify-between gap-6">
              <BookOpen className="text-primary size-6" />
              <span className="text-muted-foreground font-mono text-[0.62rem] font-bold tracking-[0.12em]">
                01 / 03
              </span>
            </div>
            <h3 className="mt-16 max-w-md font-serif text-3xl font-bold tracking-[-0.04em] sm:text-4xl">
              {m['facescale.learn.rating_title']()}
            </h3>
            <p className="text-muted-foreground mt-4 max-w-lg text-sm leading-7">
              {m['facescale.learn.rating_body']()}
            </p>
          </article>
          <article className="bg-card border-foreground/30 p-7 sm:p-8 lg:border-b">
            <div className="grid gap-6 sm:grid-cols-[3rem_1fr] sm:items-start">
              <Calculator className="text-primary size-6" />
              <div>
                <h3 className="font-serif text-2xl font-bold tracking-[-0.035em]">
                  {m['facescale.learn.compare_title']()}
                </h3>
                <p className="text-muted-foreground mt-3 text-sm leading-7">
                  {m['facescale.learn.compare_body']()}
                </p>
              </div>
            </div>
          </article>
          <article className="bg-card p-7 sm:p-8">
            <div className="grid gap-6 sm:grid-cols-[3rem_1fr] sm:items-start">
              <ShieldCheck className="text-primary size-6" />
              <div>
                <h3 className="font-serif text-2xl font-bold tracking-[-0.035em]">
                  {m['facescale.learn.responsible_title']()}
                </h3>
                <p className="text-muted-foreground mt-3 text-sm leading-7">
                  {m['facescale.learn.responsible_body']()}
                </p>
              </div>
            </div>
          </article>
        </div>

        <div className="mt-20">
          <p className="text-primary text-xs font-extrabold tracking-[0.14em] uppercase">
            {m['facescale.cluster.eyebrow']()}
          </p>
          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="max-w-2xl font-serif text-4xl font-bold tracking-[-0.055em] text-balance sm:text-5xl">
                {m['facescale.cluster.title']()}
              </h2>
              <p className="text-muted-foreground mt-4 max-w-2xl text-sm leading-7">
                {m['facescale.cluster.description']()}
              </p>
            </div>
            <Link
              href="/#analyzer"
              className="bg-foreground text-background hover:bg-primary hover:text-primary-foreground focus-visible:ring-primary inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-extrabold transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {m['facescale.cluster.cta']()}
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="border-foreground mt-8 grid border-t sm:grid-cols-2 lg:grid-cols-5">
            {guides.map((guide, index) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="border-foreground/30 hover:bg-card focus-visible:ring-primary flex min-h-28 items-start justify-between gap-4 border-b p-5 transition-colors duration-200 focus-visible:z-10 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset sm:border-r lg:[&:nth-child(5)]:border-r-0"
              >
                <span className="font-bold">{guide.label}</span>
                <span className="text-primary font-serif text-lg font-bold">
                  0{index + 1}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
