import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from '@playwright/test';

const PORT = process.env.SCREEN_PORT ?? '3100';
const BASE_URL = `http://127.0.0.1:${PORT}`;
const isWindows = process.platform === 'win32';

mkdirSync('docs/screens', {recursive: true});

const server = spawn(
  isWindows ? 'npm.cmd' : 'npm',
  ['run', 'start', '--', '-p', PORT],
  {
    stdio: 'inherit',
    shell: isWindows,
    env: {...process.env, NEXT_TELEMETRY_DISABLED: '1'}
  }
);

async function waitForServer() {
  for (let attempt = 0; attempt < 90; attempt += 1) {
    try {
      const response = await fetch(`${BASE_URL}/fr`);
      if (response.ok) return;
    } catch {
      // server not ready yet
    }
    await delay(1000);
  }
  throw new Error(`Server did not start on ${BASE_URL}`);
}

function stopServer() {
  if (!server.pid) return;
  if (isWindows) {
    spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], {
      stdio: 'ignore'
    });
  } else {
    server.kill('SIGTERM');
  }
}

async function loginAdmin(page, locale) {
  await page.goto(`${BASE_URL}/${locale}/admin/login`, {waitUntil: 'networkidle'});
  await page.getByTestId('admin-demo-admin').click();
  await page.getByTestId('admin-login-submit').click();
  await page.waitForURL(`${BASE_URL}/${locale}/admin`);
  await page.getByTestId('admin-menu').waitFor({state: 'attached'});
}

async function openAdminModule(page, viewport, testId) {
  if (viewport.width < 1024) {
    await page.getByTestId('admin-menu').click();
    await page.locator(`[data-testid="${testId}"]:visible`).waitFor();
  }
  await page.locator(`[data-testid="${testId}"]:visible`).click();
  await page.waitForTimeout(700);
}

async function captureFlow(browser, viewport, locale, name, setup, fullPage = false) {
  const page = await browser.newPage({
    viewport: {width: viewport.width, height: viewport.height},
    deviceScaleFactor: 1,
    locale: locale === 'fr' ? 'fr-FR' : 'ar-TN'
  });
  await setup(page);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  const file = `docs/screens/${name}-${locale}-${viewport.name}.png`;
  await page.screenshot({path: file, fullPage});
  console.log(`Saved ${file}`);
  await page.close();
}

try {
  await waitForServer();
  const browser = await chromium.launch();
  const viewports = [
    {name: '390', width: 390, height: 844},
    {name: '1440', width: 1440, height: 960}
  ];
  const pages = [
    {name: 'home', path: ''},
    {name: 'formules', path: '/formules'},
    {name: 'espaces', path: '/espaces'},
    {name: 'espace-musculation', path: '/espaces/musculation'},
    {name: 'coachs', path: '/coachs'},
    {name: 'contact', path: '/contact'},
    {name: 'reservation', path: '/reservation'},
    {name: 'boutique', path: '/boutique'},
    {name: 'challenges', path: '/challenges'},
    {name: 'admin', path: '/admin'}
  ];
  const locales = ['fr', 'ar'];

  for (const locale of locales) {
    for (const viewport of viewports) {
      for (const route of pages) {
        const page = await browser.newPage({
          viewport: {width: viewport.width, height: viewport.height},
          deviceScaleFactor: 1
        });
        await page.goto(`${BASE_URL}/${locale}${route.path}`, {
          waitUntil: 'networkidle'
        });
        await page.evaluate(() => document.fonts.ready);
        await page.evaluate(async () => {
          const step = Math.round(window.innerHeight * 0.8);
          for (let y = 0; y < document.body.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, 80));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(900);
        const file = `docs/screens/${route.name}-${locale}-${viewport.name}.png`;
        await page.screenshot({path: file, fullPage: true});
        console.log(`Saved ${file}`);
        await page.close();
      }
    }
  }

  for (const locale of locales) {
    for (const viewport of viewports) {
      await captureFlow(browser, viewport, locale, 'chatbot', async (page) => {
        await page.goto(`${BASE_URL}/${locale}/challenges`, {waitUntil: 'networkidle'});
        await page.getByTestId('chatbot-toggle').click();
        await page.getByTestId('chatbot-suggestion-pricing').click();
        await page.getByTestId('chatbot-response-pricing').waitFor();
      });

      await captureFlow(browser, viewport, locale, 'boutique-panier', async (page) => {
        await page.goto(`${BASE_URL}/${locale}/boutique`, {waitUntil: 'networkidle'});
        await page.getByTestId('quick-add-prod-01').click();
        await page.getByTestId('cart-open').click();
        await page.getByTestId('cart-submit').waitFor();
      });

      await captureFlow(browser, viewport, locale, 'reservation-confirmation', async (page) => {
        await page.goto(`${BASE_URL}/${locale}/reservation`, {waitUntil: 'networkidle'});
        await page.getByTestId('slot-space-piscine').click();
        await page.getByTestId('slot-date-2026-12-15').click();
        await page.getByTestId('slot-time-1000').click();
        await page.fill('#slot-name', 'Screenshot Demo');
        await page.fill('#slot-phone', '20 123 456');
        await page.getByTestId('slot-submit').click();
        await page.getByTestId('slot-success-code').waitFor();
      }, true);

      await captureFlow(browser, viewport, locale, 'challenge-inscription', async (page) => {
        await page.goto(`${BASE_URL}/${locale}/challenges`, {waitUntil: 'networkidle'});
        await page.getByTestId('challenge-join-chal-004').click();
        await page.getByTestId('challenge-submit').waitFor();
      });

      await captureFlow(browser, viewport, locale, 'admin-affluence', async (page) => {
        await loginAdmin(page, locale);
        await openAdminModule(page, viewport, 'admin-nav-spaces');
        await page.getByTestId('space-override-space-piscine').waitFor();
      }, true);
    }
  }

  const adminModules = [
    {name: 'overview', testId: 'admin-nav-overview'},
    {name: 'purchases', testId: 'admin-nav-purchases'},
    {name: 'expenses', testId: 'admin-nav-expenses'},
    {name: 'profit', testId: 'admin-nav-profit'},
    {name: 'receipts', testId: 'admin-nav-receipts'},
    {name: 'activity-journal', testId: 'admin-nav-activityJournal'},
    {name: 'exports', testId: 'admin-nav-exports'}
  ];

  for (const locale of locales) {
    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport: {width: viewport.width, height: viewport.height},
        deviceScaleFactor: 1,
        locale: locale === 'fr' ? 'fr-FR' : 'ar-TN'
      });
      const page = await context.newPage();
      await loginAdmin(page, locale);
      for (const screen of adminModules) {
        await openAdminModule(page, viewport, screen.testId);
        await page.evaluate(() => document.fonts.ready);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(400);
        const file = `docs/screens/admin-${screen.name}-${locale}-${viewport.name}.png`;
        await page.screenshot({path: file, fullPage: true});
        console.log(`Saved ${file}`);
      }
      await context.close();
    }
  }

  await browser.close();
} finally {
  stopServer();
}
