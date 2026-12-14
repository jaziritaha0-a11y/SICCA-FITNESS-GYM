import {useTranslations} from 'next-intl';

export function Marquee() {
  const t = useTranslations('home.marquee');

  return (
    <div className="relative overflow-hidden border-b border-border/70 bg-primary/[0.06] py-3">
      <div className="pointer-events-none absolute inset-y-0 start-0 z-10 w-16 bg-gradient-to-r from-background to-transparent rtl:bg-gradient-to-l" />
      <div className="pointer-events-none absolute inset-y-0 end-0 z-10 w-16 bg-gradient-to-l from-background to-transparent rtl:bg-gradient-to-r" />
      <div className="flex w-max items-center gap-8 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
        <span>{t('items')}</span>
        <span className="text-primary">/</span>
        <span>{t('items')}</span>
        <span className="text-primary">/</span>
        <span>{t('items')}</span>
      </div>
    </div>
  );
}
