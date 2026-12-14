'use client';

import {useLocale, useTranslations} from 'next-intl';
import {Banknote, BadgePercent, Ticket, Users} from 'lucide-react';
import {PageHeader} from '@/components/sections/page-header';
import {PlanCard} from '@/components/plans/plan-card';
import {PlanSimulator} from '@/components/plans/plan-simulator';
import {Badge} from '@/components/ui/badge';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {formatNumber} from '@/lib/utils';

export function PlansPage() {
  const t = useTranslations('formules');
  const locale = useLocale();
  const data = useDemoData();
  const plans = [...data.plans].sort((a, b) => {
    if (a.slug === 'musculation-piscine') return -1;
    if (b.slug === 'musculation-piscine') return 1;
    return a.priceMonthly - b.priceMonthly;
  });

  const perks = [
    {
      title: t('familyTitle'),
      description: t('familyDesc'),
      icon: Users
    },
    {
      title: t('discountTitle'),
      description: t('discountDesc'),
      icon: BadgePercent
    },
    {
      title: t('cashTitle'),
      description: t('cashDesc'),
      icon: Banknote
    }
  ];

  return (
    <>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        aside={<Badge variant="outline">{t('allPlans')}</Badge>}
      />

      <section className="container py-10 sm:py-14">
        <div className="grid gap-3 sm:grid-cols-3">
          {perks.map((perk) => (
            <div
              key={perk.title}
              className="rounded-lg border border-border bg-card p-4"
            >
              <perk.icon className="size-5 text-primary" aria-hidden />
              <h2 className="mt-3 font-display text-lg font-bold uppercase tracking-wide">
                {perk.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {perk.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-col gap-5 rounded-lg border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Ticket className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold uppercase tracking-wide">
                {t('singleTitle')}
              </h2>
              <p className="mt-1 max-w-xl text-xs text-muted-foreground">
                {t('singleDesc')}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:min-w-[360px]">
            {(data.settings.singleSessions ?? []).map((session) => (
              <div
                key={session.id}
                className="rounded-md border border-border bg-surface px-2 py-2 text-center"
              >
                <p className="truncate text-[10px] text-muted-foreground">
                  {session.name[locale === 'ar' ? 'ar' : 'fr']}
                </p>
                <p className="mt-1 font-display text-lg font-extrabold leading-none text-primary">
                  {formatNumber(session.price, locale)} DT
                </p>
                <p className="mt-0.5 text-[9px] text-muted-foreground">
                  {t('perSession')}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px] xl:items-start">
          <div>
            <h2 className="font-display text-3xl font-extrabold uppercase leading-none tracking-tight sm:text-4xl">
              {t('allPlans')}
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {plans.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  featured={plan.slug === 'musculation-piscine'}
                />
              ))}
            </div>
          </div>
          <div className="xl:pb-6">
            <PlanSimulator />
          </div>
        </div>
      </section>
    </>
  );
}
