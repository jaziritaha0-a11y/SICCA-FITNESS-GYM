'use client';

import {useLocale, useTranslations} from 'next-intl';
import {CalendarCheck, MessageSquareText, Star, Trophy, Users} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {formatDate} from '@/lib/booking';
import {coachSchedule} from '@/lib/coach-schedule';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {coachMetrics, demoToday, dateOnly} from '@/lib/admin/analytics';
import type {AdminSession} from '@/lib/admin/session';
import {formatNumber} from '@/lib/utils';
import {AdminEmpty, AdminPanel, PanelHeader} from './admin-panel';
import {AnimatedNumber} from './admin-number';
import {MiniArea} from './admin-charts';

const days = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday'
] as const;

export function AdminCoachOverview({session}: {session: AdminSession}) {
  const t = useTranslations('admin.coach');
  const tStatus = useTranslations('status');
  const locale = useLocale();
  const data = useDemoData();
  const key = locale === 'ar' ? 'ar' : 'fr';
  const coach = data.coaches.find((item) => item.id === session.coachId);
  if (!coach) return <AdminEmpty label={t('noCoach')} />;
  const metrics = coachMetrics(data, coach.id);
  const today = dateOnly(demoToday());
  const bookings = data.bookings
    .filter(
      (booking) =>
        booking.coachId === coach.id &&
        booking.status === 'confirmed' &&
        booking.date >= today
    )
    .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
    .slice(0, 6);
  const questions = data.chatQuestions
    .filter((question) => question.status === 'forwarded')
    .slice(0, 4);
  const activeChallenges = data.challenges.filter(
    (challenge) => challenge.status === 'active'
  );
  const schedule = coachSchedule(coach);
  const spaces = coach.spaceIds
    .map((id) => data.spaces.find((space) => space.id === id)?.name[key])
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">
            {t('eyebrow')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            {coach.fullName}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {coach.role[key]} · {spaces}
          </p>
        </div>
        <Badge variant="success">{tStatus('active')}</Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {label: t('sessions'), value: metrics.sessions, icon: CalendarCheck},
          {label: t('athletes'), value: metrics.athletes, icon: Users},
          {label: t('satisfaction'), value: metrics.satisfaction, icon: Star}
        ].map((metric) => (
          <AdminPanel key={metric.label} className="p-4">
            <div className="flex items-center justify-between">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <metric.icon className="size-4" />
              </span>
              {metric.label === t('satisfaction') ? (
                <span className="text-[10px] text-muted-foreground">/ 5</span>
              ) : null}
            </div>
            <AnimatedNumber
              value={metric.value}
              decimals={metric.label === t('satisfaction') ? 1 : 0}
              className="mt-3 block font-display text-3xl font-extrabold leading-none"
            />
            <p className="mt-2 text-xs text-muted-foreground">{metric.label}</p>
          </AdminPanel>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <AdminPanel className="xl:col-span-5">
          <PanelHeader title={t('weeklySessions')} />
          <div className="p-4">
            <MiniArea data={metrics.weekly.map((point) => ({label: point.key, value: point.value}))} />
            <div className="mt-3 grid grid-cols-7 gap-1 text-center">
              {metrics.weekly.map((point) => (
                <div key={point.key}>
                  <p className="text-[9px] uppercase text-muted-foreground">
                    {formatDate(point.key, locale, {weekday: 'narrow'})}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold">{point.value}</p>
                </div>
              ))}
            </div>
          </div>
        </AdminPanel>

        <AdminPanel className="xl:col-span-7">
          <PanelHeader title={t('upcoming')} />
          <div className="space-y-2 p-3">
            {bookings.length === 0 ? (
              <AdminEmpty label={t('noBookings')} />
            ) : (
              bookings.map((booking) => {
                const space = data.spaces.find((item) => item.id === booking.spaceId);
                return (
                  <div
                    key={booking.id}
                    className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2.5"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <CalendarCheck className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">{booking.memberName}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {space?.name[key]} · {formatDate(booking.date, locale)} · {booking.startTime}
                      </p>
                    </div>
                    <Badge variant="outline">{booking.code ?? booking.id}</Badge>
                  </div>
                );
              })
            )}
          </div>
        </AdminPanel>

        <AdminPanel className="xl:col-span-5">
          <PanelHeader title={t('planning')} />
          <div className="space-y-2 p-3">
            {schedule.map((day) => (
              <div
                key={day.index}
                className="flex items-start gap-3 rounded-lg border border-border bg-surface px-3 py-2"
              >
                <span className="w-16 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {t(`days.${days[day.index]}`)}
                </span>
                <span className="flex-1 text-xs">
                  {day.slots.length ? day.slots.join(' · ') : t('rest')}
                </span>
              </div>
            ))}
          </div>
        </AdminPanel>

        <AdminPanel className="xl:col-span-4">
          <PanelHeader title={t('questions')} />
          <div className="space-y-2 p-3">
            {questions.length === 0 ? (
              <AdminEmpty label={t('noQuestions')} />
            ) : (
              questions.map((question) => (
                <div
                  key={question.id}
                  className="rounded-lg border border-border bg-surface p-3"
                >
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-primary">
                    <MessageSquareText className="size-3" />
                    {t('forwarded')}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs">{question.question}</p>
                </div>
              ))
            )}
          </div>
        </AdminPanel>

        <AdminPanel className="xl:col-span-8">
          <PanelHeader
            title={t('challenges')}
            action={<Badge variant="outline">{formatNumber(activeChallenges.length, locale)}</Badge>}
          />
          <div className="grid gap-2 p-3 sm:grid-cols-2">
            {activeChallenges.map((challenge) => (
              <div
                key={challenge.id}
                className="rounded-lg border border-border bg-surface p-3"
              >
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-primary">
                  <Trophy className="size-3" />
                  {tStatus('active')}
                </p>
                <p className="mt-1 font-display text-lg font-bold uppercase">
                  {challenge.title[key]}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {formatDate(challenge.startsAt, locale)} — {formatDate(challenge.endsAt, locale)}
                </p>
              </div>
            ))}
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}
