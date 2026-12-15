import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from '@playwright/test';

const PORT = process.env.E2E_PORT ?? '3202';
const BASE = `http://127.0.0.1:${PORT}`;
const isWindows = process.platform === 'win32';
const nextBin = `${process.cwd()}/node_modules/next/dist/bin/next`;

const server = spawn(process.execPath, [nextBin, 'start', '-p', PORT], {
  stdio: 'ignore',
  env: {...process.env, NEXT_TELEMETRY_DISABLED: '1'}
});

function stopServer() {
  if (isWindows && server.pid) {
    spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], {stdio: 'ignore'});
    return;
  }
  server.kill('SIGTERM');
}

async function waitForServer() {
  for (let attempt = 0; attempt < 90; attempt += 1) {
    try {
      const response = await fetch(`${BASE}/fr`);
      if (response.ok) return;
    } catch {
      // server not ready
    }
    await delay(500);
  }
  throw new Error('server timeout');
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function readState(page) {
  return page.evaluate(() => {
    const raw = localStorage.getItem('sicca-demo-v3');
    if (!raw) return null;
    return JSON.parse(raw).state.data;
  });
}

async function waitState(page, predicate, label) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const state = await readState(page);
    if (state && predicate(state)) return state;
    await delay(100);
  }
  throw new Error(`state timeout: ${label}`);
}

function minutes(value) {
  const [hours, mins] = value.split(':').map(Number);
  return hours * 60 + mins;
}

function amount(text) {
  return Number(text.replace(/[^\d-]/g, '')) || 0;
}

async function loginAdmin(page, locale) {
  await page.goto(`${BASE}/${locale}/admin/login`, {waitUntil: 'networkidle'});
  await page.getByTestId('admin-demo-admin').click();
  await page.getByTestId('admin-login-submit').click();
  await page.waitForURL(`${BASE}/${locale}/admin`);
  await page.getByTestId('admin-nav-overview').waitFor();
}

