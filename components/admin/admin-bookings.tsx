'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  AlertTriangle,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  UserRound,
  X
} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle
} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {useToast} from '@/components/ui/toast';
import {formatDate, hasConfirmedConflict, timeToMinutes} from '@/lib/booking';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {addDays, dateOnly, demoToday} from '@/lib/admin/analytics';
import {
  AdminActionError,
  approveBooking,
  refuseBooking
} from '@/lib/admin/actions';
import type {AdminSession} from '@/lib/admin/session';
import type {Booking} from '@/lib/data/types';
import {cn, formatCurrency, formatNumber} from '@/lib/utils';
import {AdminEmpty, AdminPanel, PanelHeader} from './admin-panel';

const HOUR_START = 6;
const HOUR_END = 23;
const HOURS = Array.from({length: HOUR_END - HOUR_START}, (_, index) => HOUR_START + index);

const statusVariant = {
  pending: 'warning',
  confirmed: 'success',
  refused: 'destructive'
} as const;

function shiftDate(iso: string, days: number) {
  return dateOnly(addDays(new Date(`${iso}T12:00:00.000Z`), days));
}

export function AdminBookings({session}: {session: AdminSession}) {
  const t = useTranslations('admin.bookings');
  const tStatus = useTranslations('status');
  const locale = useLocale();
  const data = useDemoData();
  const {toast} = useToast();
  const [tab, setTab] = useState<'requests' | 'planning'>('requests');
  const [selectedDate, setSelectedDate] = useState(dateOnly(demoToday()));
  const [spaceId, setSpaceId] = useState('all');
  const [planningStatus, setPlanningStatus] = useState('confirmed');
  const [refusing, setRefusing] = useState<Booking | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const key = locale === 'ar' ? 'ar' : 'fr';
  const readOnly = session.role === 'coach';
  const coachSpaces = readOnly
    ? new Set(
        data.coaches.find((coach) => coach.id === session.coachId)?.spaceIds ?? []
      )
    : null;
  const coachBookings = (booking: Booking) =>
    !readOnly ||
    booking.coachId === session.coachId ||
    Boolean(coachSpaces?.has(booking.spaceId));
  const pending = data.bookings
    .filter((booking) => booking.status === 'pending' && coachBookings(booking))
    .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
  const planning = data.bookings
    .filter(
      (booking) =>
        booking.date === selectedDate &&
        coachBookings(booking) &&
        (spaceId === 'all' || booking.spaceId === spaceId) &&
        (planningStatus === 'all' || booking.status === planningStatus)
    )
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const visibleSpaces = data.spaces.filter(
    (space) =>
      (spaceId === 'all' || space.id === spaceId) &&
      (!coachSpaces || coachSpaces.has(space.id))
  );
  const confirmedToday = data.bookings.filter(
    (booking) =>
      booking.date === selectedDate &&
      booking.status === 'confirmed' &&
      coachBookings(booking)
  );
  const pendingExternalValue = pending
    .filter((booking) => booking.type === 'external_coach')
    .reduce((total, booking) => total + booking.price, 0);
  const totalHours = (HOUR_END - HOUR_START) * 60;

  const handleAction = async (booking: Booking, action: 'approve' | 'refuse') => {
    setBusy(booking.id);
    try {
      if (action === 'approve') {
        await approveBooking(booking.id);
        toast({title: t('approved'), variant: 'success'});
      } else {
        await refuseBooking(booking.id, reason);
        toast({title: t('refusedToast'), variant: 'success'});
        setRefusing(null);
        setReason('');
      }
    } catch (cause) {
      const conflict =
        cause instanceof AdminActionError &&
        (cause.code === 'conflict' || cause.code === 'full');
      toast({
        title: conflict ? t('conflict') : t('actionError'),
        variant: 'destructive'
      });
    } finally {
      setBusy(null);
    }
  };

return (
    <div className="space-y-4" data-testid="admin-bookings-panel">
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

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {label: t('pending'), value: formatNumber(pending.length, locale), icon: Clock3, tone: 'text-warning'},
          {label: t('confirmedDay'), value: formatNumber(confirmedToday.length, locale), icon: CalendarDays, tone: 'text-success'},
          {label: t('pendingValue'), value: formatCurrency(pendingExternalValue, locale), icon: UserRound, tone: 'text-primary'}
        ].map((metric) => (
          <AdminPanel key={metric.label} className="flex items-center gap-3 p-4">
            <span className={cn('flex size-9 items-center justify-center rounded-lg bg-surface', metric.tone)}>
              <metric.icon className="size-4" />
            </span>
            <div>
              <p className="font-display text-2xl font-extrabold leading-none">{metric.value}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {metric.label}
              </p>
            </div>
          </AdminPanel>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1">
          <Button
            type="button"
            size="sm"
            variant={tab === 'requests' ? 'default' : 'outline'}
            onClick={() => setTab('requests')}
            data-testid="bookings-tab-requests"
          >
            {t('requestsTab')}
            {pending.length ? <Badge variant="default">{pending.length}</Badge> : null}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={tab === 'planning' ? 'default' : 'outline'}
            onClick={() => setTab('planning')}
            data-testid="bookings-tab-planning"
          >
            {t('planningTab')}
          </Button>
        </div>
        {tab === 'planning' ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button size="icon" variant="outline" className="size-8" onClick={() => setSelectedDate(shiftDate(selectedDate, -1))}>
              <ChevronLeft className="flip-rtl" />
            </Button>
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="h-8 rounded-lg border border-border bg-surface px-2 text-xs outline-none focus:border-primary"
              aria-label={t('date')}
            />
            <Button size="icon" variant="outline" className="size-8" onClick={() => setSelectedDate(shiftDate(selectedDate, 1))}>
              <ChevronRight className="flip-rtl" />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelectedDate(dateOnly(demoToday()))}>
              {t('today')}
            </Button>
            <select
              value={spaceId}
              onChange={(event) => setSpaceId(event.target.value)}
              className="h-8 rounded-lg border border-border bg-surface px-2 text-xs outline-none focus:border-primary"
            >
              <option value="all">{t('allSpaces')}</option>
              {visibleSpaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name[key]}
                </option>
              ))}
            </select>
            <select
              value={planningStatus}
              onChange={(event) => setPlanningStatus(event.target.value)}
              className="h-8 rounded-lg border border-border bg-surface px-2 text-xs outline-none focus:border-primary"
            >
              <option value="confirmed">{tStatus('confirmed')}</option>
              <option value="pending">{tStatus('pending')}</option>
              <option value="refused">{tStatus('refused')}</option>
              <option value="all">{t('allStatuses')}</option>
            </select>
          </div>
        ) : null}
      </div>

      {tab === 'requests' ? (
        <AdminPanel>
          <PanelHeader
            title={t('requestsTitle')}
            subtitle={t('requestsDesc')}
            action={<Badge variant={pending.length ? 'warning' : 'outline'}>{pending.length}</Badge>}
          />
          {pending.length === 0 ? (
            <AdminEmpty label={t('noRequests')} />
          ) : (
            <div className="grid gap-3 p-3 lg:grid-cols-2">
              {pending.map((booking) => {
                const space = data.spaces.find((item) => item.id === booking.spaceId);
                const coach = data.coaches.find((item) => item.id === booking.coachId);
                const conflict =
                  booking.type === 'external_coach' &&
                  hasConfirmedConflict(
                    data,
                    booking.spaceId,
                    booking.date,
                    booking.startTime,
                    booking.endTime
                  );
                return (
                  <article
                    key={booking.id}
                    data-testid={`admin-booking-${booking.code ?? booking.id}`}
                    className="rounded-xl border border-border bg-surface p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={booking.type === 'external_coach' ? 'default' : 'outline'}>
                        {booking.type === 'external_coach' ? t('external') : t('slot')}
                      </Badge>
                      <Badge variant={statusVariant[booking.status]}>
                        {tStatus(booking.status)}
                      </Badge>
                      {conflict ? (
                        <Badge variant="destructive">
                          <AlertTriangle className="size-3" />
                          {t('conflictBadge')}
                        </Badge>
                      ) : null}
                      <span className="ms-auto text-[10px] font-semibold text-muted-foreground">
                        {booking.code ?? booking.id.toUpperCase()}
                      </span>
                    </div>
                    <div className="mt-2 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{booking.memberName}</p>
                        <p className="text-[10px] text-muted-foreground">{booking.phone}</p>
                      </div>
                      <p className="font-display text-lg font-extrabold text-primary">
                        {formatCurrency(booking.price, locale)}
                      </p>
                    </div>
                    <div className="mt-2 space-y-1 text-[11px] text-muted-foreground">
                      <p>
                        {space?.name[key]} · {formatDate(booking.date, locale)} ·{' '}
                        {booking.startTime}—{booking.endTime}
                      </p>
                      {booking.coachId ? (
                        <p>
                          {t('coach')}: {coach?.fullName ?? booking.coachId}
                          {booking.athletes ? ` · ${booking.athletes} ${t('athletes')}` : ''}
                        </p>
                      ) : null}
                    </div>
                    {!readOnly ? (
                      <div className="mt-3 flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          className="flex-1"
                          disabled={busy === booking.id}
                          data-testid={`admin-booking-${booking.code ?? booking.id}-validate`}
                          onClick={() => void handleAction(booking, 'approve')}
                        >
                          <Check />
                          {t('approve')}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          disabled={busy === booking.id}
                          onClick={() => {
                            setRefusing(booking);
                            setReason('');
                          }}
                        >
                          <X />
                          {t('refuse')}
                        </Button>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </AdminPanel>
      ) : (
        <AdminPanel>
          <PanelHeader
            title={t('dayPlanning', {date: formatDate(selectedDate, locale)})}
            subtitle={t('planningDesc')}
            action={<Badge variant="outline">{planning.length}</Badge>}
          />
          <div className="overflow-x-auto">
            <div className="min-w-[1000px]" dir="ltr">
              <div className="flex border-b border-border/70">
                <div className="w-36 shrink-0 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {t('space')}
                </div>
                <div className="flex flex-1">
                  {HOURS.map((hour) => (
                    <div
                      key={hour}
                      className="flex-1 border-s border-border/40 px-1 py-2 text-center text-[9px] text-muted-foreground"
                    >
                      {String(hour).padStart(2, '0')}:00
                    </div>
                  ))}
                </div>
              </div>
              {visibleSpaces.map((space) => {
                const spaceBookings = planning.filter((booking) => booking.spaceId === space.id);
                const [open, close] = space.openHours.split('—').map((value) => value.trim());
                const openMin = Math.max(HOUR_START * 60, timeToMinutes(open));
                const closeMin = Math.min(HOUR_END * 60, timeToMinutes(close));
                return (
                  <div key={space.id} className="flex border-b border-border/50 last:border-0">
                    <div className="w-36 shrink-0 px-3 py-2.5">
                      <p className="text-xs font-semibold">{space.name[key]}</p>
                      <p className="text-[9px] text-muted-foreground">{space.openHours}</p>
                    </div>
                    <div className="relative h-14 flex-1">
                      <div className="absolute inset-0 flex">
                        {HOURS.map((hour) => (
                          <div
                            key={hour}
                            className={cn(
                              'h-full flex-1 border-s border-border/30',
                              hour * 60 < openMin || hour * 60 >= closeMin ? 'bg-surface/30' : ''
                            )}
                          />
                        ))}
                      </div>
                      {spaceBookings.map((booking) => {
                        const start = Math.max(openMin, timeToMinutes(booking.startTime));
                        const end = Math.min(closeMin, timeToMinutes(booking.endTime));
                        const left = ((start - HOUR_START * 60) / totalHours) * 100;
                        const width = Math.max(3, ((end - start) / totalHours) * 100);
                        return (
                          <div
                            key={booking.id}
                            data-testid={`admin-booking-${booking.code ?? booking.id}`}
                            title={`${booking.memberName} · ${booking.startTime}—${booking.endTime}`}
                            className={cn(
                              'absolute top-1.5 bottom-1.5 overflow-hidden rounded-md border px-1.5 py-1 text-[9px] leading-tight shadow-sm',
                              booking.status === 'confirmed'
                                ? 'border-primary/50 bg-primary/15 text-foreground'
                                : booking.status === 'refused'
                                  ? 'border-destructive/40 bg-destructive/10 text-destructive'
                                  : 'border-warning/40 bg-warning/10 text-warning'
                            )}
                            style={{left: `${left}%`, width: `${width}%`}}
                          >
                            <p className="truncate font-semibold">{booking.memberName}</p>
                            <p className="truncate opacity-80">
                              {booking.startTime}—{booking.endTime}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {planning.length === 0 ? (
            <div className="border-t border-border/60">
              <AdminEmpty label={t('noPlanning')} />
            </div>
          ) : null}
        </AdminPanel>
      )}

      <Dialog open={Boolean(refusing)} onOpenChange={(open) => !open && setRefusing(null)}>
        <DialogContent className="max-w-sm">
          <DialogTitle className="font-display text-2xl font-extrabold uppercase">
            {t('refuseTitle')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {refusing?.memberName} ·{' '}
            {refusing ? formatDate(refusing.date, locale) : ''} · {refusing?.startTime}
          </DialogDescription>
          <form
            className="mt-4 space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (refusing) void handleAction(refusing, 'refuse');
            }}
          >
            <label className="block space-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <span>{t('reason')}</span>
              <Input
                data-testid="booking-refuse-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="h-9"
                required
              />
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRefusing(null)}>
                {t('cancel')}
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={Boolean(busy)}
                data-testid="booking-refuse-confirm"
              >
                {t('refuse')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

