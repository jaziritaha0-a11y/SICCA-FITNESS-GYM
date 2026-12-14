import {test, expect} from './fixtures';

const adminOnlyModules = [
  {name: 'Formules', navId: 'admin-nav-plans'},
  {name: 'Boutique & Stock', navId: 'admin-nav-shop'},
  {name: 'Espaces', navId: 'admin-nav-spaces'},
  {name: 'Coachs', navId: 'admin-nav-coaches'},
  {name: 'Paramètres', navId: 'admin-nav-settings'},
];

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
});
