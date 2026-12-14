import {repository} from '@/lib/data';
import type {
  AppSettings,
  Booking,
  Challenge,
  ChallengeEntry,
  ChatQuestion,
  Coach,
  Member,
  Order,
  Plan,
  Product,
  StockMovement
} from '@/lib/data/types';
import {DEMO_NOW_ISO, DEMO_TODAY_ISO} from '@/lib/data/seed';
import {DEMO_STORAGE_KEY} from '@/lib/store/demo-store';
import {hasConfirmedConflict, reference} from '@/lib/booking';
import {addDays, dateOnly} from './analytics';

export type AdminActionCode =
  | 'validation'
  | 'not_found'
  | 'conflict'
  | 'full'
  | 'stock';

export class AdminActionError extends Error {
  code: AdminActionCode;

  constructor(code: AdminActionCode, message: string) {
    super(message);
    this.code = code;
  }
}

export interface RenewalQuote {
  subtotal: number;
  durationDiscount: number;
  familyDiscount: number;
  total: number;
  monthly: number;
  endDate: string;
}

export function renewalQuote(
  plan: Plan,
  months: 1 | 3 | 12,
  familySize: number
): RenewalQuote {
  const subtotal = plan.priceMonthly * months;
  const rate =
    months === 12
      ? plan.discount12Months
      : months === 3
        ? plan.discount3Months
        : 0;
  const durationDiscount = Math.round(subtotal * rate);
  const familyDiscount =
    Math.max(1, familySize) > 1
      ? (Math.max(1, familySize) - 1) * plan.familyDiscountPerMember * months
      : 0;
  const total = Math.max(0, subtotal - durationDiscount - familyDiscount);
  return {
    subtotal,
    durationDiscount,
    familyDiscount,
    total,
    monthly: Math.round(total / months),
    endDate: dateOnly(addDays(new Date(`${DEMO_TODAY_ISO}T12:00:00.000Z`), months * 30))
  };
}

export async function renewMember(
  memberId: string,
  months: 1 | 3 | 12 = 1,
  familySize?: number
) {
  const data = await repository.snapshot();
  const member = data.members.find((item) => item.id === memberId);
  if (!member) throw new AdminActionError('not_found', 'member_not_found');
  const plan = data.plans.find((item) => item.id === member.planId);
  if (!plan) throw new AdminActionError('not_found', 'plan_not_found');
  const quote = renewalQuote(plan, months, familySize ?? member.familySize);
  return repository.members.update(member.id, {
    startDate: DEMO_TODAY_ISO,
    endDate: quote.endDate,
    status: 'active',
    pricePaid: quote.total,
    durationMonths: months,
    familySize: Math.max(1, familySize ?? member.familySize),
    notes: 'Renouvellement administrateur'
  });
}

export interface MemberFormInput {
  id?: string;
  fullName: string;
  gender: Member['gender'];
  age: number;
  phone: string;
  email: string;
  planId: string;
  startDate: string;
  durationMonths: 1 | 3 | 12;
  familySize: number;
  status: Member['status'];
  notes?: string;
}

export async function saveMember(input: MemberFormInput) {
  const data = await repository.snapshot();
  const plan = data.plans.find((item) => item.id === input.planId);
  if (!plan) throw new AdminActionError('not_found', 'plan_not_found');
  if (!input.fullName.trim()) {
    throw new AdminActionError('validation', 'name_required');
  }
  const quote = renewalQuote(plan, input.durationMonths, input.familySize);
  const start = new Date(`${input.startDate}T12:00:00.000Z`);
  const end = dateOnly(addDays(start, input.durationMonths * 30));
  const patch = {
    fullName: input.fullName.trim(),
    gender: input.gender,
    age: input.age,
    phone: input.phone,
    email: input.email,
    planId: input.planId,
    startDate: input.startDate,
    endDate: end,
    status: input.status,
    pricePaid: quote.total,
    durationMonths: input.durationMonths,
    familySize: Math.max(1, input.familySize),
    notes: input.notes
  };
  if (input.id) {
    return repository.members.update(input.id, patch);
  }
  return repository.members.create({
    ...patch,
    id: `mem-${reference('ADM')}`,
    createdAt: DEMO_NOW_ISO
  });
}

export async function updatePlanPrice(planId: string, priceMonthly: number) {
  if (!Number.isFinite(priceMonthly) || priceMonthly <= 0) {
    throw new AdminActionError('validation', 'invalid_price');
  }
  return repository.plans.update(planId, {priceMonthly: Math.round(priceMonthly)});
}

export async function saveProduct(input: Omit<Product, 'id'> & {id?: string}) {
  if (!input.name.trim()) throw new AdminActionError('validation', 'name_required');
  if (input.price <= 0) throw new AdminActionError('validation', 'invalid_price');
  const payload = {...input, name: input.name.trim(), stock: Math.max(0, input.stock)};
  if (input.id) {
    return repository.products.update(input.id, payload);
  }
  return repository.products.create({
    ...payload,
    id: `prod-${reference('ADM')}`
  });
}

export async function removeProduct(productId: string) {
  await repository.products.remove(productId);
}

export async function adjustStock(input: {
  productId: string;
  type: StockMovement['type'];
  quantity: number;
  reason: string;
}) {
  const quantity = Math.abs(Math.round(input.quantity));
  if (!quantity) throw new AdminActionError('validation', 'invalid_quantity');
  const data = await repository.snapshot();
  const product = data.products.find((item) => item.id === input.productId);
  if (!product) throw new AdminActionError('not_found', 'product_not_found');
  const delta =
    input.type === 'in' ? quantity : input.type === 'out' ? -quantity : quantity;
  if (product.stock + delta < 0) {
    throw new AdminActionError('stock', 'insufficient_stock');
  }
  await repository.products.update(product.id, {stock: product.stock + delta});
  return repository.stockMovements.create({
    id: `mov-${reference('ADM')}`,
    productId: product.id,
    type: input.type,
    quantity,
    reason: input.reason.trim() || 'Ajustement administrateur',
    createdAt: DEMO_NOW_ISO
  });
}

