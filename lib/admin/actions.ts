import {repository} from '@/lib/data';
import type {
  AppSettings,
  Booking,
  Challenge,
  ChallengeEntry,
  ChatQuestion,
  Coach,
  DemoData,
  Expense,
  Member,
  Order,
  Plan,
  Product,
  Receipt,
  StockMovement
} from '@/lib/data/types';
import {DEMO_NOW_ISO, DEMO_TODAY_ISO} from '@/lib/data/seed';
import {DEMO_STORAGE_KEY} from '@/lib/store/demo-store';
import {hasConfirmedConflict, reference} from '@/lib/booking';
import {addDays, dateOnly, monthKey} from './analytics';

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
  const updated = await repository.orders.update(order.id, {
    status: 'picked_up',
    pickedUpAt: DEMO_NOW_ISO
  });
  await createReceipt({
    type: 'shop',
    referenceId: order.id,
    customerName: order.customerName,
    customerPhone: order.phone,
    items: order.items.map((item) => ({
      label: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: item.quantity * item.unitPrice
    })),
    total: order.total,
    locale: 'fr',
    issuedBy: 'Admin SICCA'
  });
  return updated satisfies Order;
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
  const updated = await repository.bookings.update(booking.id, {status: 'confirmed'});
  if (booking.type === 'external_coach') {
    const space = data.spaces.find((item) => item.id === booking.spaceId);
    await createReceipt({
      type: 'external_coach',
      referenceId: booking.id,
      customerName: booking.memberName,
      customerPhone: booking.phone,
      items: [
        {
          label: `Séance ${space?.name.fr ?? 'Coach externe'} - ${booking.durationHours}h`,
          quantity: 1,
          unitPrice: booking.price,
          total: booking.price
        }
      ],
      total: booking.price,
      locale: 'fr',
      issuedBy: 'Admin SICCA'
    });
  }
  return updated;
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

export function monthlyEntries(entries: ChallengeEntry[], challengeId: string) {
  return entries
    .filter((entry) => entry.challengeId === challengeId)
    .sort((a, b) => b.score - a.score);
}

export interface SupplierFormInput {
  id?: string;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  notes?: string;
}

export async function saveSupplier(input: SupplierFormInput) {
  if (!input.name.trim()) throw new AdminActionError('validation', 'name_required');
  const payload = {...input, name: input.name.trim()};
  if (input.id) {
    return repository.suppliers.update(input.id, payload);
  }
  return repository.suppliers.create({
    ...payload,
    id: `sup-${reference('ADM')}`,
    createdAt: DEMO_NOW_ISO
  });
}

export async function removeSupplier(supplierId: string) {
  await repository.suppliers.remove(supplierId);
}

export interface PurchaseFormInput {
  id?: string;
  supplierId: string;
  lines: Array<{productId: string; productName: string; quantity: number; unitCost: number}>;
  notes?: string;
}

export async function savePurchase(input: PurchaseFormInput) {
  if (!input.supplierId) throw new AdminActionError('validation', 'supplier_required');
  if (!input.lines.length) throw new AdminActionError('validation', 'lines_required');
  const data = await repository.snapshot();
  const supplier = data.suppliers.find((s) => s.id === input.supplierId);
  if (!supplier) throw new AdminActionError('not_found', 'supplier_not_found');
  const totalCost = input.lines.reduce((sum, line) => sum + line.quantity * line.unitCost, 0);
  const payload = {
    supplierId: input.supplierId,
    supplierName: supplier.name,
    lines: input.lines,
    totalCost,
    status: 'ordered' as const,
    orderedAt: DEMO_TODAY_ISO,
    notes: input.notes,
    createdAt: DEMO_NOW_ISO
  };
  if (input.id) {
    return repository.purchases.update(input.id, payload);
  }
  return repository.purchases.create({
    ...payload,
    id: `pur-${reference('ADM')}`
  });
}

export async function receivePurchase(purchaseId: string) {
  const data = await repository.snapshot();
  const purchase = data.purchases.find((p) => p.id === purchaseId);
  if (!purchase) throw new AdminActionError('not_found', 'purchase_not_found');
  if (purchase.status !== 'ordered') throw new AdminActionError('validation', 'purchase_not_ordered');
  for (const line of purchase.lines) {
    const product = data.products.find((p) => p.id === line.productId);
    if (product) {
      await repository.products.update(product.id, {stock: product.stock + line.quantity});
      await repository.stockMovements.create({
        id: `mov-${reference('ADM')}`,
        productId: product.id,
        type: 'in',
        quantity: line.quantity,
        reason: `Réception achat ${purchase.id}`,
        createdAt: DEMO_NOW_ISO
      });
    }
  }
  return repository.purchases.update(purchase.id, {status: 'received', receivedAt: DEMO_NOW_ISO});
}

