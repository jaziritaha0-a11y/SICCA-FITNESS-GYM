import type {Page} from '@playwright/test';
import {test, expect} from './fixtures';

const STORAGE_KEY = 'sicca-demo-v3';
const TODAY = '2026-12-15';
const KEY = '2026-12';

type State = {
  plans: Array<{id: string; priceMonthly: number}>;
  members: Array<{
    id: string;
    planId: string;
    startDate: string;
    endDate: string;
    status: string;
    fullName: string;
  }>;
  orders: Array<{
    createdAt: string;
    status: string;
    total: number;
    items: Array<{productId: string; unitPrice: number; quantity: number}>;
  }>;
  bookings: Array<{
    date: string;
    status: string;
    type: string;
    price: number;
  }>;
  purchases: Array<{
    id: string;
    status: string;
    lines: Array<{productId: string; quantity: number; unitCost: number}>;
  }>;
  expenses: Array<Record<string, unknown> & {category: string; amount: number; date: string}>;
  coaches: Array<{fullName: string}>;
};

async function readState(page: Page): Promise<State | null> {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw).state.data : null;
  }, STORAGE_KEY);
}

async function waitState(page: Page, predicate: (state: State) => boolean, label: string) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const state = await readState(page);
    if (state && predicate(state)) return state;
    await page.waitForTimeout(100);
  }
  throw new Error(`state timeout: ${label}`);
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

// Independent re-implementation of the monthly P&L (no import from app code).
function independentMonthlyProfit(data: State) {
  const planById = new Map(data.plans.map((plan) => [plan.id, plan]));
  const subscriptions = data.members
    .filter(
      (member) =>
        member.startDate <= TODAY && member.endDate >= TODAY && member.status !== 'expired'
    )
    .reduce((sum, member) => sum + (planById.get(member.planId)?.priceMonthly ?? 0), 0);

  const shop = data.orders
    .filter((order) => order.status === 'picked_up' && order.createdAt.startsWith(KEY))
    .reduce((sum, order) => sum + order.total, 0);

  const external = data.bookings
    .filter(
      (booking) =>
        booking.status === 'confirmed' &&
        booking.type === 'external_coach' &&
        booking.date.startsWith(KEY)
    )
    .reduce((sum, booking) => sum + booking.price, 0);

  const services = data.bookings
    .filter(
      (booking) =>
        booking.status === 'confirmed' &&
        booking.type === 'slot' &&
        booking.date.startsWith(KEY)
    )
    .reduce((sum, booking) => sum + booking.price, 0);

  const costByProduct = new Map<string, {qty: number; cost: number}>();
  for (const purchase of data.purchases.filter((item) => item.status === 'received')) {
    for (const line of purchase.lines) {
      const current = costByProduct.get(line.productId) ?? {qty: 0, cost: 0};
      current.qty += line.quantity;
      current.cost += line.quantity * line.unitCost;
      costByProduct.set(line.productId, current);
    }
  }
  const avgCost = (productId: string) => {
    const entry = costByProduct.get(productId);
    return entry && entry.qty > 0 ? entry.cost / entry.qty : 0;
  };

  const purchaseCost = round2(
    data.orders
      .filter((order) => order.status === 'picked_up' && order.createdAt.startsWith(KEY))
      .flatMap((order) => order.items)
      .reduce((sum, item) => sum + avgCost(item.productId) * item.quantity, 0)
  );

  const expenses = data.expenses
    .filter((expense) => expense.date.startsWith(KEY))
    .reduce((sum, expense) => sum + expense.amount, 0);

  const revenue = subscriptions + shop + external + services;
  return {
    revenue: round2(revenue),
    purchaseCost,
    expenses,
    profit: round2(revenue - purchaseCost - expenses)
  };
}

function parseAmount(text: string) {
  return Number(text.replace(/[^\d-]/g, '')) || 0;
}

