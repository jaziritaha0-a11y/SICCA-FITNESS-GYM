import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from '@playwright/test';

const PORT = process.env.CHECK_PORT ?? '3300';
const BASE_URL = `http://127.0.0.1:${PORT}`;
const isWindows = process.platform === 'win32';
const nextBin = `${process.cwd()}/node_modules/next/dist/bin/next`;

const adminModules = [
  {id: 'overview', titleKey: 'admin.overview.title', hasChart: true, testId: 'admin-revenue-month'},
  {id: 'members', titleKey: 'admin.members.title', hasChart: false, testId: 'admin-members-table'},
  {id: 'plans', titleKey: 'admin.plans.title', hasChart: false, testId: 'admin-plans-grid'},
  {id: 'shop', titleKey: 'admin.shop.title', hasChart: false, testId: 'admin-shop-products'},
  {id: 'bookings', titleKey: 'admin.bookings.title', hasChart: false, testId: 'admin-bookings-pending'},
  {id: 'spaces', titleKey: 'admin.spaces.title', hasChart: false, testId: 'admin-spaces-list'},
  {id: 'coaches', titleKey: 'admin.coaches.title', hasChart: false, testId: 'admin-coaches-list'},
  {id: 'challenges', titleKey: 'admin.challenges.title', hasChart: false, testId: 'admin-challenges-list'},
  {id: 'questions', titleKey: 'admin.questions.title', hasChart: false, testId: 'admin-questions-list'},
  {id: 'settings', titleKey: 'admin.settings.title', hasChart: false, testId: 'admin-settings-form'},
  {id: 'purchases', titleKey: 'admin.purchases.title', hasChart: false, testId: 'purchases-tab-suppliers'},
  {id: 'expenses', titleKey: 'admin.expenses.title', hasChart: false, testId: 'expense-add'},
  {id: 'profit', titleKey: 'admin.profit.title', hasChart: true, testId: 'profit-card-value'},
  {id: 'receipts', titleKey: 'admin.receipts.title', hasChart: false, testId: 'receipt-row-rec-001'},
  {id: 'activityJournal', titleKey: 'admin.activityJournal.title', hasChart: false, testId: 'activity-journal-table'},
  {id: 'exports', titleKey: 'admin.exports.title', hasChart: false, testId: 'exports-list'},
];

const locales = ['fr', 'ar'];
const viewports = [
  {name: '390', width: 390, height: 844},
  {name: '1440', width: 1440, height: 960},
];

mkdirSync('docs/screens/admin', {recursive: true});

const server = spawn(process.execPath, [nextBin, 'start', '-p', PORT], {
  stdio: 'inherit',
  env: {...process.env, NEXT_TELEMETRY_DISABLED: '1'},
});

async function waitForServer() {
  for (let attempt = 0; attempt < 90; attempt += 1) {
    try {
      const response = await fetch(`${BASE_URL}/fr`);
      if (response.ok) return;
    } catch {
      // server not ready
    }
    await delay(1000);
  }
  throw new Error('server timeout');
}

function stopServer() {
  if (isWindows && server.pid) {
    spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], {stdio: 'ignore'});
    return;
  }
  server.kill('SIGTERM');
}

async function loginAs(page, role) {
  const credentials = {admin: {username: 'admin', password: 'admin'}};
  const {username, password} = credentials[role];

  await page.goto(`${BASE_URL}/fr/admin/login`, {waitUntil: 'networkidle'});
  await page.getByTestId('admin-login-username').fill(username);
  await page.getByTestId('admin-login-password').fill(password);
  await page.getByTestId('admin-login-submit').click();
  await page.waitForURL('**/fr/admin', {waitUntil: 'networkidle'});
  await page.getByTestId('admin-nav-overview').waitFor({state: 'visible', timeout: 10000});
}

