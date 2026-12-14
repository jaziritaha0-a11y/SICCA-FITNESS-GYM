'use client';

import {useLocale, useTranslations} from 'next-intl';
import {ArrowUpRight} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {SectionTitle} from '@/components/ui/section-title';
import {Reveal} from '@/components/motion/reveal';
import {SpaceIcon} from '@/components/spaces/space-icon';
import {CrowdGauge} from '@/components/spaces/crowd-gauge';
import {useDemoData} from '@/lib/hooks/use-demo-data';

export function SpacesShowcase() {
  const t = useTranslations('home.spaces');
  const tSpaces = useTranslations('spacesPage');
  const locale = useLocale();
  const data = useDemoData();
  const spaces = data.spaces.filter((space) => space.active);

  return (
    <section className="section-shell">
      <SectionTitle
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        action={
          <Button asChild variant="outline">
            <Link href="/espaces">
              {t('cta')}
              <ArrowUpRight className="flip-rtl" />
            </Link>
          </Button>
        }
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {spaces.map((space, index) => {
          return (
            <Reveal key={space.id} delay={index * 0.035}>
              <Link
                href={`/espaces/${space.slug}`}
                className="group relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden rounded-lg border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-glow-sm"
              >
                <div
                  className="pointer-events-none absolute -end-4 -top-4 size-24 rounded-full bg-primary/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                  aria-hidden
                />
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-md border border-primary/25 bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <SpaceIcon icon={space.icon} className="size-5" />
                  </span>
                  {space.reservable ? (
                    <Badge variant="outline" className="border-success/30 text-success">
                      {tSpaces('reservable')}
                    </Badge>
                  ) : null}
                </div>
                <div className="mt-6">
                  <h3 className="font-display text-xl font-bold uppercase tracking-wide">
                    {space.name[locale === 'ar' ? 'ar' : 'fr']}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {space.description[locale === 'ar' ? 'ar' : 'fr']}
                  </p>
                </div>
                <div className="mt-5">
                  <CrowdGauge
                    spaceId={space.id}
                    override={data.settings.crowdOverrides?.[space.id] ?? 'auto'}
                    label={`${tSpaces('occupancy')} · ${tSpaces('now')}`}
                    compact
                  />
                </div>
                <span className="absolute bottom-5 end-5 text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  <ArrowUpRight className="flip-rtl size-4" />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