async function runScenario(browser, locale) {
  const tag = locale === 'fr' ? 'FR' : 'AR';
  const name = `E2E ${tag}`;
  const errors = [];
  const context = await browser.newContext({
    viewport: {width: 1440, height: 1000},
    locale: locale === 'fr' ? 'fr-FR' : 'ar-TN'
  });
  const page = await context.newPage();
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto(`${BASE}/${locale}`, {waitUntil: 'networkidle'});
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${BASE}/${locale}`, {waitUntil: 'networkidle'});
  if (locale === 'ar') {
    assert((await page.getAttribute('html', 'dir')) === 'rtl', 'AR page is not RTL');
  }

  await page.goto(`${BASE}/${locale}/reservation`, {waitUntil: 'networkidle'});
  await page.getByTestId('slot-space-piscine').click();
  await page.getByTestId('slot-date-2026-12-16').click();
  assert(
    await page.getByTestId('slot-time-1800').isDisabled(),
    'full seeded slot should be disabled'
  );
  await page.getByTestId('slot-date-2026-12-15').click();
  await page.getByTestId('slot-time-1000').click();
  await page.fill('#slot-name', name);
  await page.fill('#slot-phone', '20 123 456');
  await page.getByTestId('slot-submit').click();
  await page.getByTestId('slot-success-code').waitFor();
  const slotCode = (await page.getByTestId('slot-success-code').innerText()).trim();
  const afterSlot = await waitState(
    page,
    (state) => state.bookings.some((booking) => booking.code === slotCode),
    'slot booking'
  );
  const slotBooking = afterSlot.bookings.find((booking) => booking.code === slotCode);
  assert(slotBooking?.status === 'confirmed', 'slot booking should be confirmed');
  assert(slotBooking?.memberName === name, 'slot booking name mismatch');

  await page.getByRole('tab').nth(1).click();
  await page.getByTestId('ext-space-piscine').click();
  await page.selectOption('#ext-date', '2026-12-15');
  const pool = afterSlot.spaces.find((space) => space.slug === 'piscine');
  const confirmed = afterSlot.bookings.filter(
    (booking) =>
      booking.spaceId === pool.id &&
      booking.date === '2026-12-15' &&
      booking.status === 'confirmed'
  );
  const start = ['08:00', '09:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']
    .find((value) =>
      confirmed.every((booking) => {
        const slotStart = minutes(value);
        const slotEnd = slotStart + 120;
        return (
          slotEnd <= minutes(booking.startTime) || slotStart >= minutes(booking.endTime)
        );
      })
    );
  assert(start, 'no free external-coach start time');
  await page.selectOption('#ext-start', start);
  await page.selectOption('#ext-duration', '2');
  await page.selectOption('#ext-athletes', '2');
  await page.fill('#ext-name', name);
  await page.fill('#ext-phone', '20 123 456');
  await page.getByTestId('ext-submit').click();
  await page.getByTestId('external-success-code').waitFor();
  const extCode = (await page.getByTestId('external-success-code').innerText()).trim();
  const afterExt = await waitState(
    page,
    (state) => state.bookings.some((booking) => booking.code === extCode),
    'external coach booking'
  );
  const extBooking = afterExt.bookings.find((booking) => booking.code === extCode);
  assert(extBooking?.status === 'pending', 'external booking should be pending');
  assert(extBooking?.price === 100, `external price=${extBooking?.price}`);

  await page.goto(`${BASE}/${locale}/reservation`, {waitUntil: 'networkidle'});
  await page.getByRole('tab').nth(1).click();
  await page.getByTestId('ext-space-piscine').click();
  await page.selectOption('#ext-date', '2026-12-16');
  await page.selectOption('#ext-start', '18:00');
  await page.selectOption('#ext-duration', '2');
  assert(
    await page.getByTestId('ext-submit').isDisabled(),
    'external conflict should disable submit'
  );

  await page.goto(`${BASE}/${locale}/boutique`, {waitUntil: 'networkidle'});
  const beforeShop = await readState(page);
  const initialStock = beforeShop.products.find((product) => product.id === 'prod-01').stock;
  await page.getByTestId('quick-add-prod-01').click();
  await page.getByTestId('cart-open').click();
  await page.fill('#cart-name', name);
  await page.fill('#cart-phone', '20 123 456');
  await page.selectOption('#cart-pickup', {index: 0});
  await page.getByTestId('cart-submit').click();
  await page.getByTestId('cart-success-number').waitFor();
  const orderLabel = (await page.getByTestId('cart-success-number').innerText()).trim();
  const afterShop = await waitState(
    page,
    (state) => state.orders.some((order) => order.id.toUpperCase() === orderLabel),
    'shop order'
  );
  const order = afterShop.orders.find(
    (item) => item.id.toUpperCase() === orderLabel
  );
  assert(order?.status === 'to_pickup', 'order should be to_pickup');
  const stockAfterOrder = afterShop.products.find(
    (product) => product.id === 'prod-01'
  ).stock;
  assert(stockAfterOrder === initialStock - 1, 'stock was not decremented');

  await page.goto(`${BASE}/${locale}/challenges`, {waitUntil: 'networkidle'});
  await page.getByTestId('challenge-join-chal-004').click();
  await page.fill('#challenge-name', name);
  await page.fill('#challenge-phone', '20 123 456');
  await page.getByTestId('challenge-submit').click();
  await page.getByTestId('challenge-submit').waitFor({state: 'detached'});
  const afterChallenge = await waitState(
    page,
    (state) =>
      state.challengeEntries.some(
        (entry) => entry.name === name && entry.challengeId === 'chal-004'
      ),
    'challenge entry'
  );
  const entry = afterChallenge.challengeEntries.find(
    (item) => item.name === name && item.challengeId === 'chal-004'
  );
  assert(entry?.score === 0, 'challenge entry should start at zero');
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({state: 'detached'});

  const question =
    locale === 'fr'
      ? 'Je veux un programme personnalisé'
      : 'أريد برنامج شخصي';
  await page.getByTestId('chatbot-toggle').click();
  await page.getByTestId('chatbot-suggestion-pricing').click();
  await page.getByTestId('chatbot-response-pricing').waitFor();
  await page.fill('[data-testid="chatbot-input"]', question);
  await page.getByTestId('chatbot-send').click();
  await page.getByTestId('chatbot-forward').waitFor();
  await page.getByTestId('chatbot-recorded').waitFor();
  const afterChat = await waitState(
    page,
    (state) =>
      state.chatQuestions.some(
        (item) => item.question === question && item.source === 'chatbot'
      ),
    'forwarded chat question'
  );
  const chat = afterChat.chatQuestions.find((item) => item.question === question);
  assert(chat?.status === 'forwarded', 'chat question should be forwarded');

  await loginAdmin(page, locale);
  await page.getByTestId('admin-overview-panel').waitFor({timeout: 10000});

  await page.getByTestId('admin-nav-bookings').click();
  // Default tab: pending requests should contain the external coach booking.
  await page.getByTestId(`admin-booking-${extCode}`).waitFor({timeout: 15000});
  // Planning tab should contain the confirmed slot booking.
  await page.getByTestId('bookings-tab-planning').click();
  await page.getByTestId(`admin-booking-${slotCode}`).waitFor({timeout: 15000});

  await page.getByTestId('admin-nav-shop').click();
  await page.getByTestId('shop-tab-orders').click();
  await page.getByTestId(`order-row-${order.id}`).waitFor();
  await page.getByTestId(`order-pickup-${order.id}`).click();
  const afterPickup = await waitState(
    page,
    (state) =>
      state.orders.find((item) => item.id === order.id)?.status === 'picked_up',
    'order pickup'
  );
  const stockAfterPickup = afterPickup.products.find(
    (product) => product.id === 'prod-01'
  ).stock;
  assert(
    stockAfterPickup === initialStock - 1,
    'picked up order should keep the sold stock decremented'
  );
  assert(
    afterPickup.receipts.some(
      (receipt) => receipt.type === 'shop' && receipt.referenceId === order.id
    ),
    'picking up an order should generate a shop receipt'
  );

  await page.getByTestId('admin-nav-challenges').click();
  await page.getByTestId(`challenge-detail-${entry.challengeId}`).waitFor();

  await page.getByTestId('admin-nav-questions').click();
  await page.getByTestId(`question-${chat.id}`).waitFor();

  await page.getByTestId('admin-nav-spaces').click();
  await page.getByTestId('space-override-space-piscine').selectOption('high');
  await waitState(
    page,
    (state) => state.settings.crowdOverrides['space-piscine'] === 'high',
    'crowd override'
  );
  await page.goto(`${BASE}/${locale}/espaces/piscine`, {waitUntil: 'networkidle'});
  await page.getByText('84%').first().waitFor();

  await context.close();
  assert(errors.length === 0, `${tag} console errors:\n${errors.join('\n')}`);
  console.log(`${tag} e2e ok`);
}

async function runPurchaseFlow(browser, locale) {
  const tag = locale === 'fr' ? 'FR' : 'AR';
  const customer = `Achat ${tag}`;
  const errors = [];
  const context = await browser.newContext({
    viewport: {width: 1440, height: 1000},
    locale: locale === 'fr' ? 'fr-FR' : 'ar-TN',
    acceptDownloads: true
  });
  const page = await context.newPage();
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  // 1. Create a shop order for prod-01 from the storefront.
  await page.goto(`${BASE}/${locale}/boutique`, {waitUntil: 'networkidle'});
  await page.getByTestId('quick-add-prod-01').click();
  await page.getByTestId('cart-open').click();
  await page.fill('#cart-name', customer);
  await page.fill('#cart-phone', '20 123 456');
  await page.selectOption('#cart-pickup', {index: 0});
  await page.getByTestId('cart-submit').click();
  await page.getByTestId('cart-success-number').waitFor();
  const orderLabel = (await page.getByTestId('cart-success-number').innerText()).trim();
  const afterOrder = await waitState(
    page,
    (state) => state.orders.some((order) => order.id.toUpperCase() === orderLabel),
    'purchase-flow shop order'
  );
  const order = afterOrder.orders.find(
    (item) => item.id.toUpperCase() === orderLabel
  );
  assert(order, 'shop order missing');
  const stockBefore = afterOrder.products.find(
    (product) => product.id === 'prod-01'
  ).stock + 1;

  // 2. Login as admin and validate the order (generates a shop receipt).
  await loginAdmin(page, locale);
  await page.getByTestId('admin-nav-shop').click();
  await page.getByTestId('shop-tab-orders').click();
  await page.getByTestId(`order-pickup-${order.id}`).click();
  const afterPickup = await waitState(
    page,
    (state) =>
      state.orders.find((item) => item.id === order.id)?.status === 'picked_up',
    'purchase-flow pickup'
  );
  const receipt = afterPickup.receipts.find(
    (item) => item.type === 'shop' && item.referenceId === order.id
  );
  assert(receipt, 'shop receipt not generated');

  // 3. Record the current monthly profit from the Profit module.
  await page.getByTestId('admin-nav-profit').click();
  await page.getByTestId('profit-card-value').waitFor();
  await page.waitForTimeout(1100);
  const profitBefore = amount(
    await page.getByTestId('profit-card-value').innerText()
  );

  // 4. Register a supplier purchase with a high unit cost for prod-01.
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
  const afterPurchase = await waitState(
    page,
    (state) =>
      state.purchases.some(
        (item) => item.status === 'ordered' && item.totalCost === 5000
      ),
    'purchase created'
  );
  const purchase = afterPurchase.purchases.find(
    (item) => item.status === 'ordered' && item.totalCost === 5000
  );
  assert(purchase, 'purchase order not created');
  assert(
    afterPurchase.products.find((product) => product.id === 'prod-01').stock ===
      stockBefore - 1,
    'ordering a purchase should not change stock'
  );

  // 5. Receive the purchase: stock increases by the ordered quantity.
  await page.getByTestId(`purchase-receive-${purchase.id}`).click();
  const afterReceive = await waitState(
    page,
    (state) =>
      state.purchases.find((item) => item.id === purchase.id)?.status ===
      'received',
    'purchase received'
  );
  const stockAfterReceive = afterReceive.products.find(
    (product) => product.id === 'prod-01'
  ).stock;
  assert(
    stockAfterReceive === stockBefore - 1 + 10,
    `stock after reception=${stockAfterReceive}`
  );
  assert(
    afterReceive.stockMovements.some(
      (movement) =>
        movement.productId === 'prod-01' &&
        movement.type === 'in' &&
        movement.reason.includes(purchase.id)
    ),
    'purchase reception should log a stock movement'
  );

  // 6. Profit decreases because the weighted purchase cost went up.
  await page.getByTestId('admin-nav-profit').click();
  await page.getByTestId('profit-card-value').waitFor();
  await page.waitForTimeout(1100);
  const profitAfter = amount(
    await page.getByTestId('profit-card-value').innerText()
  );
  assert(
    profitAfter < profitBefore,
    `profit did not decrease: ${profitBefore} -> ${profitAfter}`
  );

  // 7. The generated receipt is present, numbered and printable.
  await page.getByTestId('admin-nav-receipts').click();
  const receiptRow = page.getByTestId(`receipt-row-${receipt.id}`);
  await receiptRow.waitFor();
  assert(
    (await receiptRow.innerText()).includes(receipt.number),
    'receipt number not rendered'
  );
  await page.getByTestId(`receipt-print-${receipt.id}`).click();

  // 8. The activity journal logs the purchase reception.
  await page.getByTestId('admin-nav-activityJournal').click();
  await page.getByText(`Achat ${purchase.id}`).first().waitFor();

  await context.close();
  assert(errors.length === 0, `${tag} purchase flow console errors:\n${errors.join('\n')}`);
  console.log(`${tag} purchase flow ok`);
}

let browser;
try {
  await waitForServer();
  browser = await chromium.launch();
  await runScenario(browser, 'fr');
  await runScenario(browser, 'ar');
  await runPurchaseFlow(browser, 'fr');
  await runPurchaseFlow(browser, 'ar');
  console.log(
    'e2e ok: bookings, external coach, shop, challenges, chatbot, admin, crowd, purchase flow'
  );
} finally {
  if (browser) await browser.close();
  stopServer();
}