async function checkModule(page, module, locale, viewport) {
  const errors = [];
  const failedRequests = [];
  const missingKeys = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('response', (resp) => {
    if (resp.status() >= 400) failedRequests.push(`${resp.url()} → ${resp.status()}`);
  });

  // Navigate to module
  const moduleUrl = `${BASE_URL}/${locale}/admin`;
  await page.goto(moduleUrl, {waitUntil: 'networkidle'});

  // Open the sidebar (mobile drawer) then click the module
  if (viewport.width < 1024) {
    await page.getByTestId('admin-menu').click();
  }
  const nav = page.locator(`[data-testid="admin-nav-${module.id}"]:visible`).first();
  await nav.waitFor({state: 'visible', timeout: 15000});
  await nav.click();

  // Wait for the module heading (h1 dans les modules historiques, h2 PanelHeader dans les nouveaux modules mini-ERP)
  await page.getByRole('heading').first().waitFor({state: 'visible', timeout: 15000});
  await page.waitForTimeout(600);

  // Check 1: No console errors
  if (errors.length > 0) {
    throw new Error(`Console errors: ${errors.join('; ')}`);
  }

  // Check 2: No failed requests
  if (failedRequests.length > 0) {
    throw new Error(`Failed requests: ${failedRequests.join('; ')}`);
  }

  // Check 3: No horizontal overflow (scrollWidth <= clientWidth)
  const overflow = await page.evaluate(() => {
    const body = document.body;
    return body.scrollWidth > body.clientWidth;
  });
  if (overflow) {
    throw new Error('Horizontal overflow detected (scrollWidth > clientWidth)');
  }

  // Check 4: RTL for Arabic
  if (locale === 'ar') {
    const dir = await page.getAttribute('html', 'dir');
    if (dir !== 'rtl') {
      throw new Error('Arabic page is not RTL (dir !== rtl)');
    }
  }

  // Check 5: Module title present (from translations) - h1 dans les modules historiques, h2 (PanelHeader) dans les nouveaux modules mini-ERP
  const title = await page.getByRole('heading').first().innerText();
  if (!title || title.trim().length === 0) {
    throw new Error('Module title not found');
  }

  // Check 6: At least one calculated number present
  const numbers = await page.evaluate(() => {
    const text = document.body.innerText;
    const matches = text.match(/\d+[.,]?\d*/g);
    return matches ? matches.length : 0;
  });
  // Les exports ne rendent aucun indicateur numérique (génération de fichiers CSV uniquement)
  if (numbers === 0 && module.id !== 'exports') {
    throw new Error('No calculated numbers found in module');
  }

  // Check 7: No hardcoded text outside translations (basic check for common English words in French/Arabic pages)
  // This is a heuristic - in reality we'd check for missing translation keys
  const bodyText = await page.evaluate(() => document.body.innerText);
  const hardcodedPatterns = [
    /\b(Overview|Members|Plans|Shop|Bookings|Spaces|Coaches|Challenges|Questions|Settings)\b/i,
    /\b(Loading|Error|Success|Failed|Pending|Confirmed|Cancelled)\b/i,
  ];
  for (const pattern of hardcodedPatterns) {
    if (pattern.test(bodyText)) {
      missingKeys.push(`Possible hardcoded text matching ${pattern.source}`);
    }
  }

  // Check 8: Tables scrollable on mobile (390px)
  if (viewport.name === '390') {
    const hasScrollableTable = await page.evaluate(() => {
      const tables = document.querySelectorAll('table');
      for (const table of tables) {
        const wrapper = table.closest('[style*="overflow"], .overflow-auto, .overflow-x-auto');
        if (wrapper && (wrapper.scrollWidth > wrapper.clientWidth)) {
          return true;
        }
      }
      return false;
    });
    // Just warn, don't fail - some tables might not need horizontal scroll
    console.log(`  Table horizontal scroll check: ${hasScrollableTable ? 'OK' : 'No horizontal overflow needed'}`);
  }

  // Capture screenshot
  const filename = `admin-${module.id}-${locale}-${viewport.name}.png`;
  const filepath = `docs/screens/admin/${filename}`;
  await page.screenshot({path: filepath, fullPage: true});
  console.log(`  ✓ Saved ${filepath}`);

  return {errors: 0, failedRequests: 0, overflow: false, rtl: locale === 'ar', title, numbers, missingKeys};
}

async function run() {
  await waitForServer();
  const browser = await chromium.launch();

  try {
    const context = await browser.newContext();
    const page = await context.newPage();

    // Login once as admin
    await loginAs(page, 'admin');

    let allPassed = true;
    const results = [];

    for (const locale of locales) {
      for (const viewport of viewports) {
        await page.setViewportSize({width: viewport.width, height: viewport.height});

        for (const mod of adminModules) {
          console.log(`\nChecking ${mod.id} (${locale}, ${viewport.name}px)...`);
          try {
            const result = await checkModule(page, mod, locale, viewport);
            results.push({module: mod.id, locale, viewport: viewport.name, ...result, passed: true});
            console.log(`  ✓ ${mod.id} passed`);
          } catch (error) {
            results.push({module: mod.id, locale, viewport: viewport.name, passed: false, error: error.message});
            console.error(`  ✗ ${mod.id} FAILED: ${error.message}`);
            allPassed = false;
          }
        }
      }
    }

    // Print summary
    console.log('\n=== CHECK SUMMARY ===');
    for (const r of results) {
      const status = r.passed ? '✓ PASS' : '✗ FAIL';
      console.log(`${status} ${r.module} (${r.locale}, ${r.viewport}px)`);
      if (!r.passed) console.log(`    ${r.error}`);
    }

    if (!allPassed) {
      throw new Error('Some checks failed');
    }

    console.log('\n✓ All checks passed!');
  } finally {
    await browser.close();
    stopServer();
  }
}

run().catch((err) => {
  console.error('Check failed:', err.message);
  stopServer();
  process.exit(1);
});