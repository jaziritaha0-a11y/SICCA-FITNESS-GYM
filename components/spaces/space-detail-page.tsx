'use client';

import {useLocale, useTranslations} from 'next-intl';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  Clock3,
  UserRoundCheck,
  Users
} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {PageHeader} from '@/components/sections/page-header';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {UserAvatar} from '@/components/ui/avatar';
import {SpaceIcon} from '@/components/spaces/space-icon';
import {CrowdGauge} from '@/components/spaces/crowd-gauge';
import {OccupancyChart} from '@/components/spaces/occupancy-chart';
import {useDemoData} from '@/lib/hooks/use-demo-data';

export function SpaceDetailPage({slug}: {slug: string}) {
  const t = useTranslations('spacesPage');
  const locale = useLocale();
  const data = useDemoData();
  const space = data.spaces.find((item) => item.slug === slug && item.active);

  if (!space) {
    return (
      <>
        <PageHeader
          eyebrow={t('eyebrow')}
          title={t('notFound')}
          description={t('notFoundDesc')}
        />
        <div className="container py-10">
          <Button asChild>
            <Link href="/espaces">
              <ArrowLeft className="flip-rtl" />
              {t('back')}
            </Link>
          </Button>
        </div>
      </>
    );
  }

  const equipment = space.equipment[locale === 'ar' ? 'ar' : 'fr'];
  const coaches = data.coaches.filter(
    (coach) => coach.status === 'active' && coach.spaceIds.includes(space.id)
  );

  return (
    <>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={space.name[locale === 'ar' ? 'ar' : 'fr']}
        description={space.description[locale === 'ar' ? 'ar' : 'fr']}
        aside={
          <div className="flex flex-wrap gap-2">
            <Badge variant={space.reservable ? 'success' : 'outline'}>
              {space.reservable ? t('reservable') : t('notReservable')}
            </Badge>
            <Badge variant="outline">
              <Clock3 className="size-3" />
              {space.openHours}
            </Badge>
          </div>
        }
      />

      <section className="container py-10 sm:py-14">
        <Link
          href="/espaces"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="flip-rtl size-4" />
          {t('back')}
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_.65fr] lg:items-start">
          <div className="space-y-6">
            <div className="relative overflow-hidden rounded-xl border border-border bg-card p-6">
              <div className="ambient-grid absolute inset-0 opacity-30" aria-hidden />
              <div
                className="absolute -end-14 -top-14 size-48 rounded-full bg-primary/15 blur-3xl"
                aria-hidden
              />
              <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start">
                <span className="flex size-16 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                  <SpaceIcon icon={space.icon} className="size-8" />
                </span>
                <div className="flex-1">
                  <p className="eyebrow">
                    <span className="h-px w-8 bg-primary" aria-hidden />
                    {t('hours')}
                  </p>
                  <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">
                    {space.openHours}
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-md border border-border bg-surface px-3 py-2.5">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                        {t('capacity')}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-2 font-semibold">
                        <Users className="size-4 text-primary" />
                        {space.capacity} {t('people')}
                      </p>
                    </div>
                    <div className="rounded-md border border-border bg-surface px-3 py-2.5">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                        {t('occupancy')}
                      </p>
                      <div className="mt-2">
                        <CrowdGauge
                          spaceId={space.id}
                          override={data.settings.crowdOverrides?.[space.id] ?? 'auto'}
                          label={t('now')}
                          compact
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Card className="p-6">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide">
                {t('traffic')}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">{t('trafficDesc')}</p>
              <div className="mt-4">
                <OccupancyChart spaceId={space.id} label={t('occupancy')} />
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide">
                {t('equipment')}
              </h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {equipment.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm"
                  >
                    <Check className="size-4 shrink-0 text-success" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <Card glow={space.reservable} className="p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {t('coach')}
              </p>
              <div className="mt-3 space-y-3">
                {coaches.length > 0 ? (
                  coaches.map((coach) => (
                    <div key={coach.id} className="flex items-center gap-3">
                      <UserAvatar />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{coach.fullName}</p>
                        <p className="truncate text-xs text-primary">
                          {coach.role[locale === 'ar' ? 'ar' : 'fr']}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">—</p>
                )}
              </div>
              <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                <Link href="/coachs">
                  <UserRoundCheck />
                  {t('coach')}
                </Link>
              </Button>
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-2">
                <CalendarCheck className="size-5 text-primary" />
                <p className="font-display text-xl font-bold uppercase tracking-wide">
                  {t('reservable')}
                </p>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {space.reservable ? t('trafficDesc') : t('notReservable')}
              </p>
              {space.reservable ? (
                <Button asChild className="mt-4 w-full">
                  <Link href="/reservation">
                    {t('book')}
                    <ArrowRight className="flip-rtl" />
                  </Link>
                </Button>
              ) : (
                <Button className="mt-4 w-full" variant="secondary" disabled>
                  {t('notReservable')}
                </Button>
              )}
              <p className="mt-3 text-center text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                {t('by')} SICCA
              </p>
            </Card>
          </aside>
        </div>
      </section>
    </>
  );
}
