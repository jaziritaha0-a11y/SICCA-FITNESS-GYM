import type {Page} from '@playwright/test';
import {test, expect} from './fixtures';

const STORAGE_KEY = 'sicca-demo-v3';

type DemoData = {
  expenses?: Array<{description?: string}>;
  receipts?: Array<{number?: string}>;
  purchases?: Array<{supplierName?: string}>;
};

type PersistedDemo = {state: {data: DemoData}};

const ADMIN_MODULES = [
  'overview',
  'members',
  'plans',
  'shop',
  'bookings',
  'spaces',
  'coaches',
  'challenges',
  'questions',
  'purchases',
  'expenses',
  'profit',
  'receipts',
  'activityJournal',
  'exports',
  'settings',
];

const HYDRATION_PATTERN =
  /hydrat|did not match|server[- ]rendered|text content does not match|tree hydrated|server html/i;

function captureHydrationProblems(page: Page) {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      const text = message.text();
      if (HYDRATION_PATTERN.test(text)) problems.push(text);
    }
  });
  page.on('pageerror', (error) => {
    if (HYDRATION_PATTERN.test(error.message)) problems.push(error.message);
  });
  return problems;
}

async function openModule(page: Page, moduleId: string) {
  await page.getByTestId(`admin-nav-${moduleId}`).click();
  await page.waitForTimeout(80);
}

test.describe('Hydration: no mismatch warnings', () => {
  for (const locale of ['fr', 'ar'] as const) {
    test(`tous les modules admin (${locale})`, async ({adminPage}) => {
      const problems = captureHydrationProblems(adminPage);

      await adminPage.goto(`/${locale}/admin`, {waitUntil: 'networkidle'});
      await adminPage.getByTestId('admin-nav-overview').waitFor({state: 'visible'});

      for (const moduleId of ADMIN_MODULES) {
        await openModule(adminPage, moduleId);
      }

      expect(problems, problems.join('\n')).toEqual([]);
    });
  }
});

test.describe('Hydration: no transient stale demo data', () => {
  test('aucune valeur du jeu de démonstration après hydratation (fr + ar)', async ({
    adminPage,
  }) => {
    const originals = await adminPage.evaluate((key) => {
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;
      const {state} = JSON.parse(raw) as PersistedDemo;
      const data = state.data;
      return {
        expense: data.expenses?.[0]?.description,
        receipt: data.receipts?.[0]?.number,
      };
    }, STORAGE_KEY);

    if (!originals) {
      throw new Error('données de démonstration absentes du localStorage');
    }

    const sentinels = {
      expense: 'SENTINELLE-DEPENSE-5C',
      receipt: 'SENTINELLE-RECU-5C',
    };

    await adminPage.evaluate(
      ({key, originals, sentinels}) => {
        const raw = window.localStorage.getItem(key);
        if (!raw) throw new Error('clé localStorage absente');
        const parsed = JSON.parse(raw) as PersistedDemo;
        const data = parsed.state.data;

        if (data.expenses?.[0] && originals.expense) {
          data.expenses[0].description = sentinels.expense;
        }
        if (data.receipts?.[0] && originals.receipt) {
          data.receipts[0].number = sentinels.receipt;
        }

        window.localStorage.setItem(key, JSON.stringify(parsed));
      },
      {key: STORAGE_KEY, originals, sentinels}
    );

    const originalsPresent = [originals.expense, originals.receipt].filter(
      (value): value is string => Boolean(value)
    );
    expect(originalsPresent.length).toBeGreaterThan(0);

    await adminPage.addInitScript(() => {
      const frames: string[] = [];
      (window as unknown as {__hydrationFrames: string[]}).__hydrationFrames = frames;

      const record = () => {
        try {
          frames.push(document.body ? document.body.innerText : '');
        } catch {
          frames.push('');
        }
        if (frames.length < 4000) requestAnimationFrame(record);
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(record), {
          once: true,
        });
      } else {
        requestAnimationFrame(record);
      }
    });

    for (const locale of ['fr', 'ar'] as const) {
      await adminPage.goto(`/${locale}/admin`, {waitUntil: 'networkidle'});
      await adminPage.getByTestId('admin-nav-overview').waitFor({state: 'visible'});

      await adminPage.getByTestId('admin-nav-purchases').click();
      await adminPage.getByTestId('purchases-tab-suppliers').waitFor({state: 'visible'});

      await adminPage.getByTestId('admin-nav-expenses').click();
      await adminPage.getByTestId('expense-add').waitFor({state: 'visible'});

      await adminPage.getByTestId('admin-nav-receipts').click();
      await adminPage.getByTestId('receipt-row-rec-001').waitFor({state: 'visible'});

      await adminPage.waitForTimeout(600);

      const frames = await adminPage.evaluate(
        () => (window as unknown as {__hydrationFrames: string[]}).__hydrationFrames
      );

      const stale = frames.filter((frame) =>
        originalsPresent.some((value) => frame.includes(value))
      );

      expect(stale, `valeur de démonstration visible après hydratation (${locale})`).toEqual([]);
    }
  });
});
