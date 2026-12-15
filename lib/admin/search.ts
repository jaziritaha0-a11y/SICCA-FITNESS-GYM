import type {DemoData} from '@/lib/data/types';
import type {AdminModule, AdminSearchResult} from './types';

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u065F]/g, '')
    .toLowerCase()
    .trim();
}

export function searchAdmin(
  data: DemoData,
  locale: string,
  rawQuery: string,
  role: 'admin' | 'coach',
  coachId?: string
): AdminSearchResult[] {
  const query = normalize(rawQuery);
  if (query.length < 2) return [];
  const key = locale === 'ar' ? 'ar' : 'fr';
  const allowed = new Set<AdminModule>(
    role === 'coach'
      ? ['bookings', 'members', 'questions', 'challenges']
      : [
          'members',
          'plans',
          'shop',
          'bookings',
          'spaces',
          'coaches',
          'challenges',
          'questions',
          'purchases',
          'expenses',
          'profit',
          'receipts',
          'activityJournal',
          'exports'
        ]
  );
  const coachBookings =
    role === 'coach'
      ? new Set(
          data.bookings
            .filter((booking) => booking.coachId === coachId)
            .map((booking) => booking.id)
        )
      : null;
  const coachAthletes =
    role === 'coach'
      ? new Set(
          data.bookings
            .filter((booking) => booking.coachId === coachId)
            .map((booking) => booking.memberId)
            .filter(Boolean)
        )
      : null;
  const results: AdminSearchResult[] = [];

  const push = (
    module: AdminModule,
    id: string,
    label: string,
    meta: string,
    haystack: string
  ) => {
    if (!allowed.has(module)) return;
    if (!normalize(haystack).includes(query)) return;
    results.push({id, module, label, meta, query: label});
  };

  for (const member of data.members) {
    if (coachAthletes && !coachAthletes.has(member.id)) continue;
    push(
      'members',
      member.id,
      member.fullName,
      member.phone,
      `${member.fullName} ${member.phone} ${member.email}`
    );
  }
  for (const booking of data.bookings) {
    if (coachBookings && !coachBookings.has(booking.id)) continue;
    push(
      'bookings',
      booking.id,
      booking.code ?? booking.memberName,
      `${booking.memberName} · ${booking.date}`,
      `${booking.code ?? ''} ${booking.memberName} ${booking.phone} ${booking.date}`
    );
  }
  for (const product of data.products) {
    push(
      'shop',
      product.id,
      product.name,
      `${product.stock} ${product.unit}`,
      `${product.name} ${product.brand}`
    );
  }
  for (const order of data.orders) {
    push(
      'shop',
      order.id,
      order.id.toUpperCase(),
      order.customerName,
      `${order.id} ${order.customerName} ${order.phone}`
    );
  }
  for (const question of data.chatQuestions) {
    if (role === 'coach' && question.status !== 'forwarded') continue;
    push('questions', question.id, question.question, question.locale.toUpperCase(), question.question);
  }
  for (const plan of data.plans) {
    push('plans', plan.id, plan.name[key], `${plan.priceMonthly} DT`, `${plan.name.fr} ${plan.name.ar}`);
  }
  for (const space of data.spaces) {
    push('spaces', space.id, space.name[key], space.openHours, `${space.name.fr} ${space.name.ar}`);
  }
  for (const coach of data.coaches) {
    push('coaches', coach.id, coach.fullName, coach.role[key], `${coach.fullName} ${coach.role.fr} ${coach.role.ar}`);
  }
  for (const challenge of data.challenges) {
    push('challenges', challenge.id, challenge.title[key], challenge.status, `${challenge.title.fr} ${challenge.title.ar}`);
  }
  for (const supplier of data.suppliers) {
    push('purchases', supplier.id, supplier.name, supplier.contactName, `${supplier.name} ${supplier.contactName} ${supplier.phone} ${supplier.email}`);
  }
  for (const purchase of data.purchases) {
    push('purchases', purchase.id, purchase.supplierName, `${purchase.totalCost} DT`, `${purchase.supplierName} ${purchase.id} ${purchase.status}`);
  }
  for (const expense of data.expenses) {
    push('expenses', expense.id, expense.description, `${expense.amount} DT`, `${expense.description} ${expense.category} ${expense.amount}`);
  }
  for (const receipt of data.receipts) {
    push('receipts', receipt.id, receipt.number, `${receipt.customerName} · ${receipt.total} DT`, `${receipt.number} ${receipt.customerName} ${receipt.type}`);
  }

  return results.slice(0, 14);
}
