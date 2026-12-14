import {test, expect} from './fixtures';

test.describe('Admin Access Control', () => {
  test('redirects to login when accessing /admin without session', async ({page}) => {
    await page.goto('/fr/admin', {waitUntil: 'networkidle'});
    await expect(page).toHaveURL(/\/fr\/admin\/login/);
  });

  test('redirects to login when accessing /ar/admin without session', async ({page}) => {
    await page.goto('/ar/admin', {waitUntil: 'networkidle'});
    await expect(page).toHaveURL(/\/ar\/admin\/login/);
  });

  test('admin can access all modules', async ({adminPage}) => {
    const modules = [
      'overview',
      'members',
      'plans',
      'shop',
      'bookings',
      'spaces',
      'coaches',
      'challenges',
      'questions',
      'settings',
    ];

    for (const mod of modules) {
      await adminPage.getByTestId(`admin-nav-${mod}`).click();
      await expect(adminPage.getByTestId(`admin-nav-${mod}`)).toHaveAttribute(
        'aria-current',
        'page'
      );
    }
  });

  test('coach sees restricted modules only', async ({coachPage}) => {
    const visibleModules = ['overview', 'bookings', 'members', 'challenges', 'questions'];
    const hiddenModules = ['plans', 'shop', 'spaces', 'coaches', 'settings'];

    for (const mod of visibleModules) {
      await expect(coachPage.getByTestId(`admin-nav-${mod}`)).toBeVisible();
    }

    for (const mod of hiddenModules) {
      await expect(coachPage.getByTestId(`admin-nav-${mod}`)).toHaveCount(0);
    }
  });

  test('coach session survives a reload', async ({coachPage}) => {
    await coachPage.reload({waitUntil: 'networkidle'});
    await expect(coachPage).toHaveURL(/\/fr\/admin$/);
    await expect(coachPage.getByTestId('admin-nav-overview')).toBeVisible();
  });

  test('logout button works and redirects to login', async ({adminPage}) => {
    await adminPage.getByRole('button', {name: /se déconnecter/i}).click();
    await expect(adminPage).toHaveURL(/\/fr\/admin\/login/);
  });

  test('coach logout works', async ({coachPage}) => {
    await coachPage.getByRole('button', {name: /se déconnecter/i}).click();
    await expect(coachPage).toHaveURL(/\/fr\/admin\/login/);
  });
});
