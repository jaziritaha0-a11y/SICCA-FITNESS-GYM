'use client';

import {useMemo, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Check, Minus, Plus, Sparkles} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {cn, formatCurrency} from '@/lib/utils';
import {whatsappUrl} from '@/lib/whatsapp';

const DURATIONS = [1, 3, 12] as const;
type Duration = (typeof DURATIONS)[number];

export function PlanSimulator() {
  const t = useTranslations('formules.simulator');
  const locale = useLocale();
  const data = useDemoData();
  const plans = data.plans;
  const [selectedIds, setSelectedIds] = useState<string[]>(['plan-muscu-piscine']);
  const [members, setMembers] = useState(1);
  const [months, setMonths] = useState<Duration>(1);

  const selected = useMemo(
    () => plans.filter((plan) => selectedIds.includes(plan.id)),
    [plans, selectedIds]
  );

  const estimate = useMemo(() => {
    const basePerMember = selected.reduce((sum, plan) => sum + plan.priceMonthly, 0);
    const subtotal = basePerMember * members * months;
    const maxFamily = selected.reduce(
      (max, plan) => Math.max(max, plan.familyDiscountPerMember),
      0
    );
    const family = members > 1 ? maxFamily * (members - 1) * months : 0;
    const durationDiscount = selected.reduce((sum, plan) => {
      const rate =
        months === 12
          ? plan.discount12Months
          : months === 3
            ? plan.discount3Months
            : 0;
      return sum + plan.priceMonthly * rate * members * months;
    }, 0);
    const total = Math.max(0, subtotal - family - durationDiscount);
    return {
      subtotal,
      family,
      durationDiscount,
      total,
      monthly: months > 0 ? total / months : total,
      savings: family + durationDiscount
    };
  }, [selected, members, months]);

  const durationLabel =
    months === 12 ? t('months12') : months === 3 ? t('months3') : t('month');
  const planNames = selected
    .map((plan) => plan.name[locale === 'ar' ? 'ar' : 'fr'])
    .join(' + ');
  const message = [
    `${t('eyebrow')} — ${planNames}`,
    `${t('members')}: ${members}`,
    `${t('duration')}: ${durationLabel}`,
    `${t('total')}: ${formatCurrency(estimate.total, locale)}`
  ].join('\n');

  const togglePlan = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  return (
    <Card className="sticky top-24 overflow-hidden p-5 sm:p-6">
      <div className="pointer-events-none absolute -end-16 -top-16 size-40 rounded-full bg-primary/15 blur-3xl" />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow">
            <Sparkles className="size-3.5" />
            {t('eyebrow')}
          </p>
          <Badge variant="outline">{t('estimate')}</Badge>
        </div>
        <h2 className="mt-3 font-display text-2xl font-extrabold uppercase leading-none tracking-tight">
          {t('title')}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          {t('description')}
        </p>

        <div className="mt-5 space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {t('activity')}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {plans.map((plan) => {
              const active = selectedIds.includes(plan.id);
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => togglePlan(plan.id)}
                  aria-pressed={active}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-start text-xs transition-colors',
                    active
                      ? 'border-primary/60 bg-primary/10 text-foreground'
                      : 'border-border bg-surface text-muted-foreground hover:border-primary/30'
                  )}
                >
                  <span className="truncate">
                    {plan.name[locale === 'ar' ? 'ar' : 'fr']}
                  </span>
                  {active ? <Check className="size-3.5 shrink-0 text-primary" /> : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {t('members')}
            </p>
            <div className="mt-2 flex items-center justify-between rounded-md border border-border bg-surface p-1">
              <button
                type="button"
                onClick={() => setMembers((value) => Math.max(1, value - 1))}
                disabled={members <= 1}
                aria-label={t('less')}
                className="flex size-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40"
              >
                <Minus className="size-4" />
              </button>
              <span className="font-display text-xl font-bold tabular-nums">{members}</span>
              <button
                type="button"
                onClick={() => setMembers((value) => Math.min(6, value + 1))}
                disabled={members >= 6}
                aria-label={t('more')}
                className="flex size-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40"
              >
                <Plus className="size-4" />
              </button>
            </div>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {t('duration')}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-md border border-border bg-surface p-1">
              {DURATIONS.map((duration) => (
                <button
                  key={duration}
                  type="button"
                  onClick={() => setMonths(duration)}
                  aria-pressed={months === duration}
                  className={cn(
                    'rounded-sm px-1 py-1.5 text-[11px] font-semibold transition-colors',
                    months === duration
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {duration === 12
                    ? t('months12')
                    : duration === 3
                      ? t('months3')
                      : t('month')}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-2 rounded-md border border-border bg-surface/60 p-4 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">{t('base')}</span>
            <span className="font-semibold tabular-nums">
              {formatCurrency(estimate.subtotal, locale)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">{t('family')}</span>
            <span className="font-semibold tabular-nums text-success">
              −{formatCurrency(estimate.family, locale)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">{t('durationDiscount')}</span>
            <span className="font-semibold tabular-nums text-success">
              −{formatCurrency(estimate.durationDiscount, locale)}
            </span>
          </div>
          <div className="flex items-end justify-between gap-3 border-t border-border pt-2">
            <span className="font-semibold">{t('total')}</span>
            <div className="text-end">
              <p className="font-display text-2xl font-extrabold leading-none text-primary">
                {formatCurrency(estimate.total, locale)}
              </p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {formatCurrency(estimate.monthly, locale)} {t('monthly')}
              </p>
            </div>
          </div>
          {estimate.savings > 0 ? (
            <p className="text-[10px] font-semibold text-success">
              {t('savings')} : {formatCurrency(estimate.savings, locale)}
            </p>
          ) : null}
        </div>

        {selected.length === 0 ? (
          <p className="mt-3 text-xs text-warning">{t('empty')}</p>
        ) : (
          <Button asChild className="mt-4 w-full" disabled={selected.length === 0}>
            <a
              href={whatsappUrl(data.settings.whatsapp, message)}
              target="_blank"
              rel="noreferrer"
            >
              {t('whatsapp')}
            </a>
          </Button>
        )}
        <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">
          {t('disclaimer')}
        </p>
      </div>
    </Card>
  );
}
