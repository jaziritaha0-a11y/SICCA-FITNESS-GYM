'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  BadgeCheck,
  CalendarDays,
  Clock3,
  MessageCircle,
  Star
} from 'lucide-react';
import {PageHeader} from '@/components/sections/page-header';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {UserAvatar} from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {coachSchedule} from '@/lib/coach-schedule';
import {cn} from '@/lib/utils';
import {whatsappUrl} from '@/lib/whatsapp';
import type {Coach} from '@/lib/data';

export function CoachesPage() {
  const t = useTranslations('coachesPage');
  const locale = useLocale();
  const data = useDemoData();
  const [spaceFilter, setSpaceFilter] = useState('all');
  const coaches = data.coaches.filter((coach) => coach.status === 'active');
  const filterSpaces = data.spaces.filter(
    (space) =>
      space.active &&
      coaches.some((coach) => coach.spaceIds.includes(space.id))
  );
  const filtered =
    spaceFilter === 'all'
      ? coaches
      : coaches.filter((coach) => coach.spaceIds.includes(spaceFilter));

  return (
    <>
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        aside={
          <Badge variant="outline">
            <BadgeCheck className="size-3.5" />
            {coaches.length} {t('count')}
          </Badge>
        }
      />

      <section className="container py-10 sm:py-14">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSpaceFilter('all')}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
              spaceFilter === 'all'
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:border-primary/40'
            )}
          >
            {t('all')}
          </button>
          {filterSpaces.map((space) => (
              <button
                key={space.id}
                type="button"
                onClick={() => setSpaceFilter(space.id)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                  spaceFilter === space.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border text-muted-foreground hover:border-primary/40'
                )}
              >
                {space.name[locale === 'ar' ? 'ar' : 'fr']}
              </button>
            ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((coach) => (
            <CoachCard key={coach.id} coach={coach} />
          ))}
        </div>
      </section>
    </>
  );
}

function CoachCard({coach}: {coach: Coach}) {
  const t = useTranslations('coachesPage');
  const locale = useLocale();
  const data = useDemoData();
  const days = t.raw('days') as string[];
  const schedule = coachSchedule(coach);
  const startYear = Number(coach.since.slice(0, 4));
  const years = Math.max(1, 2026 - startYear);
  const specialties = data.spaces.filter((space) => coach.spaceIds.includes(space.id));
  const message = `${coach.fullName} — ${t('book')}`;

  return (
    <Card className="flex h-full flex-col overflow-hidden p-5">
      <div className="flex items-start justify-between">
        <UserAvatar size="lg" />
        <BadgeCheck className="size-5 text-primary" aria-hidden />
      </div>
      <h2 className="mt-4 font-display text-xl font-bold uppercase leading-tight tracking-wide">
        {coach.fullName}
      </h2>
      <p className="mt-1 text-sm font-medium text-primary">
        {coach.role[locale === 'ar' ? 'ar' : 'fr']}
      </p>
      <p className="mt-3 flex-1 text-xs leading-relaxed text-muted-foreground">
        {coach.bio[locale === 'ar' ? 'ar' : 'fr']}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {specialties.map((space) => (
          <span
            key={space.id}
            className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground"
          >
            {space.name[locale === 'ar' ? 'ar' : 'fr']}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Star className="size-3.5 fill-warning text-warning" />
        <span className="font-semibold text-foreground">
          {years} {t('experience')}
        </span>
        <span className="text-border">|</span>
        <span>
          {t('since')} {startYear}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <CalendarDays />
              {t('planning')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{coach.fullName}</DialogTitle>
              <DialogDescription>
                {t('schedule')} — {t('scheduleDesc')}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5">
              {schedule.map((day) => (
                <div
                  key={day.index}
                  className="flex flex-col gap-1 rounded-md border border-border bg-surface px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="text-xs font-semibold">{days[day.index]}</span>
                  {day.slots.length > 0 ? (
                    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock3 className="size-3.5 text-primary" />
                      {day.slots.join(' · ')}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button asChild>
                <a
                  href={whatsappUrl(data.settings.whatsapp, message)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle />
                  {t('book')}
                </a>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button asChild size="sm">
          <a
            href={whatsappUrl(data.settings.whatsapp, message)}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle />
            WhatsApp
          </a>
        </Button>
      </div>
    </Card>
  );
}
