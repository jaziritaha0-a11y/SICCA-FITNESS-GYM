import {test as base, type Page} from '@playwright/test';

async function loginViaForm(page: Page, role: 'admin' | 'coach') {
  const credentials = {
    admin: {username: 'admin', password: 'admin'},
    coach: {username: 'coach', password: 'coach'},
  };
  const {username, password} = credentials[role];

  await page.goto('/fr/admin/login', {waitUntil: 'networkidle'});
  await page.getByTestId('admin-login-username').fill(username);
  await page.getByTestId('admin-login-password').fill(password);
  await page.getByTestId('admin-login-submit').click();
  await page.waitForURL('**/fr/admin', {waitUntil: 'networkidle'});

  await page.getByTestId('admin-nav-overview').waitFor({state: 'visible', timeout: 10000});
}

export const test = base.extend<{
  loginAs: (role: 'admin' | 'coach') => Promise<Page>;
  adminPage: Page;
  coachPage: Page;
}>({
  loginAs: async ({page}, applyFixture) => {
    const cache = new Map<string, string>();

    async function login(role: 'admin' | 'coach') {
      const cachedState = cache.get(role);
      if (cachedState) {
        await page.context().addCookies(JSON.parse(cachedState));
        await page.goto('/fr/admin', {waitUntil: 'networkidle'});
        await page.getByTestId('admin-nav-overview').waitFor({state: 'visible', timeout: 5000});
        return page;
      }

      await loginViaForm(page, role);

      const cookies = await page.context().cookies();
      const adminCookie = cookies.find((c) => c.name === 'sicca_admin_session');
      if (adminCookie) {
        const state = JSON.stringify(cookies);
        cache.set(role, state);
      }

      return page;
    }

    await applyFixture(login);
  },

  adminPage: async ({page, loginAs}, applyFixture) => {
    await loginAs('admin');
    await applyFixture(page);
  },

  coachPage: async ({page, loginAs}, applyFixture) => {
    await loginAs('coach');
    await applyFixture(page);
  },
});

export {expect} from '@playwright/test';