import type {DemoData} from '@/lib/data/types';
import {DEMO_TODAY_ISO} from '@/lib/data/seed';
import {daysBetween} from './analytics';
import type {AdminNotification} from './types';

export function buildNotifications(data: DemoData): AdminNotification[] {
  const items: AdminNotification[] = [];
  for (const booking of data.bookings.filter((item) => item.status === 'pending').slice(0, 8)) {
    items.push({
      id: `booking-${booking.id}`,
      type: 'booking',
      module: 'bookings',
      at: booking.createdAt,
      target: booking.memberName,
      meta: `${booking.date} · ${booking.startTime}`
    });
  }
  for (const product of data.products.filter(
    (item) => item.stock <= item.alertThreshold
  )) {
    items.push({
      id: `stock-${product.id}`,
      type: 'stock',
      module: 'shop',
      at: `${DEMO_TODAY_ISO}T08:00:00.000Z`,
      target: product.name,
      meta: `${product.stock} ${product.unit} · ${product.alertThreshold}`
    });
  }
  for (const member of data.members.filter(
    (item) =>
      item.status === 'active' &&
      item.endDate >= DEMO_TODAY_ISO &&
      daysBetween(DEMO_TODAY_ISO, item.endDate) <= 7
  )) {
    items.push({
      id: `expiry-${member.id}`,
      type: 'expiry',
      module: 'members',
      at: `${member.endDate}T08:00:00.000Z`,
      target: member.fullName,
      meta: member.endDate
    });
  }
  for (const question of data.chatQuestions.filter(
    (item) => item.status === 'new'
  )) {
    items.push({
      id: `question-${question.id}`,
      type: 'question',
      module: 'questions',
      at: question.createdAt,
      target: question.question,
      meta: question.locale.toUpperCase()
    });
  }
  for (const purchase of data.purchases.filter((item) => item.status === 'ordered').slice(0, 5)) {
    items.push({
      id: `purchase-${purchase.id}`,
      type: 'stock',
      module: 'purchases',
      at: purchase.orderedAt,
      target: purchase.supplierName,
      meta: `${purchase.lines.length} lignes · ${purchase.totalCost} DT`
    });
  }
  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 14);
}