export async function markOrderPickedUp(orderId: string) {
  const data = await repository.snapshot();
  const order = data.orders.find((item) => item.id === orderId);
  if (!order) throw new AdminActionError('not_found', 'order_not_found');
  if (order.status !== 'to_pickup') {
    throw new AdminActionError('validation', 'order_not_pickable');
  }
  return repository.orders.update(order.id, {
    status: 'picked_up',
    pickedUpAt: DEMO_NOW_ISO
  }) satisfies Promise<Order>;
}

export async function approveBooking(bookingId: string) {
  const data = await repository.snapshot();
  const booking = data.bookings.find((item) => item.id === bookingId);
  if (!booking) throw new AdminActionError('not_found', 'booking_not_found');
  if (booking.status !== 'pending') {
    throw new AdminActionError('validation', 'booking_not_pending');
  }
  if (booking.type === 'external_coach') {
    if (
      hasConfirmedConflict(
        data,
        booking.spaceId,
        booking.date,
        booking.startTime,
        booking.endTime
      )
    ) {
      throw new AdminActionError('conflict', 'booking_conflict');
    }
  }
  if (booking.slotId) {
    const slot = data.slots.find((item) => item.id === booking.slotId);
    const occupied = data.bookings.filter(
      (item) =>
        item.slotId === booking.slotId &&
        item.status === 'confirmed' &&
        item.id !== booking.id
    ).length;
    if (slot && occupied >= slot.capacity) {
      throw new AdminActionError('full', 'slot_full');
    }
  }
  return repository.bookings.update(booking.id, {status: 'confirmed'});
}

export async function refuseBooking(bookingId: string, reason: string) {
  if (!reason.trim()) throw new AdminActionError('validation', 'reason_required');
  const data = await repository.snapshot();
  const booking = data.bookings.find((item) => item.id === bookingId);
  if (!booking) throw new AdminActionError('not_found', 'booking_not_found');
  return repository.bookings.update(booking.id, {
    status: 'refused',
    notes: reason.trim()
  }) satisfies Promise<Booking>;
}

export async function setEntryScore(entryId: string, score: number) {
  if (!Number.isFinite(score) || score < 0) {
    throw new AdminActionError('validation', 'invalid_score');
  }
  return repository.challengeEntries.update(entryId, {
    score: Math.round(score)
  });
}

export async function closeChallenge(challengeId: string) {
  return repository.challenges.update(challengeId, {
    status: 'finished',
    closedAt: DEMO_NOW_ISO
  });
}

export async function designateWinner(
  challengeId: string,
  entryId: string
) {
  const data = await repository.snapshot();
  const challenge = data.challenges.find((item) => item.id === challengeId);
  const entry = data.challengeEntries.find((item) => item.id === entryId);
  if (!challenge || !entry || entry.challengeId !== challengeId) {
    throw new AdminActionError('not_found', 'entry_not_found');
  }
  return repository.challenges.update(challengeId, {
    winnerEntryId: entryId,
    winnerReward: challenge.reward
  });
}

export async function saveChallenge(
  input: Omit<Challenge, 'id'> & {id?: string}
) {
  if (!input.title.fr.trim() || !input.title.ar.trim()) {
    throw new AdminActionError('validation', 'title_required');
  }
  const payload = {...input};
  if (input.id) {
    return repository.challenges.update(input.id, payload);
  }
  const slug = input.title.fr
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return repository.challenges.create({
    ...payload,
    id: `chal-${reference('ADM')}`,
    slug: slug || `challenge-${Date.now()}`
  });
}

export async function updateQuestion(
  questionId: string,
  patch: Partial<Pick<ChatQuestion, 'status' | 'answer'>>
) {
  return repository.chatQuestions.update(questionId, patch);
}

export async function updateAdminSettings(patch: Partial<AppSettings>) {
  return repository.settings.update(patch);
}

export async function updateCoachStatus(
  coachId: string,
  status: Coach['status']
) {
  return repository.coaches.update(coachId, {status});
}

export function exportMembersCsv(members: Member[], plans: Plan[]) {
  const planById = new Map(plans.map((plan) => [plan.id, plan]));
  const header = [
    'ID',
    'Nom',
    'Telephone',
    'Email',
    'Formule',
    'Debut',
    'Fin',
    'Statut',
    'Duree',
    'Famille',
    'Montant'
  ];
  const lines = members.map((member) =>
    [
      member.id,
      member.fullName,
      member.phone,
      member.email,
      planById.get(member.planId)?.name.fr ?? member.planId,
      member.startDate,
      member.endDate,
      member.status,
      member.durationMonths,
      member.familySize,
      member.pricePaid
    ]
      .map((value) => `"${String(value).replaceAll('"', '""')}"`)
      .join(';')
  );
  return [header.join(';'), ...lines].join('\n');
}

export async function resetDemoData() {
  localStorage.removeItem(DEMO_STORAGE_KEY);
  await repository.resetDemo();
}

export function monthlyEntries(entries: ChallengeEntry[], challengeId: string) {
  return entries
    .filter((entry) => entry.challengeId === challengeId)
    .sort((a, b) => b.score - a.score);
}
