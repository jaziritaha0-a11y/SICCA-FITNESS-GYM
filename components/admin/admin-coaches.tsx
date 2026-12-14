'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {CalendarCheck, MessageCircle, Star, Users} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {UserAvatar} from '@/components/ui/avatar';
import {Switch} from '@/components/ui/switch';
import {useToast} from '@/components/ui/toast';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {coachMetrics, demoToday, dateOnly} from '@/lib/admin/analytics';
import {updateCoachStatus} from '@/lib/admin/actions';
import {formatDate} from '@/lib/booking';
import {cn, formatNumber} from '@/lib/utils';
import {AdminEmpty, AdminPanel, PanelHeader} from './admin-panel';

export function AdminCoaches() {
  const t = useTranslations('admin.coaches');
  const locale = useLocale();
  const data = useDemoData();
  const {toast} = useToast();
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState<string | null>(null);
  const key = locale === 'ar' ? 'ar' : 'fr';
  const today = dateOnly(demoToday());
  const coaches = data.coaches.filter(
    (coach) => filter === 'all' || coach.status === filter
  );
  const activeCount = data.coaches.filter((coach) => coach.status === 'active').length;
  const totalSessions = data.bookings.filter(
    (booking) =>
      booking.coachId && booking.status === 'confirmed' && booking.date >= today
  ).length;

  const toggle = async (coachId: string, active: boolean) => {
    setBusy(coachId);
    try {
      await updateCoachStatus(coachId, active ? 'active' : 'leave');
      toast({title: t('updated'), variant: 'success'});
    } catch {
      toast({title: t('updateError'), variant: 'destructive'});
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">
            {t('eyebrow')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            {t('title')}
          </h1>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">
            {t('description')}
          </p>
        </div>
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="h-8 w-40 rounded-lg border border-border bg-surface px-2 text-xs outline-none focus:border-primary"
        >
          <option value="all">{t('allCoaches')}</option>
          <option value="active">{t('active')}</option>
          <option value="leave">{t('leave')}</option>
        </select>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          {label: t('totalCoaches'), value: data.coaches.length},
          {label: t('activeCoaches'), value: activeCount},
          {label: t('upcomingSessions'), value: totalSessions}
        ].map((metric) => (
          <AdminPanel key={metric.label} className="p-4">
            <p className="font-display text-2xl font-extrabold">
              {formatNumber(metric.value, locale)}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              {metric.label}
            </p>
          </AdminPanel>
        ))}
      </div>

      {coaches.length === 0 ? (
        <AdminPanel>
          <AdminEmpty label={t('noCoaches')} />
        </AdminPanel>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {coaches.map((coach) => {
            const metrics = coachMetrics(data, coach.id);
            const spaces = coach.spaceIds
              .map((id) => data.spaces.find((space) => space.id === id)?.name[key])
              .filter(Boolean);
            const nextBookings = data.bookings
              .filter(
                (booking) =>
                  booking.coachId === coach.id &&
                  booking.status === 'confirmed' &&
                  booking.date >= today
              )
              .sort((a, b) =>
                `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`)
              )
              .slice(0, 2);
            return (
              <AdminPanel key={coach.id} className="overflow-hidden">
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <UserAvatar size="lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-xl font-bold uppercase leading-tight">
                          {coach.fullName}
                        </h2>
                        <Badge variant={coach.status === 'active' ? 'success' : 'outline'}>
                          {coach.status === 'active' ? t('active') : t('leave')}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{coach.role[key]}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {coach.phone} · {t('since')} {formatDate(coach.since, locale, {year: 'numeric'})}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Switch
                        checked={coach.status === 'active'}
                        disabled={busy === coach.id}
                        onCheckedChange={(checked) => void toggle(coach.id, checked)}
                        aria-label={t('toggleStatus')}
                      />
                      <span className="text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                        {t('availability')}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-2 text-[11px] text-muted-foreground">
                    {coach.bio[key]}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {spaces.map((space) => (
                      <Badge key={space} variant="outline">
                        {space}
                      </Badge>
                    ))}
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <div className="rounded-lg border border-border bg-surface p-2">
                      <CalendarCheck className="size-3.5 text-primary" />
                      <p className="mt-1 font-display text-lg font-bold leading-none">
                        {metrics.sessions}
                      </p>
                      <p className="text-[9px] text-muted-foreground">{t('sessions')}</p>
                    </div>
                    <div className="rounded-lg border border-border bg-surface p-2">
                      <Users className="size-3.5 text-primary" />
                      <p className="mt-1 font-display text-lg font-bold leading-none">
                        {metrics.athletes}
                      </p>
                      <p className="text-[9px] text-muted-foreground">{t('athletes')}</p>
                    </div>
                    <div className="rounded-lg border border-border bg-surface p-2">
                      <Star className="size-3.5 text-primary" />
                      <p className="mt-1 font-display text-lg font-bold leading-none">
                        {metrics.satisfaction}
                      </p>
                      <p className="text-[9px] text-muted-foreground">{t('rating')}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex h-12 items-end gap-1">
                    {metrics.weekly.map((point) => {
                      const max = Math.max(1, ...metrics.weekly.map((item) => item.value));
                      return (
                        <div key={point.key} className="group flex-1">
                          <div
                            className={cn(
                              'w-full rounded-sm bg-primary/30 transition-colors group-hover:bg-primary',
                              point.value === max && point.value > 0 ? 'bg-primary' : ''
                            )}
                            style={{height: `${Math.max(8, (point.value / max) * 100)}%`}}
                            title={`${formatDate(point.key, locale)} · ${point.value}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-1 flex justify-between text-[8px] text-muted-foreground">
                    <span>{t('sevenDays')}</span>
                    <span>{t('today')}</span>
                  </div>

                  {nextBookings.length ? (
                    <div className="mt-3 space-y-1.5 border-t border-border/60 pt-2">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        {t('nextSessions')}
                      </p>
                      {nextBookings.map((booking) => (
                        <div
                          key={booking.id}
                          className="flex items-center justify-between gap-2 text-[10px]"
                        >
                          <span className="truncate">{booking.memberName}</span>
                          <span className="shrink-0 text-muted-foreground">
                            {formatDate(booking.date, locale)} · {booking.startTime}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </AdminPanel>
            );
          })}
        </div>
      )}

      <AdminPanel>
        <PanelHeader
          title={t('infoTitle')}
          subtitle={t('infoDesc')}
          action={<MessageCircle className="size-4 text-muted-foreground" />}
        />
      </AdminPanel>
    </div>
  );
}
