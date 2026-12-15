import {repository} from '@/lib/data';
import type {AppSettings, Booking, DemoData, Slot, Space} from '@/lib/data/types';

const DAY = 86_400_000;

export class BookingError extends Error {
  code: 'validation' | 'full' | 'conflict' | 'not_found';

  constructor(code: BookingError['code'], message: string) {
    super(message);
    this.code = code;
  }
}

export function localPhone(value: string) {
  const digits = value.replace(/\D/g, '');
  const local = digits.startsWith('216') && digits.length === 11 ? digits.slice(3) : digits;
  return /^[2-9]\d{7}$/.test(local) ? local : null;
}

export function formatPhone(value: string) {
  const local = localPhone(value);
  if (!local) return null;
  return `+216 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
}

export function reference(prefix: string) {
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  const random = Math.floor(Math.random() * 900 + 100);
  return `${prefix}-${stamp}${random}`;
}

export function nextDates(fromIso: string, count = 14) {
  const start = new Date(`${fromIso}T12:00:00.000Z`);
  return Array.from({length: count}, (_, index) =>
    new Date(start.getTime() + index * DAY).toISOString().slice(0, 10)
  );
}

export function formatDate(
  iso: string,
  locale: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  }
) {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-TN-u-nu-latn' : 'fr-FR', {
    ...options,
    timeZone: 'UTC'
  }).format(new Date(`${iso.slice(0, 10)}T12:00:00.000Z`));
}

export function timeToMinutes(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

export function addHours(start: string, duration: number) {
  const total = timeToMinutes(start) + duration * 60;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(
    total % 60
  ).padStart(2, '0')}`;
}

export function countBooked(slotId: string, bookings: Booking[]) {
  return bookings.filter(
    (booking) => booking.slotId === slotId && booking.status === 'confirmed'
  ).length;
}

export function remainingSpots(slot: Slot, bookings: Booking[]) {
  return Math.max(0, slot.capacity - countBooked(slot.id, bookings));
}

export function spaceStartTimes(space: Space) {
  const [start, end] = space.openHours.split('—').map((value) => value.trim());
  const from = Number(start.slice(0, 2));
  const to = Number(end.slice(0, 2));
  const times: string[] = [];
  for (let hour = from; hour < to; hour += 1) {
    times.push(`${String(hour).padStart(2, '0')}:00`);
  }
  return times;
}

export function hasConfirmedConflict(
  data: DemoData,
  spaceId: string,
  date: string,
  startTime: string,
  endTime: string
) {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  return data.bookings.some((booking) => {
    if (booking.spaceId !== spaceId || booking.date !== date) return false;
    if (booking.status !== 'confirmed') return false;
    const otherStart = timeToMinutes(booking.startTime);
    const otherEnd = timeToMinutes(booking.endTime);
    return start < otherEnd && end > otherStart;
  });
}

export function externalCoachRate(settings: AppSettings, slug: string) {
  if (slug === 'piscine') return settings.externalCoachRates.piscinePerHour;
  if (slug === 'boxe') return settings.externalCoachRates.boxePerHour;
  return settings.externalCoachRates.gymPerHour;
}

export function externalCoachPrice(
  settings: AppSettings,
  slug: string,
  duration: number,
  athletes: number
) {
  const rate = externalCoachRate(settings, slug);
  const extra = Math.max(0, athletes - 1) * settings.externalCoachRates.extraAthlete;
  return (rate + extra) * duration;
}

export async function createSlotBooking(input: {
  slotId: string;
  name: string;
  phone: string;
}) {
  const name = input.name.trim();
  const phone = formatPhone(input.phone);
  if (!name || !phone) throw new BookingError('validation', 'invalid_fields');

  const data = await repository.snapshot();
  const slot = data.slots.find((item) => item.id === input.slotId);
  if (!slot) throw new BookingError('not_found', 'slot_not_found');
  if (remainingSpots(slot, data.bookings) <= 0) {
    throw new BookingError('full', 'slot_full');
  }

  const booking: Booking = {
    id: `book-${reference('WEB')}`,
    code: reference('SIC'),
    type: 'slot',
    spaceId: slot.spaceId,
    slotId: slot.id,
    memberName: name,
    phone,
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    durationHours: 1,
    status: 'confirmed',
    price: 0,
    createdAt: new Date().toISOString(),
    notes: 'Réservation de créneau en ligne'
  };

  await repository.bookings.create(booking);
  return booking;
}

export async function createExternalCoachBooking(input: {
  spaceId: string;
  date: string;
  startTime: string;
  duration: number;
  athletes: number;
  name: string;
  phone: string;
}) {
  const name = input.name.trim();
  const phone = formatPhone(input.phone);
  if (!name || !phone) throw new BookingError('validation', 'invalid_fields');
  if (input.duration < 1 || input.duration > 3) {
    throw new BookingError('validation', 'invalid_duration');
  }
  if (input.athletes < 1 || input.athletes > 6) {
    throw new BookingError('validation', 'invalid_athletes');
  }

  const data = await repository.snapshot();
  const space = data.spaces.find(
    (item) => item.id === input.spaceId && item.active && item.reservable
  );
  if (!space || !['boxe', 'gymnastique', 'piscine'].includes(space.slug)) {
    throw new BookingError('not_found', 'space_not_found');
  }

  const endTime = addHours(input.startTime, input.duration);
  if (hasConfirmedConflict(data, space.id, input.date, input.startTime, endTime)) {
    throw new BookingError('conflict', 'booking_conflict');
  }

  const price = externalCoachPrice(data.settings, space.slug, input.duration, input.athletes);
  const booking: Booking = {
    id: `book-${reference('EXT')}`,
    code: reference('SIC'),
    type: 'external_coach',
    spaceId: space.id,
    memberName: name,
    phone,
    date: input.date,
    startTime: input.startTime,
    endTime,
    durationHours: input.duration,
    athletes: input.athletes,
    status: 'pending',
    price,
    createdAt: new Date().toISOString(),
    notes: `Coach externe — ${input.athletes} athlète(s), ${input.duration} h`
  };

  await repository.bookings.create(booking);
  return booking;
}
