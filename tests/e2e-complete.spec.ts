import type {Page} from '@playwright/test';
import {test, expect} from './fixtures';

const DATE = '2026-12-27';
const DURATION = '2';

async function readRevenue(page: Page) {
  await page.getByTestId('admin-nav-overview').click();
  const el = page.getByTestId('admin-revenue-month');
  await el.waitFor({state: 'visible', timeout: 10000});
  let prev = '';
  let stable = 0;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const text = (await el.innerText()).trim();
    if (text && text === prev) {
      stable += 1;
      if (stable >= 2) break;
    } else {
      stable = 0;
    }
    prev = text;
    await page.waitForTimeout(100);
  }
  return parseFloat(prev.replace(/[^\d.,]/g, '').replace(',', '.'));
}

test.describe('Scénario complet : demande coach externe → validation admin → planning public et revenus', () => {
  test('valider une réservation met à jour le planning public et les revenus', async ({
    page,
    loginAs
  }) => {
    await loginAs('admin');
    const admin = page;
    const publicTab = await admin.context().newPage();

    // (a) Onglet public : créer une demande de coach externe (statut en attente)
    await publicTab.goto('/fr/reservation', {waitUntil: 'networkidle'});
    await publicTab.getByRole('tab', {name: 'Coach externe'}).click();
    await publicTab.getByTestId('ext-space-piscine').click();
    await publicTab.getByTestId('ext-date').selectOption(DATE);
    await publicTab.getByTestId('ext-duration').selectOption(DURATION);
    await publicTab.getByTestId('ext-athletes').selectOption('1');

    // Choisir un créneau libre (le bouton est désactivé si conflit)
    const startSelect = publicTab.getByTestId('ext-start');
    const starts = await startSelect
      .locator('option')
      .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value));
    let start = '';
    for (const value of starts) {
      await startSelect.selectOption(value);
      if (!(await publicTab.getByTestId('ext-submit').isDisabled())) {
        start = value;
        break;
      }
    }
    expect(start, 'un créneau libre doit exister').not.toBe('');

    await publicTab.getByTestId('ext-name').fill('Test Coach');
    await publicTab.getByTestId('ext-phone').fill('20 123 456');
    await publicTab.getByTestId('ext-submit').click();

    const codeEl = publicTab.getByTestId('external-success-code');
    await codeEl.waitFor({state: 'visible', timeout: 10000});
    const code = (await codeEl.innerText()).trim();
    expect(code).toMatch(/^SIC-/);

    // Revenu avant validation
    const revenueBefore = await readRevenue(admin);

    // (b) Admin : la demande apparaît en direct dans la file « En attente »
    await admin.getByTestId('admin-nav-bookings').click();
    const pendingCard = admin.getByTestId(`admin-booking-${code}`);
    await pendingCard.waitFor({state: 'visible', timeout: 15000});

    // Valider la réservation
    await admin.getByTestId(`admin-booking-${code}-validate`).click();
    await expect(pendingCard).toBeHidden({timeout: 15000});

    // (c) Revenus : +40 DT/h × 2 h = +80 DT (piscine, 1 athlète)
    const revenueAfter = await readRevenue(admin);
    expect(revenueAfter - revenueBefore).toBe(80);

    // (d) Planning public : le créneau confirmé bloque désormais ce créneau
    await publicTab.getByRole('button', {name: 'Réserver un autre créneau'}).click();
    await publicTab.getByTestId('ext-space-piscine').click();
    await publicTab.getByTestId('ext-date').selectOption(DATE);
    await publicTab.getByTestId('ext-duration').selectOption(DURATION);
    await publicTab.getByTestId('ext-start').selectOption(start);
    await expect(publicTab.getByTestId('ext-submit')).toBeDisabled({timeout: 10000});

    await publicTab.close();
  });
});
