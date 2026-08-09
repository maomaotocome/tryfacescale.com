import type { ReactNode } from 'react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { m } from '@/paraglide/messages.js';
import { BrandMark } from '@/components/brand-mark';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-foreground text-background border-foreground border-t">
      <div className="mx-auto max-w-[90rem] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <BrandMark className="[&_rect]:fill-background [&_path]:stroke-foreground" />
              <span className="font-serif text-xl font-bold">
                {envConfigs.app_name}
              </span>
            </div>
            <p className="text-background/68 mt-5 max-w-md text-sm leading-7">
              {m['facescale.footer.tagline']()}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 min-[420px]:grid-cols-2 sm:grid-cols-3">
            <FooterColumn title={m['facescale.footer.tools']()}>
              <Link href="/#analyzer">
                {m['facescale.footer.calculator']()}
              </Link>
              <Link href="/psl-scale">{m['facescale.footer.psl']()}</Link>
              <Link href="/psl-rating">{m['facescale.cluster.rating']()}</Link>
              <Link href="/psl-score">{m['facescale.cluster.score']()}</Link>
            </FooterColumn>
            <FooterColumn title={m['facescale.footer.learn']()}>
              <Link href="/psl-test">{m['facescale.cluster.test']()}</Link>
              <Link href="/psl-calculator">
                {m['facescale.cluster.calculator']()}
              </Link>
              <Link href="/psl-scale-woman">
                {m['facescale.cluster.woman']()}
              </Link>
              <Link href="/methodology">
                {m['facescale.footer.methodology']()}
              </Link>
              <Link href="/about">{m['facescale.footer.about']()}</Link>
            </FooterColumn>
            <FooterColumn title={m['facescale.footer.legal']()}>
              <Link href="/privacy">{m['facescale.footer.privacy']()}</Link>
              <Link href="/terms">{m['facescale.footer.terms']()}</Link>
              <a href={`mailto:${envConfigs.contact_email}`}>
                {envConfigs.contact_email}
              </a>
            </FooterColumn>
          </div>
        </div>
        <div className="border-background/18 mt-12 flex border-t pt-5 text-xs sm:justify-end">
          <p className="text-background/72">
            © {year} {envConfigs.app_name}. {m['facescale.footer.disclaimer']()}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.12em] uppercase">{title}</p>
      <div className="text-background/65 [&_a:hover]:text-background mt-4 flex flex-col gap-1 text-sm [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
        {children}
      </div>
    </div>
  );
}
