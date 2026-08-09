import { useEffect, useState, type ComponentType } from 'react';
import { CircleCheck, LockKeyhole, ScanFace, Sparkles } from 'lucide-react';

import { m } from '@/paraglide/messages.js';
import { getLocale } from '@/paraglide/runtime.js';

export function Hero() {
  const locale = getLocale();

  return (
    <section className="facescale-paper border-border relative overflow-hidden border-b">
      <div
        className="facescale-rule pointer-events-none absolute top-0 left-[8%] h-3 w-36 opacity-35"
        aria-hidden="true"
      />
      <div className="mx-auto grid max-w-[90rem] gap-14 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.88fr_1.12fr] lg:items-start lg:gap-16 lg:px-12 lg:py-24">
        <div className="min-w-0">
          <div className="facescale-reveal text-primary flex items-center gap-3 text-[0.68rem] font-extrabold tracking-[0.16em] uppercase">
            <span className="bg-primary h-px w-9" />
            {m['facescale.hero.eyebrow']()}
          </div>
          <h1 className="facescale-hero-title facescale-reveal facescale-reveal-1 mt-7 max-w-3xl font-serif text-[clamp(3.2rem,6.8vw,7.15rem)] leading-[0.93] font-bold tracking-[-0.062em] text-balance">
            {locale === 'zh' ? (
              <>
                <span className="block">
                  {m['facescale.hero.headline_line_1']()}
                </span>
                <span className="block">
                  {m['facescale.hero.headline_line_2']()}
                </span>
                <span className="block">
                  {m['facescale.hero.headline_line_3']()}
                </span>
              </>
            ) : (
              m['facescale.hero.headline']()
            )}
          </h1>
          <p className="facescale-reveal facescale-reveal-2 text-muted-foreground mt-7 max-w-[38rem] text-base leading-8 sm:text-lg">
            {m['facescale.hero.subheadline']()}
          </p>

          <div className="facescale-reveal facescale-reveal-3 mt-9 grid gap-3 sm:grid-cols-3 lg:max-w-xl lg:grid-cols-1 xl:grid-cols-3">
            <TrustPoint
              icon={LockKeyhole}
              text={m['facescale.hero.trust_local']()}
            />
            <TrustPoint
              icon={Sparkles}
              text={m['facescale.hero.trust_free']()}
            />
            <TrustPoint
              icon={CircleCheck}
              text={m['facescale.hero.trust_clear']()}
            />
          </div>

          <div className="facescale-reveal facescale-reveal-3 border-foreground/25 mt-10 border-t pt-5">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.67rem] font-bold tracking-[0.09em] uppercase">
              <span>{m['facescale.hero.measurement_1']()}</span>
              <span className="text-primary">●</span>
              <span>{m['facescale.hero.measurement_2']()}</span>
              <span className="text-primary">●</span>
              <span>{m['facescale.hero.measurement_3']()}</span>
            </div>
          </div>
        </div>

        <div className="facescale-reveal facescale-reveal-2 relative max-w-full min-w-0 lg:mt-32 2xl:mt-36">
          <div
            className="facescale-rule absolute -top-5 -right-3 h-3 w-40 opacity-70"
            aria-hidden="true"
          />
          <div className="text-muted-foreground absolute -top-7 left-0 flex items-center gap-3 text-[0.58rem] font-bold tracking-[0.14em] uppercase">
            {m['facescale.hero.specimen']()}
            <span className="bg-primary inline-block size-1 rounded-full" />
          </div>
          <DeferredFaceAnalyzer />
        </div>
      </div>
    </section>
  );
}

function DeferredFaceAnalyzer() {
  const [Analyzer, setAnalyzer] = useState<ComponentType | null>(null);

  useEffect(() => {
    let active = true;
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const loadAnalyzer = async () => {
      const module = await import('@/blocks/face-analyzer');
      if (active) setAnalyzer(() => module.FaceAnalyzer);
    };

    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(
        () => {
          void loadAnalyzer();
        },
        { timeout: 1200 }
      );
    } else {
      timeoutId = setTimeout(() => {
        void loadAnalyzer();
      }, 0);
    }

    return () => {
      active = false;
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, []);

  if (Analyzer) return <Analyzer />;

  return (
    <section
      id="analyzer"
      className="bg-card border-foreground relative scroll-mt-24 overflow-hidden border shadow-[7px_7px_0_0_color-mix(in_oklch,var(--foreground)_16%,transparent)]"
      aria-busy="true"
      aria-label={m['facescale.analyzer.title']()}
    >
      <div className="border-foreground flex h-[2.85rem] items-center justify-between border-b px-4 sm:px-5">
        <div className="flex items-center gap-2.5">
          <ScanFace className="text-primary size-4" />
          <span className="text-[0.72rem] font-extrabold tracking-[0.15em] uppercase">
            {m['facescale.analyzer.title']()}
          </span>
        </div>
        <span className="text-muted-foreground text-[0.68rem] font-bold tracking-[0.12em] uppercase">
          01 / {m['facescale.analyzer.local']()}
        </span>
      </div>
      <div className="p-4 sm:p-6 lg:p-7">
        <div className="facescale-upload-grid border-foreground/35 bg-background/55 flex min-h-[25.7rem] items-center justify-center border border-dashed">
          <div className="max-w-xs px-6 text-center">
            <ScanFace className="text-primary mx-auto size-10" />
            <p className="mt-5 font-serif text-2xl font-bold tracking-[-0.04em]">
              {m['facescale.analyzer.title']()}
            </p>
            <p className="text-muted-foreground mt-2 text-sm leading-6">
              {m['facescale.analyzer.privacy']()}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustPoint({
  icon: Icon,
  text,
}: {
  icon: typeof LockKeyhole;
  text: string;
}) {
  return (
    <div className="flex items-center gap-2 text-xs font-bold">
      <Icon className="text-primary size-4 shrink-0" />
      <span>{text}</span>
    </div>
  );
}
