import {test, expect} from './fixtures';
import {SEED_DATA, DEMO_TODAY_ISO} from '../lib/data/seed';

const planById = new Map(SEED_DATA.plans.map((plan) => [plan.id, plan]));
const currentKey = DEMO_TODAY_ISO.slice(0, 7);

const activeAtToday = SEED_DATA.members.filter(
  (member) =>
    member.startDate <= DEMO_TODAY_ISO &&
    member.endDate >= DEMO_TODAY_ISO &&
    member.status !== 'expired'
);

const expectedSubscriptions = activeAtToday.reduce(
  (sum, member) => sum + (planById.get(member.planId)?.priceMonthly ?? 0),
  0
);
const expectedShop = SEED_DATA.orders
  .filter((order) => order.status === 'picked_up' && order.createdAt.startsWith(currentKey))
  .reduce((sum, order) => sum + order.total, 0);
const expectedBookings = SEED_DATA.bookings
  .filter(
    (booking) =>
      booking.status === 'confirmed' && booking.date.startsWith(currentKey)
  )
  .reduce((sum, booking) => sum + booking.price, 0);
const expectedRevenue = expectedSubscriptions + expectedShop + expectedBookings;

const activeMembers = SEED_DATA.members.filter((member) => member.status === 'active');
const expectedActiveMembers = activeMembers.length;
const expectedTopPlan = SEED_DATA.plans
  .map((plan) => ({
    name: plan.name.fr,
    revenue: activeMembers.filter((member) => member.planId === plan.id).length * plan.priceMonthly
  }))
  .sort((a, b) => b.revenue - a.revenue)[0].name;

function parseNumber(value: string) {
  return Number(value.replace(/[^\d]/g, ''));
}

test.describe('Data Consistency: admin display vs seed', () => {
  test('revenue, active members and top plan match seed calculations', async ({adminPage}) => {
    await adminPage.getByTestId('admin-nav-overview').click();

    await expect
      .poll(async () => parseNumber(await adminPage.getByTestId('admin-revenue-month').innerText()))
      .toBe(expectedRevenue);

    await expect
      .poll(async () => parseNumber(await adminPage.getByTestId('admin-active-members').innerText()))
      .toBe(expectedActiveMembers);

    await expect(adminPage.getByTestId('admin-profitable-plan')).toHaveText(expectedTopPlan);
  });

  test('member search returns the matching seed member', async ({adminPage}) => {
    const member = SEED_DATA.members[0];
    await adminPage.getByTestId('admin-nav-members').click();
    await adminPage.getByTestId('member-search').fill(member.fullName);
    await expect(adminPage.getByTestId(`member-row-${member.id}`)).toBeVisible();
  });

  test('shop lists every seed product', async ({adminPage}) => {
    await adminPage.getByTestId('admin-nav-shop').click();
    await expect(adminPage.locator('[data-testid^="product-row-"]')).toHaveCount(
      SEED_DATA.products.length
    );
  });
});
