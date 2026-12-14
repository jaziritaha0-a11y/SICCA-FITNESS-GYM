'use client';

import {useLocale, useTranslations} from 'next-intl';
import {ArrowUpRight, Clock3, Users} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {PageHeader} from '@/components/sections/page-header';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Reveal} from '@/components/motion/reveal';
import {SpaceIcon} from '@/components/spaces/space-icon';
import {CrowdGauge} from '@/components/spaces/crowd-gauge';
import {useDemoData} from '@/lib/hooks/use-demo-data';

export function SpacesPage() {
  const t = useTranslations('spacesPage');
  const locale = useLocale();
  const data = useDemoData();
  const spaces = data.spaces.filter((space) => space.active);

  return (
    <>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        aside={<Badge variant="outline">{spaces.length} {t('count')}</Badge>}
      />

      <section className="container py-10 sm:py-14">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {spaces.map((space, index) => {
            const equipment = space.equipment[locale === 'ar' ? 'ar' : 'fr'];
            return (
              <Reveal key={space.id} delay={index * 0.04}>
                <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/40">
                  <div
                    className="pointer-events-none absolute -end-10 -top-10 size-36 rounded-full bg-primary/10 blur-2xl"
                    aria-hidden
                  />
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex size-12 items-center justify-center rounded-md border border-primary/25 bg-primary/10 text-primary">
                      <SpaceIcon icon={space.icon} className="size-6" />
                    </span>
                    <Badge
                      variant={space.reservable ? 'success' : 'outline'}
                      className={space.reservable ? '' : 'text-muted-foreground'}
                    >
                      {space.reservable ? t('reservable') : t('notReservable')}
                    </Badge>
                  </div>

                  <h2 className="mt-5 font-display text-2xl font-bold uppercase leading-none tracking-wide">
                    {space.name[locale === 'ar' ? 'ar' : 'fr']}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {space.description[locale === 'ar' ? 'ar' : 'fr']}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="size-3.5 text-primary" />
                      {space.openHours}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-3.5 text-primary" />
                      {space.capacity} {t('people')}
                    </span>
                  </div>

                  <div className="mt-5">
                    <CrowdGauge
                      spaceId={space.id}
                      override={data.settings.crowdOverrides?.[space.id] ?? 'auto'}
                      label={`${t('occupancy')} · ${t('now')}`}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {equipment.slice(0, 3).map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <Button asChild variant="outline" size="sm" className="mt-5 w-full">
                    <Link href={`/espaces/${space.slug}`}>
                      {t('view')}
                      <ArrowUpRight className="flip-rtl" />
                    </Link>
                  </Button>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
