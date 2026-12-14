'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {CalendarDays, CheckCircle2, Loader2} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {
  BookingError,
  createSlotBooking,
  formatDate,
  localPhone,
  remainingSpots
} from '@/lib/booking';
import type {Booking, Slot} from '@/lib/data/types';

const BOOKABLE = ['piscine', 'gymnastique'];

export function SlotBookingPanel({initialSpace}: {initialSpace?: string}) {
  const t = useTranslations('bookingPage');
  const locale = useLocale();
  const data = useDemoData();
  const spaces = data.spaces.filter(
    (space) => space.active && BOOKABLE.includes(space.slug)
  );
  const initial = spaces.find((space) => space.slug === initialSpace) ?? spaces[0];
  const [spaceId, setSpaceId] = useState(initial?.id ?? '');
  const [date, setDate] = useState<string | null>(null);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);

  const space = spaces.find((item) => item.id === spaceId) ?? spaces[0];
  const dates = [
    ...new Set(
      data.slots
        .filter((slot) => slot.spaceId === space?.id)
        .map((slot) => slot.date)
    )
  ].sort();
  const activeDate = date && dates.includes(date) ? date : dates[0];
  const slots = data.slots
    .filter((slot) => slot.spaceId === space?.id && slot.date === activeDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const selectedSlot = data.slots.find((slot) => slot.id === slotId) ?? null;
  const available = selectedSlot
    ? remainingSpots(selectedSlot, data.bookings)
    : 0;

  const chooseSpace = (id: string) => {
    setSpaceId(id);
    setDate(null);
    setSlotId(null);
    setBooking(null);
    setError(null);
  };

  const chooseDate = (value: string) => {
    setDate(value);
    setSlotId(null);
    setError(null);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!selectedSlot) {
      setError(t('selected'));
      return;
    }
    if (!name.trim() || !localPhone(phone)) {
      setError(t('invalidPhone'));
      return;
    }
    setSubmitting(true);
    try {
      const created = await createSlotBooking({
        slotId: selectedSlot.id,
        name,
        phone
      });
      setBooking(created);
      setName('');
      setPhone('');
      setSlotId(null);
    } catch (cause) {
      setError(
        cause instanceof BookingError && cause.code === 'full'
          ? t('full')
          : t('error')
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (booking) {
    return (
      <Card glow className="p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="size-6" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide">
              {t('successTitle')}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{t('successDesc')}</p>
          </div>
        </div>
        <div className="mt-6 grid gap-3 rounded-lg border border-border bg-surface p-5 sm:grid-cols-2">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {t('code')}
            </p>
            <p
              data-testid="slot-success-code"
              className="mt-1 font-display text-2xl font-extrabold text-primary"
            >
              {booking.code}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {t('summary')}
            </p>
            <p className="mt-1 text-sm font-semibold">
              {space?.name[locale === 'ar' ? 'ar' : 'fr']} · {formatDate(booking.date, locale)}
            </p>
            <p className="text-xs text-muted-foreground">
              {booking.startTime} — {booking.endTime} · {booking.memberName}
            </p>
          </div>
        </div>
        <Button className="mt-5" variant="outline" onClick={() => setBooking(null)}>
          {t('newBooking')}
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <CalendarDays className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide">
              {t('slotsTitle')}
            </h2>
            <p className="text-xs text-muted-foreground">{t('slotsDesc')}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {spaces.map((item) => {
            const active = item.id === space?.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`slot-space-${item.slug}`}
                onClick={() => chooseSpace(item.id)}
                aria-pressed={active}
                className={`flex items-center justify-between rounded-md border px-4 py-3 text-start text-sm transition-colors ${
                  active
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-surface text-muted-foreground hover:border-primary/50'
                }`}
              >
                <span className="font-semibold">
                  {item.name[locale === 'ar' ? 'ar' : 'fr']}
                </span>
                <Badge variant={active ? 'default' : 'outline'}>
                  {item.capacity} {t('capacity')}
                </Badge>
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {t('date')}
          </p>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-2">
            {dates.map((value) => {
              const active = value === activeDate;
              return (
                <button
                  key={value}
                  type="button"
                  data-testid={`slot-date-${value}`}
                  onClick={() => chooseDate(value)}
                  aria-pressed={active}
                  className={`min-w-[104px] shrink-0 rounded-md border px-3 py-3 text-center transition-colors ${
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-surface text-muted-foreground hover:border-primary/50'
                  }`}
                >
                  <span className="block text-[10px] uppercase tracking-[0.12em]">
                    {formatDate(value, locale, {weekday: 'short'})}
                  </span>
                  <span className="mt-1 block font-display text-xl font-extrabold tabular-nums">
                    {formatDate(value, locale, {day: 'numeric', month: 'short'})}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {t('slot')}
          </p>
          {slots.length > 0 ? (
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {slots.map((slot) => (
                <SlotButton
                  key={slot.id}
                  slot={slot}
                  bookingsCount={data.bookings}
                  active={slot.id === slotId}
                  onSelect={() => {
                    setSlotId(slot.id);
                    setError(null);
                  }}
                />
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-md border border-border bg-surface p-4 text-sm text-muted-foreground">
              {t('emptySlots')}
            </p>
          )}
        </div>
      </Card>

      {selectedSlot ? (
        <Card glow className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
                {t('selected')}
              </p>
              <h3 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-wide">
                {formatDate(selectedSlot.date, locale)} · {selectedSlot.startTime} —{' '}
                {selectedSlot.endTime}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {space?.name[locale === 'ar' ? 'ar' : 'fr']} ·{' '}
                {t('placesLeft', {count: available})}
              </p>
            </div>
            <Badge variant={available > 0 ? 'success' : 'destructive'}>
              {available > 0 ? t('noConflict') : t('full')}
            </Badge>
          </div>

          <form onSubmit={submit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="slot-name" className="text-xs font-semibold">
                  {t('name')}
                </label>
                <Input
                  id="slot-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={t('namePlaceholder')}
                  autoComplete="name"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="slot-phone" className="text-xs font-semibold">
                  {t('phone')}
                </label>
                <Input
                  id="slot-phone"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder={t('phonePlaceholder')}
                  inputMode="tel"
                  autoComplete="tel"
                  required
                />
                <p className="text-[10px] text-muted-foreground">{t('phoneHint')}</p>
              </div>
            </div>
            {error ? (
              <p role="alert" className="text-xs font-semibold text-destructive">
                {error}
              </p>
            ) : null}
            <Button
              type="submit"
              className="w-full"
              disabled={submitting || available <= 0}
              data-testid="slot-submit"
            >
              {submitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}
              {submitting ? t('confirming') : t('confirm')}
            </Button>
            <p className="text-center text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {t('pendingNote')}
            </p>
          </form>
        </Card>
      ) : null}
    </div>
  );
}

function SlotButton({
  slot,
  bookingsCount,
  active,
  onSelect
}: {
  slot: Slot;
  bookingsCount: ReturnType<typeof useDemoData>['bookings'];
  active: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations('bookingPage');
  const remaining = remainingSpots(slot, bookingsCount);
  const full = remaining <= 0;

  return (
    <button
      type="button"
      data-testid={`slot-time-${slot.startTime.replace(':', '')}`}
      data-slot-id={slot.id}
      disabled={full}
      onClick={onSelect}
      aria-pressed={active}
      className={`rounded-md border px-3 py-3 text-start transition-colors ${
        full
          ? 'cursor-not-allowed border-border bg-surface/50 text-muted-foreground/50'
          : active
            ? 'border-primary bg-primary/15 text-primary'
            : 'border-border bg-surface text-foreground hover:border-primary/50'
      }`}
    >
      <span className="block font-display text-lg font-bold tabular-nums">
        {slot.startTime} — {slot.endTime}
      </span>
      <span className="mt-1 block text-[10px] uppercase tracking-[0.12em]">
        {full ? t('full') : t('placesLeft', {count: remaining})}
      </span>
    </button>
  );
}
