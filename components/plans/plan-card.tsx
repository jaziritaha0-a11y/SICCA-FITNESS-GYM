'use client';

import {useLocale, useTranslations} from 'next-intl';
import {Check} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import type {Plan} from '@/lib/data';
import {cn, formatNumber} from '@/lib/utils';

export function PlanCard({plan, featured}: {plan: Plan; featured?: boolean}) {
  const t = useTranslations('formules');
  const locale = useLocale();
  const features = plan.features[locale === 'ar' ? 'ar' : 'fr'];
  const isBest = plan.slug === 'musculation-piscine';

  return (
    <Card
      glow={isBest}
      className={cn(
        'relative flex h-full flex-col overflow-hidden p-5',
        featured && 'border-primary/40'
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-extrabold uppercase leading-none tracking-wide">
            {plan.name[locale === 'ar' ? 'ar' : 'fr']}
          </h3>
          {plan.indicative ? (
            <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {t('indicative')}
            </p>
          ) : null}
        </div>
        {isBest ? <Badge variant="solid">{t('bestOffer')}</Badge> : null}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {plan.description[locale === 'ar' ? 'ar' : 'fr']}
      </p>

      <div className="mt-4 flex items-end gap-2">
        <span className="font-display text-4xl font-extrabold leading-none tracking-tight">
          {formatNumber(plan.priceMonthly, locale)}
        </span>
        <span className="pb-0.5 text-xs font-semibold text-muted-foreground">
          DT {t('perMonth')}
        </span>
      </div>

      <ul className="mt-4 flex-1 space-y-2">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-xs">
            <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
            <span className="text-muted-foreground">{feature}</span>
          </li>
        ))}
      </ul>

      <Button asChild className="mt-5" variant={isBest ? 'default' : 'outline'} size="sm">
        <Link href="/contact">{t('choose')}</Link>
      </Button>
    </Card>
  );
}
