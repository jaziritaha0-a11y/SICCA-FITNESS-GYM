'use client';

import {useLocale, useTranslations} from 'next-intl';
import {useTransition} from 'react';
import {usePathname, useRouter} from '@/i18n/navigation';
import {cn} from '@/lib/utils';
import type {Locale} from '@/i18n/routing';

const options: Array<{locale: Locale; label: string}> = [
  {locale: 'fr', label: 'FR'},
  {locale: 'ar', label: 'عربي'}
];

export function LocaleSwitcher({className}: {className?: string}) {
  const locale = useLocale();
  const t = useTranslations('common');
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function changeLocale(nextLocale: Locale) {
    if (nextLocale === locale) return;
    window.localStorage.setItem('sicca-locale', nextLocale);
    startTransition(() => {
      router.replace(pathname, {locale: nextLocale});
    });
  }

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-border bg-surface/80 p-1',
        isPending && 'pointer-events-none opacity-70',
        className
      )}
      role="group"
      aria-label={t('language')}
    >
      {options.map((option) => {
        const active = locale === option.locale;
        return (
          <button
            key={option.locale}
            type="button"
            onClick={() => changeLocale(option.locale)}
            aria-pressed={active}
            className={cn(
              'rounded-full px-3 py-1.5 text-xs font-bold tracking-wide transition-colors',
              active
                ? 'bg-primary text-primary-foreground shadow-glow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
