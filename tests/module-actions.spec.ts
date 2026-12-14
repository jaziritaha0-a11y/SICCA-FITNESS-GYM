import {test, expect} from './fixtures';
import type {Page} from '@playwright/test';

async function expectToast(page: Page, text: string) {
  await expect(page.getByText(text, {exact: true}).first()).toBeVisible();
}

test.describe('Admin Module Actions', () => {
  test.describe('Abonnés (Members)', () => {
    test('add member', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-members').click();
      await adminPage.getByTestId('member-add').click();
      await adminPage.getByTestId('member-name').fill('E2E Membre Test');
      await adminPage.getByTestId('member-phone').fill('20 999 888');
      await adminPage.getByTestId('member-plan').selectOption('plan-musculation');
      await adminPage.getByTestId('member-duration').selectOption('3');
      await adminPage.getByTestId('member-save').click();
      await expectToast(adminPage, 'Abonné enregistré');

      await adminPage.getByTestId('member-search').fill('E2E Membre Test');
      await expect(adminPage.getByText('E2E Membre Test').first()).toBeVisible();
    });

    test('renew member', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-members').click();
      await adminPage.locator('[data-testid^="member-renew-"]').first().click();
      await expectToast(adminPage, 'Abonnement renouvelé');
    });

    test('export CSV', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-members').click();
      const downloadPromise = adminPage.waitForEvent('download');
      await adminPage.getByRole('button', {name: /exporter csv/i}).click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toMatch(/membres.*\.csv/);
    });
  });

  test.describe('Formules (Plans)', () => {
    test('change price and verify on public site', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-plans').click();
      await adminPage.locator('[data-testid^="plan-price-"]').first().click();
      await adminPage.getByTestId('plan-price-input').fill('75');
      await adminPage.getByTestId('plan-price-save').click();
      await expectToast(adminPage, 'Tarif mis à jour');

      const publicPage = await adminPage.context().newPage();
      await publicPage.goto('/fr/formules', {waitUntil: 'networkidle'});
      await expect(publicPage.getByText('75', {exact: true}).first()).toBeVisible();
      await publicPage.close();
    });
  });

  test.describe('Boutique & Stock', () => {
    test('stock entry', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-shop').click();
      await adminPage.locator('[data-testid^="stock-"]').first().click();
      await adminPage.getByTestId('stock-quantity').fill('5');
      await adminPage.getByTestId('stock-save').click();
      await expectToast(adminPage, 'Stock mis à jour');
    });

    test('order pickup', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-shop').click();
      await adminPage.getByRole('button', {name: /commandes/i}).click();
      await adminPage.locator('[data-testid^="order-pickup-"]').first().click();
      await expectToast(adminPage, 'Commande marquée comme retirée');
    });
  });

  test.describe('Réservations (Bookings)', () => {
    test('validate a pending booking', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-bookings').click();
      const booking = adminPage.locator('article[data-testid^="admin-booking-"]').first();
      await booking.getByRole('button', {name: /valider/i}).click();
      await expectToast(adminPage, 'Réservation validée');
    });

    test('refuse booking with reason', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-bookings').click();
      const booking = adminPage.locator('article[data-testid^="admin-booking-"]').first();
      await booking.getByRole('button', {name: /refuser/i}).click();
      await adminPage.getByTestId('booking-refuse-reason').fill('Créneau complet');
      await adminPage.getByTestId('booking-refuse-confirm').click();
      await expectToast(adminPage, 'Demande refusée');
    });
  });

  test.describe('Espaces (Spaces)', () => {
    test('override crowd level', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-spaces').click();
      const override = adminPage.locator('[data-testid^="space-override-"]').first();
      await override.selectOption('high');
      await expectToast(adminPage, 'Affluence mise à jour');
      await expect(override).toHaveValue('high');
    });
  });

  test.describe('Coachs', () => {
    test('toggle coach availability', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-coaches').click();
      const toggle = adminPage.getByRole('switch').first();
      await expect(toggle).toBeVisible();
      await toggle.click();
      await expectToast(adminPage, 'Disponibilité mise à jour');
    });
  });

  test.describe('Challenges', () => {
    test('create challenge', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-challenges').click();
      await adminPage.getByTestId('challenge-add').click();
      await adminPage.getByTestId('challenge-title-fr').fill('E2E Challenge Test');
      await adminPage.getByTestId('challenge-title-ar').fill('تحدي تجريبي');
      await adminPage.getByTestId('challenge-description-fr').fill('Description du challenge de test.');
      await adminPage.getByTestId('challenge-description-ar').fill('وصف التحدي التجريبي.');
      await adminPage.getByTestId('challenge-save').click();
      await expectToast(adminPage, 'Challenge enregistré');
      await expect(adminPage.getByText('E2E Challenge Test').first()).toBeVisible();
    });

    test('update score and close challenge', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-challenges').click();
      await adminPage.locator('[data-testid^="challenge-detail-"]').first().click();
      await adminPage.locator('[data-testid^="entry-score-"]').first().click();
      await expectToast(adminPage, 'Score mis à jour');
      await adminPage.getByTestId('challenge-close').click();
      await expectToast(adminPage, 'Challenge clôturé');
    });
  });

  test.describe('Questions clients', () => {
    test('answer and mark handled', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-questions').click();
      await adminPage.locator('button[data-testid^="question-chat-"]').first().click();
      await adminPage.getByRole('dialog').locator('textarea').fill('Réponse envoyée depuis le test E2E.');
      await adminPage.getByTestId('question-handle').click();
      await expectToast(adminPage, 'Question traitée');
    });
  });

  test.describe('Réinitialiser la démo', () => {
    test('reset demo from settings', async ({adminPage}) => {
      await adminPage.getByTestId('admin-nav-settings').click();
      await adminPage.getByRole('button', {name: /^réinitialiser$/i}).first().click();
      await adminPage.getByTestId('settings-reset-confirm').click();
      await expectToast(adminPage, 'Données de démonstration restaurées');
    });
  });
});
