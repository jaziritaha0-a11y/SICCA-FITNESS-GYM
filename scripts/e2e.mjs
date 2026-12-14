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

  await page.goto(`${BASE}/${locale}/admin`, {waitUntil: 'networkidle'});
  await page.getByRole('tab').nth(1).click();
  await page.getByTestId(`admin-booking-${slotCode}`).waitFor();
  await page.getByTestId(`admin-booking-${extCode}`).waitFor();
  await page.getByRole('tab').nth(2).click();
  const orderCard = page.getByTestId(`admin-order-${order.id}`);
  await orderCard.waitFor();
  await orderCard.getByRole('button').first().click();
  await page.getByTestId('admin-cancel-confirm').click();
  const afterCancel = await waitState(
    page,
    (state) =>
      state.orders.find((item) => item.id === order.id)?.status === 'cancelled',
    'order cancellation'
  );
  const restored = afterCancel.products.find((product) => product.id === 'prod-01').stock;
  assert(restored === initialStock, 'cancelled order did not restore stock');
  await page.getByRole('tab').nth(3).click();
  await page.getByTestId(`admin-entry-${entry.id}`).waitFor();
  await page.getByRole('tab').nth(4).click();
  await page.getByTestId(`admin-question-${chat.id}`).waitFor();
  await page.getByRole('tab').nth(5).click();
  await page.getByTestId('crowd-override-piscine').selectOption('high');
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

let browser;
try {
  await waitForServer();
  browser = await chromium.launch();
  await runScenario(browser, 'fr');
  await runScenario(browser, 'ar');
  console.log('e2e ok: bookings, external coach, shop, challenges, chatbot, admin, crowd');
} finally {
  if (browser) await browser.close();
  stopServer();
}