export async function cancelPurchase(purchaseId: string) {
  return repository.purchases.update(purchaseId, {status: 'cancelled'});
}

export interface ExpenseFormInput {
  id?: string;
  category: Expense['category'];
  amount: number;
  date: string;
  description: string;
  recurring: boolean;
  recurringDay?: number;
}

export async function saveExpense(input: ExpenseFormInput) {
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new AdminActionError('validation', 'invalid_amount');
  }
  if (!input.description.trim()) throw new AdminActionError('validation', 'description_required');
  const payload = {
    category: input.category,
    amount: Math.round(input.amount * 100) / 100,
    date: input.date,
    description: input.description.trim(),
    recurring: input.recurring,
    recurringDay: input.recurring ? input.recurringDay : undefined,
    createdAt: DEMO_NOW_ISO
  };
  if (input.id) {
    return repository.expenses.update(input.id, payload);
  }
  return repository.expenses.create({
    ...payload,
    id: `exp-${reference('ADM')}`
  });
}

export async function removeExpense(expenseId: string) {
  await repository.expenses.remove(expenseId);
}

export interface ReceiptFormInput {
  type: Receipt['type'];
  referenceId: string;
  customerName: string;
  customerPhone: string;
  items: Array<{label: string; quantity: number; unitPrice: number; total: number}>;
  total: number;
  locale: 'fr' | 'ar';
  issuedBy: string;
}

export async function createReceipt(input: ReceiptFormInput) {
  const data = await repository.snapshot();
  const existing = data.receipts.filter((r) => r.type === input.type);
  const sequence = existing.length + 1;
  const year = new Date().getFullYear();
  const number = `${input.type.charAt(0).toUpperCase()}-${year}-${String(sequence).padStart(4, '0')}`;
  return repository.receipts.create({
    id: `rcpt-${reference('ADM')}`,
    number,
    type: input.type,
    referenceId: input.referenceId,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    items: input.items,
    total: input.total,
    paymentMethod: 'cash',
    issuedAt: DEMO_NOW_ISO,
    issuedBy: input.issuedBy,
    locale: input.locale
  });
}

export async function removeReceipt(receiptId: string) {
  await repository.receipts.remove(receiptId);
}

export type ActivityAction =
  | 'login'
  | 'validate'
  | 'price_change'
  | 'stock_movement'
  | 'create'
  | 'update'
  | 'delete';

export interface ActivityEntry {
  id: string;
  user: string;
  action: ActivityAction;
  target: string;
  details: string;
  at: string;
}

export function buildActivityJournal(data: DemoData): ActivityEntry[] {
  const entries: ActivityEntry[] = [];
  let id = 1;
  for (const q of data.chatQuestions.filter((q) => q.status === 'handled').slice(-10)) {
    entries.push({
      id: `act-${id++}`,
      user: 'Admin',
      action: 'validate',
      target: `Question #${q.id}`,
      details: `Réponse à "${q.question.slice(0, 50)}..."`,
      at: q.createdAt
    });
  }
  for (const b of data.bookings.filter((b) => b.status === 'confirmed').slice(-10)) {
    entries.push({
      id: `act-${id++}`,
      user: 'Admin',
      action: 'validate',
      target: `Réservation ${b.code ?? b.id}`,
      details: `${b.memberName} - ${b.date} ${b.startTime}-${b.endTime}`,
      at: b.createdAt
    });
  }
  for (const m of data.stockMovements.slice(-10)) {
    entries.push({
      id: `act-${id++}`,
      user: 'Admin',
      action: 'stock_movement',
      target: m.productId,
      details: `${m.type === 'in' ? '+' : '-'}${m.quantity} (${m.reason})`,
      at: m.createdAt
    });
  }
  for (const p of data.purchases.filter((p) => p.status === 'received').slice(-5)) {
    entries.push({
      id: `act-${id++}`,
      user: 'Admin',
      action: 'validate',
      target: `Achat ${p.id}`,
      details: `Réception de ${p.lines.length} lignes, ${p.totalCost} DT`,
      at: p.receivedAt ?? p.orderedAt
    });
  }
  for (const e of data.expenses.slice(-10)) {
    entries.push({
      id: `act-${id++}`,
      user: 'Admin',
      action: 'create',
      target: `Dépense ${e.category}`,
      details: `${e.amount} DT - ${e.description}`,
      at: e.date
    });
  }
  return entries.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 50);
}

