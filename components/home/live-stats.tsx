'use client';

import {useEffect, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Dumbbell, ShoppingBag, UserRoundCheck, Users} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {computeMetrics} from '@/lib/data';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {formatNumber} from '@/lib/utils';

function AnimatedNumber({value, locale}: {value: number; locale: string}) {
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const duration = 1000;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, [value]);

  return <>{formatNumber(display, locale)}</>;
}

export function LiveStats() {
  const t = useTranslations('home.stats');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const data = useDemoData();
  const metrics = computeMetrics(data);

  const items = [
    {label: t('members'), value: metrics.activeMembers, icon: Users},
    {label: t('coaches'), value: metrics.activeCoaches, icon: UserRoundCheck},
    {label: t('spaces'), value: metrics.spaces, icon: Dumbbell},
    {label: t('products'), value: metrics.products, icon: ShoppingBag}
  ];

  return (
    <section className="border-y border-border bg-surface/40">
      <div className="container py-8 sm:py-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-10">
          <div className="flex shrink-0 flex-col gap-2 lg:max-w-xs">
            <div className="flex items-center gap-2">
              <span className="size-2 animate-pulse rounded-full bg-primary shadow-glow-sm" />
              <p className="eyebrow">{t('eyebrow')}</p>
            </div>
            <h2 className="font-display text-2xl font-extrabold uppercase leading-none tracking-wide">
              {t('title')}
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t('description')}
            </p>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {items.map((item, index) => (
              <div
                key={item.label}
                className="relative overflow-hidden rounded-lg border border-border bg-card px-4 py-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {item.label}
                  </span>
                  <item.icon className="size-4 text-primary" aria-hidden />
                </div>
                <p className="mt-2 font-display text-3xl font-extrabold leading-none tabular-nums sm:text-4xl">
                  <AnimatedNumber value={item.value} locale={locale} />
                </p>
                {index === 0 ? (
                  <Badge variant="outline" className="mt-2 border-success/30 text-success">
                    <span className="size-1 rounded-full bg-success" />
                    {t('live')}
                  </Badge>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
      <span className="sr-only">{tCommon('demo')}</span>
    </section>
  );
}
