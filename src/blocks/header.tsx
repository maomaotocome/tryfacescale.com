import { useState } from 'react';
import { Menu, ShieldCheck, X } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { m } from '@/paraglide/messages.js';
import { BrandMark } from '@/components/brand-mark';
import { LocaleSelector } from '@/components/locale-selector';

export function Header() {
  const [open, setOpen] = useState(false);
  const links = [
    { href: '/#how-it-works', label: m['facescale.nav.how']() },
    { href: '/psl-scale', label: m['facescale.nav.psl']() },
    { href: '/methodology', label: m['facescale.nav.methodology']() },
  ];

  return (
    <header className="bg-background/92 border-border/80 sticky top-0 z-50 border-b backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-[90rem] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-3"
          aria-label={envConfigs.app_name}
        >
          <BrandMark />
          <span className="font-serif text-lg font-bold tracking-[-0.04em]">
            {envConfigs.app_name}
          </span>
        </Link>

        <nav
          className="hidden items-center gap-8 lg:flex"
          aria-label={m['facescale.nav.primary']()}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-muted-foreground hover:text-foreground text-[0.78rem] font-bold tracking-[0.08em] uppercase transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <span className="text-muted-foreground hidden items-center gap-1.5 text-xs font-semibold xl:flex">
            <ShieldCheck className="size-4 text-emerald-700 dark:text-emerald-400" />
            {m['facescale.nav.local']()}
          </span>
          <LocaleSelector />
          <Link
            href="/#analyzer"
            className="bg-foreground text-background hover:bg-primary hover:text-primary-foreground rounded-md px-4 py-2.5 text-sm font-bold transition-colors"
          >
            {m['facescale.nav.analyze']()}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="border-border bg-card rounded-md border p-3 sm:hidden"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={
            open ? m['facescale.nav.close']() : m['facescale.nav.open']()
          }
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open ? (
        <div
          id="mobile-navigation"
          className="border-border bg-background border-t px-5 py-5 sm:hidden"
        >
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="hover:bg-muted rounded-md px-3 py-3 text-sm font-bold"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex items-center justify-between gap-4 border-t pt-4">
            <LocaleSelector />
            <Link
              href="/#analyzer"
              onClick={() => setOpen(false)}
              className="bg-foreground text-background rounded-md px-4 py-2.5 text-sm font-bold"
            >
              {m['facescale.nav.analyze']()}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
