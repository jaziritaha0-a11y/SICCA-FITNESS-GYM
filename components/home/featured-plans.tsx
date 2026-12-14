'use client';

import {useLocale, useTranslations} from 'next-intl';
import {ArrowRight, Check} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {SectionTitle} from '@/components/ui/section-title';
import {Reveal} from '@/components/motion/reveal';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {cn, formatNumber} from '@/lib/utils';

export function FeaturedPlans() {
  const t = useTranslations('home.featuredPlans');
  const locale = useLocale();
  const data = useDemoData();
  const order = ['musculation-piscine', 'musculation', 'full-access'];
  const plans = order
    .map((slug) => data.plans.find((plan) => plan.slug === slug))
    .filter((plan): plan is NonNullable<typeof plan> => Boolean(plan));

  return (
    <section className="border-y border-border bg-surface/30">
      <div className="section-shell">
        <SectionTitle
          eyebrow={t('eyebrow')}
          title={t('title')}
          description={t('description')}
          action={
            <Button asChild variant="outline">
              <Link href="/formules">
                {t('cta')}
                <ArrowRight className="flip-rtl" />
              </Link>
            </Button>
          }
        />

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {plans.map((plan, index) => {
            const featured = index === 0;
            const features = plan.features[locale === 'ar' ? 'ar' : 'fr'];
            return (
              <Reveal key={plan.id} delay={index * 0.06}>
                <div
                  className={cn(
                    'relative flex h-full flex-col overflow-hidden rounded-xl border bg-card p-6',
                    featured
                      ? 'border-primary/50 shadow-glow'
                      : 'border-border'
                  )}
                >
                  {featured ? (
                    <div className="absolute end-4 top-4">
                      <Badge variant="solid">{t('bestOffer')}</Badge>
                    </div>
                  ) : null}
                  <div
                    className={cn(
                      'flex items-center justify-between gap-3',
                      featured && 'pe-24'
                    )}
                  >
                    <h3 className="font-display text-2xl font-extrabold uppercase leading-none tracking-wide">
                      {plan.name[locale === 'ar' ? 'ar' : 'fr']}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {plan.description[locale === 'ar' ? 'ar' : 'fr']}
                  </p>

                  <div className="mt-6 flex items-end gap-2">
                    <span className="font-display text-5xl font-extrabold leading-none tracking-tight text-foreground">
                      {formatNumber(plan.priceMonthly, locale)}
                    </span>
                    <span className="pb-1 text-sm font-semibold text-muted-foreground">
                      DT {t('perMonth')}
                    </span>
                  </div>
                  {plan.indicative ? (
                    <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      {t('indicative')}
                    </p>
                  ) : null}

                  <ul className="mt-6 flex-1 space-y-2.5">
                    {features.slice(0, 4).map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <Check
                          className={cn(
                            'mt-0.5 size-4 shrink-0',
                            featured ? 'text-primary' : 'text-success'
                          )}
                        />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    asChild
                    className="mt-7"
                    variant={featured ? 'default' : 'outline'}
                  >
                    <Link href="/formules">
                      {t('details')}
                      <ArrowRight className="flip-rtl" />
                    </Link>
                  </Button>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
