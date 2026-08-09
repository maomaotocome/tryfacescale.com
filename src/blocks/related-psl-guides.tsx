import { ArrowRight, ScanFace } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { m } from '@/paraglide/messages.js';

const guides = [
  ['/psl-scale', 'facescale.cluster.scale'],
  ['/psl-rating', 'facescale.cluster.rating'],
  ['/psl-score', 'facescale.cluster.score'],
  ['/psl-test', 'facescale.cluster.test'],
  ['/psl-calculator', 'facescale.cluster.calculator'],
  ['/psl-scale-woman', 'facescale.cluster.woman'],
] as const;

export function RelatedPslGuides({ current }: { current: string }) {
  return (
    <aside className="border-foreground mt-14 border-t pt-8">
      <div className="bg-foreground text-background p-6 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8">
        <div>
          <p className="text-background/70 text-xs font-extrabold tracking-[0.12em] uppercase">
            {m['facescale.guide.tool_eyebrow']()}
          </p>
          <h2 className="mt-3 font-serif text-2xl font-bold tracking-[-0.04em] sm:text-3xl">
            {m['facescale.guide.tool_title']()}
          </h2>
          <p className="text-background/68 mt-3 max-w-xl text-sm leading-7">
            {m['facescale.guide.tool_description']()}
          </p>
        </div>
        <Link
          href="/#analyzer"
          className="bg-primary text-primary-foreground mt-6 inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-extrabold sm:mt-0"
        >
          <ScanFace className="size-4" />
          {m['facescale.guide.tool_cta']()}
        </Link>
      </div>

      <div className="mt-10">
        <p className="text-primary text-xs font-extrabold tracking-[0.12em] uppercase">
          {m['facescale.guide.related_eyebrow']()}
        </p>
        <h2 className="mt-3 font-serif text-2xl font-bold tracking-[-0.04em]">
          {m['facescale.guide.related_title']()}
        </h2>
        <div className="border-border bg-border mt-5 grid gap-px border sm:grid-cols-2">
          {guides
            .filter(([href]) => href.slice(1) !== current)
            .map(([href, key]) => (
              <Link
                key={href}
                href={href}
                className="bg-card hover:bg-muted flex min-h-16 items-center justify-between gap-4 px-5 py-4 font-bold transition-colors"
              >
                {m[key]()}
                <ArrowRight className="text-primary size-4 shrink-0" />
              </Link>
            ))}
        </div>
      </div>
    </aside>
  );
}
