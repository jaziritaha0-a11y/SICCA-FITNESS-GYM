'use client';

import {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {ArrowUpRight, Menu} from 'lucide-react';
import {Link, usePathname} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger
} from '@/components/ui/sheet';
import {Brand} from './brand';
import {LocaleSwitcher} from './locale-switcher';
import {navItems} from './nav';
import {cn} from '@/lib/utils';

export function Header() {
  const t = useTranslations('nav');
  const tCommon = useTranslations('common');
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 border-b border-border/60 backdrop-blur-xl transition-colors duration-300',
        scrolled ? 'bg-background/85' : 'bg-background/45'
      )}
    >
      <div className="container flex h-20 items-center justify-between gap-6">
        <Brand />

        <nav
          className="hidden items-center gap-1 xl:flex"
          aria-label={tCommon('menu')}
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative rounded-full px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {t(item.key)}
                {active ? (
                  <span className="absolute inset-x-3 -bottom-0.5 h-px bg-primary shadow-glow-sm" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LocaleSwitcher />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/formules">
              {tCommon('join')}
              <ArrowUpRight className="flip-rtl" />
            </Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="xl:hidden"
                aria-label={tCommon('menu')}
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <div className="mb-8 flex items-center justify-between pe-10">
                <Brand />
              </div>
              <nav
                className="flex flex-col gap-1"
                aria-label={tCommon('menu')}
              >
                {navItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center justify-between rounded-md border border-transparent px-3 py-3 text-base font-semibold transition-colors',
                        active
                          ? 'border-primary/30 bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                      )}
                    >
                      {t(item.key)}
                      <ArrowUpRight className="flip-rtl size-4 opacity-60" />
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-auto space-y-4 border-t border-border pt-6">
                <LocaleSwitcher className="w-full justify-center" />
                <Button asChild className="w-full">
                  <Link href="/formules" onClick={() => setOpen(false)}>
                    {tCommon('join')}
                    <ArrowUpRight className="flip-rtl" />
                  </Link>
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  {tCommon('cashOnly')}
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <div className="red-glow-line opacity-50" aria-hidden />
    </header>
  );
}