export function exportMembersCsv(members: Member[], plans: Plan[]): string {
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

export function exportSalesCsv(orders: Order[], products: Product[]): string {
  const productById = new Map(products.map((p) => [p.id, p]));
  const header = [
    'ID Commande',
    'Date',
    'Client',
    'Telephone',
    'Produit',
    'Quantite',
    'Prix Unitaire',
    'Total Ligne',
    'Statut',
    'Total Commande'
  ];
  const lines: string[] = [];
  for (const order of orders.filter((o) => o.status === 'picked_up')) {
    for (const item of order.items) {
      const product = productById.get(item.productId);
      lines.push(
        [
          order.id,
          order.createdAt,
          order.customerName,
          order.phone,
          product?.name ?? item.name,
          item.quantity,
          item.unitPrice,
          item.quantity * item.unitPrice,
          order.status,
          order.total
        ]
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(';')
      );
    }
  }
  return [header.join(';'), ...lines].join('\n');
}

export function exportExpensesCsv(expenses: Expense[]): string {
  const categoryLabels: Record<Expense['category'], string> = {
    rent: 'Loyer',
    utilities: 'Electricité et eau',
    pool_maintenance: 'Entretien piscine',
    salaries: 'Salaires et charges',
    marketing: 'Publicite',
    other: 'Autres'
  };
  const header = ['ID', 'Date', 'Categorie', 'Description', 'Montant', 'Recurrent', 'Jour Mois'];
  const lines = expenses.map((e) =>
    [
      e.id,
      e.date,
      categoryLabels[e.category],
      e.description,
      e.amount,
      e.recurring ? 'OUI' : 'NON',
      e.recurringDay ?? ''
    ]
      .map((value) => `"${String(value).replaceAll('"', '""')}"`)
      .join(';')
  );
  return [header.join(';'), ...lines].join('\n');
}

export function exportProfitCsv(data: DemoData): string {
  const today = new Date(`${DEMO_TODAY_ISO}T12:00:00.000Z`);
  const header = [
    'Mois',
    'Revenus Abonnements',
    'Revenus Boutique',
    'Revenus Coach Externe',
    'Revenus Services',
    'Total Revenus',
    'Cout Achats Consommes',
    'Depenses',
    'Benefice Net',
    'Seuil Rentabilite'
  ];
  const lines = Array.from({length: 6}, (_, index) => {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 5 + index, 15, 12));
    const key = monthKey(date);
    const subRev = data.members
      .filter((m) => m.startDate <= dateOnly(date) && m.endDate >= dateOnly(date) && m.status !== 'expired')
      .reduce((sum, m) => sum + (data.plans.find((p) => p.id === m.planId)?.priceMonthly ?? 0), 0);
    const shopRev = data.orders
      .filter((o) => o.status === 'picked_up' && o.createdAt.startsWith(key))
      .reduce((sum, o) => sum + o.total, 0);
    const extRev = data.bookings
      .filter((b) => b.status === 'confirmed' && b.type === 'external_coach' && b.date.startsWith(key))
      .reduce((sum, b) => sum + b.price, 0);
    const servRev = data.bookings
      .filter((b) => b.status === 'confirmed' && b.type === 'slot' && b.date.startsWith(key))
      .reduce((sum, b) => sum + b.price, 0);
    const totalRev = subRev + shopRev + extRev + servRev;
    let purCost = 0;
    for (const order of data.orders.filter((o) => o.status === 'picked_up' && o.createdAt.startsWith(key))) {
      for (const item of order.items) {
        const purchases = data.purchases
          .filter((p) => p.status === 'received')
          .flatMap((p) => p.lines.filter((line) => line.productId === item.productId));
        if (purchases.length > 0) {
          const totalQty = purchases.reduce((sum, line) => sum + line.quantity, 0);
          const totalCost = purchases.reduce((sum, line) => sum + line.quantity * line.unitCost, 0);
          purCost += (totalCost / totalQty) * item.quantity;
        }
      }
    }
    const expenses = data.expenses
      .filter((e) => e.date.startsWith(key))
      .reduce((sum, e) => sum + e.amount, 0);
    const profit = totalRev - purCost - expenses;
    const fixedExp = data.expenses
      .filter((e) => e.date.startsWith(key) && e.category !== 'marketing')
      .reduce((sum, e) => sum + e.amount, 0);
    const avgMargin = 0.3;
    const breakeven = fixedExp / (avgMargin || 1) + subRev + extRev + servRev;
    return [
      key,
      Math.round(subRev),
      Math.round(shopRev),
      Math.round(extRev),
      Math.round(servRev),
      Math.round(totalRev),
      Math.round(purCost),
      Math.round(expenses),
      Math.round(profit),
      Math.round(breakeven)
    ]
      .map((value) => `"${String(value).replaceAll('"', '""')}"`)
      .join(';');
  });
  return [header.join(';'), ...lines].join('\n');
}

export async function resetDemoData() {
  localStorage.removeItem(DEMO_STORAGE_KEY);
  await repository.resetDemo();
}
