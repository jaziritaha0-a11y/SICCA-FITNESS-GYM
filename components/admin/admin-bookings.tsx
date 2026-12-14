'use client';

import {useTranslations} from 'next-intl';
import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';
import {formatDate} from '@/lib/booking';
import {formatCurrency} from '@/lib/utils';
import type {Booking, Space} from '@/lib/data/types';

const statusVariant = {
  pending: 'warning',
  confirmed: 'success',
  refused: 'destructive'
} as const;

export function AdminBookings({
  bookings,
  spaces,
  locale,
  limit
}: {
  bookings: Booking[];
  spaces: Space[];
  locale: string;
  limit?: number;
}) {
  const t = useTranslations('admin');
  const tStatus = useTranslations('status');
  const rows = [...bookings]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit ?? bookings.length);

  return (
    <div className="space-y-2">
      {rows.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">{t('empty')}</Card>
      ) : (
        rows.map((booking) => {
          const space = spaces.find((item) => item.id === booking.spaceId);
          return (
            <Card
              key={booking.id}
              data-testid={`admin-booking-${booking.code ?? booking.id}`}
              className="grid gap-2 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-primary">
                    {booking.code ?? booking.id}
                  </span>
                  <Badge variant="outline">
                    {booking.type === 'slot' ? t('slot') : t('external')}
                  </Badge>
                  <Badge variant={statusVariant[booking.status]}>
                    {tStatus(booking.status)}
                  </Badge>
                </div>
                <p className="mt-1 truncate text-sm font-semibold">
                  {booking.memberName} · {booking.phone}
                </p>
              </div>
              <div className="text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">
                  {space?.name[locale === 'ar' ? 'ar' : 'fr'] ?? booking.spaceId}
                </p>
                <p>
                  {formatDate(booking.date, locale)} · {booking.startTime} —{' '}
                  {booking.endTime}
                </p>
              </div>
              <div className="text-end">
                <p className="font-display text-lg font-extrabold text-primary">
                  {formatCurrency(booking.price, locale)}
                </p>
                {booking.durationHours ? (
                  <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                    {booking.durationHours} h
                    {booking.athletes ? ` · ${booking.athletes}` : ''}
                  </p>
                ) : null}
              </div>
            </Card>
          );
        })
      )}
    </div>
  );
}