async function readStableNumber(page: Page, testId: string) {
  const element = page.getByTestId(testId);
  await element.waitFor({state: 'visible'});
  let previous = '';
  let stable = 0;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const text = (await element.innerText()).trim();
    if (text && text === previous) {
      stable += 1;
      if (stable >= 2) break;
    } else {
      stable = 0;
    }
    previous = text;
    await page.waitForTimeout(100);
  }
  return parseAmount(previous);
}

async function expectProfitMatches(page: Page, expected: number) {
  await page.getByTestId('admin-nav-profit').click();
  const displayed = await readStableNumber(page, 'profit-card-value');
  expect(displayed).toBe(Math.round(expected));
}

test.describe('Coherence: monthly profit display', () => {
  test('displayed profit equals an independent recalculation before and after a received purchase and an added expense', async ({
    page,
    loginAs
  }) => {
    await loginAs('admin');

    const initial = await waitState(page, () => true, 'initial state');
    const before = independentMonthlyProfit(initial);
    await expectProfitMatches(page, before.profit);

    await page.getByTestId('admin-nav-purchases').click();
    await page.getByTestId('purchases-tab-purchases').click();
    await page.getByTestId('purchase-add').click();
    await page.getByTestId('purchase-supplier').click();
    await page.getByRole('option', {name: /NutriTunisia/}).click();
    await page.getByTestId('purchase-line-add').click();
    await page.getByTestId('purchase-line-product').click();
    await page.getByRole('option', {name: /Whey Gold Standard 2kg/}).click();
    await page.getByTestId('purchase-line-qty').fill('10');
    await page.getByTestId('purchase-line-cost').fill('500');
    await page.getByTestId('purchase-line-confirm').click();
    await page.getByTestId('purchase-save').click();

    const ordered = await waitState(
      page,
      (state) =>
        state.purchases.some(
          (purchase) => purchase.status === 'ordered' && calculateTotal(purchase) === 5000
        ),
      'purchase ordered'
    );
    const purchase = ordered.purchases.find(
      (item) => item.status === 'ordered' && calculateTotal(item) === 5000
    );
    expect(purchase).toBeDefined();

    await page.getByTestId(`purchase-receive-${purchase!.id}`).click();
    const received = await waitState(
      page,
      (state) =>
        state.purchases.find((item) => item.id === purchase!.id)?.status === 'received',
      'purchase received'
    );
    const afterPurchase = independentMonthlyProfit(received);
    expect(afterPurchase.purchaseCost).toBeGreaterThan(before.purchaseCost);
    await expectProfitMatches(page, afterPurchase.profit);

    await page.getByTestId('admin-nav-expenses').click();
    await page.getByTestId('expense-add').click();
    await page.getByTestId('expense-amount').fill('100');
    await page.getByTestId('expense-date').fill(TODAY);
    await page.getByTestId('expense-description').fill('Test coherence 5C');
    await page.getByTestId('expense-save').click();

    const withExpense = await waitState(
      page,
      (state) =>
        state.expenses.some(
          (expense) => expense.description === 'Test coherence 5C' && expense.amount === 100
        ),
      'expense added'
    );
    const afterExpense = independentMonthlyProfit(withExpense);
    expect(afterExpense.expenses).toBe(afterPurchase.expenses + 100);
    await expectProfitMatches(page, afterExpense.profit);

    const salaries = withExpense.expenses.filter((expense) => expense.category === 'salaries');
    expect(salaries.length).toBeGreaterThan(0);
    const people = [
      ...withExpense.members.map((member) => member.fullName),
      ...withExpense.coaches.map((coach) => coach.fullName)
    ]
      .filter((name) => name && name.trim().length > 3)
      .map((name) => name.toLowerCase());
    for (const expense of salaries) {
      const serialized = JSON.stringify(expense).toLowerCase();
      expect(Object.keys(expense)).not.toEqual(
        expect.arrayContaining(['employeeName', 'memberName', 'coachId', 'personName'])
      );
      for (const person of people) {
        expect(serialized).not.toContain(person);
      }
    }
  });
});

function calculateTotal(purchase: State['purchases'][number]) {
  return purchase.lines.reduce((sum, line) => sum + line.quantity * line.unitCost, 0);
}
