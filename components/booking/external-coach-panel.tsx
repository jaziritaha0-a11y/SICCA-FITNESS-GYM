'use client';

import {useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  UserRoundCheck
} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {useDemoData} from '@/lib/hooks/use-demo-data';
import {formatCurrency} from '@/lib/utils';
import {DEMO_TODAY_ISO} from '@/lib/data';
import {
  BookingError,
  addHours,
  createExternalCoachBooking,
  externalCoachPrice,
  externalCoachRate,
  formatDate,
  hasConfirmedConflict,
  localPhone,
  nextDates,
  spaceStartTimes,
  timeToMinutes
} from '@/lib/booking';
import type {Booking} from '@/lib/data/types';

const BOOKABLE = ['boxe', 'gymnastique', 'piscine'];

export function ExternalCoachPanel({initialSpace}: {initialSpace?: string}) {
  const t = useTranslations('bookingPage');
  const locale = useLocale();
  const data = useDemoData();
  const spaces = data.spaces.filter(
    (space) => space.active && BOOKABLE.includes(space.slug)
  );
  const initial = spaces.find((space) => space.slug === initialSpace) ?? spaces[0];
  const dates = nextDates(DEMO_TODAY_ISO);
  const [spaceId, setSpaceId] = useState(initial?.id ?? '');
  const [date, setDate] = useState(dates[0]);
  const [start, setStart] = useState('18:00');
  const [duration, setDuration] = useState(1);
  const [athletes, setAthletes] = useState(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);

  const space = spaces.find((item) => item.id === spaceId) ?? spaces[0];
  const closing = space ? timeToMinutes(space.openHours.split('—')[1].trim()) : 22 * 60;
  const allowedStarts = space
    ? spaceStartTimes(space).filter(
        (value) => timeToMinutes(addHours(value, duration)) <= closing
      )
    : [];
  const activeStart = allowedStarts.includes(start) ? start : allowedStarts[0];
  const endTime = activeStart ? addHours(activeStart, duration) : '—';
  const price = space ? externalCoachPrice(data.settings, space.slug, duration, athletes) : 0;
  const rate = space ? externalCoachRate(data.settings, space.slug) : 0;
  const conflict =
    space && activeStart
      ? hasConfirmedConflict(data, space.id, date, activeStart, endTime)
      : false;

  const chooseSpace = (id: string) => {
    setSpaceId(id);
    setBooking(null);
    setError(null);
    setStart('18:00');
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!activeStart || !space) {
      setError(t('error'));
      return;
    }
    if (!name.trim() || !localPhone(phone)) {
      setError(t('invalidPhone'));
      return;
    }
    if (conflict) {
      setError(t('conflict'));
      return;
    }
    setSubmitting(true);
    try {
      const created = await createExternalCoachBooking({
        spaceId: space.id,
        date,
        startTime: activeStart,
        duration,
        athletes,
        name,
        phone
      });
      setBooking(created);
      setName('');
      setPhone('');
    } catch (cause) {
      setError(
        cause instanceof BookingError && cause.code === 'conflict'
          ? t('conflict')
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
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-warning/15 text-warning">
            <CheckCircle2 className="size-6" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide">
              {t('externalSuccessTitle')}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('externalSuccessDesc')}
            </p>
          </div>
        </div>
        <div className="mt-6 grid gap-3 rounded-lg border border-border bg-surface p-5 sm:grid-cols-2">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {t('code')}
            </p>
            <p
              data-testid="external-success-code"
              className="mt-1 font-display text-2xl font-extrabold text-primary"
            >
              {booking.code}
            </p>
            <Badge variant="warning" className="mt-2">
              {t('pending')}
            </Badge>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {t('summary')}
            </p>
            <p className="mt-1 text-sm font-semibold">
              {space?.name[locale === 'ar' ? 'ar' : 'fr']} · {formatDate(booking.date, locale)}
            </p>
            <p className="text-xs text-muted-foreground">
              {booking.startTime} — {booking.endTime} · {booking.athletes}{' '}
              {t('athletes')} · {formatCurrency(booking.price, locale)}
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
    <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr] lg:items-start">
      <Card className="p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <UserRoundCheck className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide">
              {t('externalTitle')}
            </h2>
            <p className="text-xs text-muted-foreground">{t('externalDesc')}</p>
          </div>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {t('space')}
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {spaces.map((item) => {
                const active = item.id === space?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`ext-space-${item.slug}`}
                    aria-pressed={active}
                    onClick={() => chooseSpace(item.id)}
                    className={`rounded-md border px-3 py-3 text-sm font-semibold transition-colors ${
                      active
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-surface text-muted-foreground hover:border-primary/50'
                    }`}
                  >
                    {item.name[locale === 'ar' ? 'ar' : 'fr']}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('date')} htmlFor="ext-date">
              <select
                id="ext-date"
                data-testid="ext-date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="h-11 w-full rounded-md border border-input bg-surface px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {dates.map((value) => (
                  <option key={value} value={value}>
                    {formatDate(value, locale, {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short'
                    })}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={t('startTime')} htmlFor="ext-start">
              <select
                id="ext-start"
                data-testid="ext-start"
                value={activeStart}
                onChange={(event) => setStart(event.target.value)}
                className="h-11 w-full rounded-md border border-input bg-surface px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {allowedStarts.map((value) => (
                  <option key={value} value={value}>
                    {value} — {addHours(value, duration)}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={t('duration')} htmlFor="ext-duration">
              <select
                id="ext-duration"
                data-testid="ext-duration"
                value={duration}
                onChange={(event) => setDuration(Number(event.target.value))}
                className="h-11 w-full rounded-md border border-input bg-surface px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {[1, 2, 3].map((value) => (
                  <option key={value} value={value}>
                    {value === 1 ? t('hour') : t('hours', {count: value})}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={t('athletes')} htmlFor="ext-athletes">
              <select
                id="ext-athletes"
                data-testid="ext-athletes"
                value={athletes}
                onChange={(event) => setAthletes(Number(event.target.value))}
                className="h-11 w-full rounded-md border border-input bg-surface px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {[1, 2, 3, 4, 5, 6].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('name')} htmlFor="ext-name">
              <Input
                id="ext-name"
                data-testid="ext-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t('namePlaceholder')}
                autoComplete="name"
                required
              />
            </Field>
            <Field label={t('phone')} htmlFor="ext-phone">
              <Input
                id="ext-phone"
                data-testid="ext-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder={t('phonePlaceholder')}
                inputMode="tel"
                autoComplete="tel"
                required
              />
              <p className="text-[10px] text-muted-foreground">{t('phoneHint')}</p>
            </Field>
          </div>

          <div
            className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
              conflict
                ? 'border-destructive/40 bg-destructive/10 text-destructive'
                : 'border-success/30 bg-success/10 text-success'
            }`}
          >
            {conflict ? (
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            ) : (
              <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            )}
            <span>
              <strong>{conflict ? t('conflict') : t('noConflict')}</strong>{' '}
              {conflict ? t('conflictHint') : `${activeStart} — ${endTime}`}
            </span>
          </div>

          {error ? (
            <p role="alert" className="text-xs font-semibold text-destructive">
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            className="w-full"
            disabled={submitting || conflict}
            data-testid="ext-submit"
          >
            {submitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 />}
            {submitting ? t('submitting') : t('submitExternal')}
          </Button>
          <p className="text-center text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {t('pendingNote')}
          </p>
        </form>
      </Card>

      <Card className="p-6 lg:sticky lg:top-24">
        <Badge variant="outline">{t('price')}</Badge>
        <p className="mt-3 font-display text-5xl font-extrabold leading-none text-primary">
          {formatCurrency(price, locale)}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">{t('priceHint')}</p>
        <dl className="mt-5 space-y-2 border-t border-border pt-4 text-xs">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">{t('rate')}</dt>
            <dd className="font-semibold">{formatCurrency(rate, locale)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">{t('extraAthlete')}</dt>
            <dd className="font-semibold">
              +{formatCurrency(data.settings.externalCoachRates.extraAthlete, locale)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">{t('duration')}</dt>
            <dd className="font-semibold">
              {duration} {t('hourShort')}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-border pt-2 text-sm">
            <dt className="font-semibold">{t('total')}</dt>
            <dd className="font-display text-xl font-extrabold text-primary">
              {formatCurrency(price, locale)}
            </dd>
          </div>
        </dl>
        <p className="mt-4 rounded-md border border-warning/30 bg-warning/10 p-3 text-[11px] leading-relaxed text-warning">
          {t('pendingNote')}
        </p>
      </Card>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  children
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-xs font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}
