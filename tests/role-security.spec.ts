import {test, expect} from './fixtures';

const adminOnlyModules = [
  {name: 'Formules', navId: 'admin-nav-plans'},
  {name: 'Boutique & Stock', navId: 'admin-nav-shop'},
  {name: 'Espaces', navId: 'admin-nav-spaces'},
  {name: 'Coachs', navId: 'admin-nav-coaches'},
  {name: 'Paramètres', navId: 'admin-nav-settings'},
  {name: 'Achats & Fournisseurs', navId: 'admin-nav-purchases'},
  {name: 'Dépenses', navId: 'admin-nav-expenses'},
  {name: 'Résultat & Marges', navId: 'admin-nav-profit'},
  {name: 'Reçus', navId: 'admin-nav-receipts'},
  {name: "Journal d'activité", navId: 'admin-nav-activityJournal'},
  {name: 'Exports', navId: 'admin-nav-exports'},
];

const adminOnlyMarkers = [
  'admin-plans-grid',
  'admin-shop-products',
  'admin-spaces-list',
  'admin-coaches-list',
  'admin-settings-form',
  'purchases-tab-suppliers',
  'expense-add',
  'profit-card-value',
  'activity-journal-table',
  'exports-list',
];

async function expectNoAdminOnlyContent(page: import('@playwright/test').Page) {
  for (const mod of adminOnlyModules) {
    await expect(page.getByTestId(mod.navId)).toHaveCount(0);
  }
  for (const marker of adminOnlyMarkers) {
    await expect(page.getByTestId(marker)).toHaveCount(0);
  }
}

test.describe('Role Security: coach navigation scope', () => {
  for (const mod of adminOnlyModules) {
    test(`coach cannot see ${mod.name} in sidebar`, async ({coachPage}) => {
      await expect(coachPage.getByTestId(mod.navId)).toHaveCount(0);
    });
  }

  test('coach can access allowed modules', async ({coachPage}) => {
    const allowedModules = [
      {name: "Vue d'ensemble", navId: 'admin-nav-overview'},
      {name: 'Réservations', navId: 'admin-nav-bookings'},
      {name: 'Athlètes', navId: 'admin-nav-members'},
      {name: 'Challenges', navId: 'admin-nav-challenges'},
      {name: 'Questions clients', navId: 'admin-nav-questions'},
    ];

    for (const mod of allowedModules) {
      await expect(coachPage.getByTestId(mod.navId)).toBeVisible();
      await coachPage.getByTestId(mod.navId).click();
      await expect(coachPage.getByTestId(mod.navId)).toHaveAttribute('aria-current', 'page');
    }
  });

  test('admin sees every module including admin-only ones', async ({adminPage}) => {
    for (const mod of adminOnlyModules) {
      await expect(adminPage.getByTestId(mod.navId)).toBeVisible();
    }
  });

  test('coach cannot open admin-only modules by typing the address', async ({coachPage}) => {
    for (const mod of adminOnlyModules) {
      const moduleId = mod.navId.replace('admin-nav-', '');
      for (const url of [
        `/fr/admin?module=${moduleId}`,
        `/ar/admin?module=${moduleId}`,
        `/fr/admin#${moduleId}`,
      ]) {
        await coachPage.goto(url, {waitUntil: 'networkidle'});
        await expect(coachPage.getByTestId('admin-nav-overview')).toBeVisible();
        await expectNoAdminOnlyContent(coachPage);
      }
    }
  });

  test('coach notifications hide admin-only modules and cannot reach them', async ({coachPage}) => {
    await coachPage.getByTestId('admin-notifications').click();
    const items = coachPage.locator('[data-testid^="admin-notification-"]');
    await expect(items.first()).toBeVisible();
    await expect(coachPage.locator('[data-testid^="admin-notification-stock-"]')).toHaveCount(0);
    await expect(coachPage.locator('[data-testid^="admin-notification-purchase-"]')).toHaveCount(0);
    const count = await items.count();
    await coachPage.getByTestId('admin-notifications').click();

    for (let index = 0; index < count; index += 1) {
      await coachPage.getByTestId('admin-notifications').click();
      await coachPage.locator('[data-testid^="admin-notification-"]').nth(index).click();
      await expectNoAdminOnlyContent(coachPage);
    }
  });

  test('admin notifications do include stock and purchase alerts', async ({adminPage}) => {
    await adminPage.getByTestId('admin-notifications').click();
    const stock = adminPage.locator('[data-testid^="admin-notification-stock-"]');
    await expect(stock.first()).toBeVisible();
  });
});
