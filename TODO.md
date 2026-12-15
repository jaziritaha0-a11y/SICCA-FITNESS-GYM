# SICCA FITNESS - Mini-ERP Admin Panel: Remaining Tasks

## Core Implementation: ✅ COMPLETE
- All 6 new admin modules implemented (Purchases, Expenses, Profit, Receipts, Activity Journal, Exports)
- Data layer with repository pattern (Zustand + localStorage)
- Analytics functions for P&L, margins, breakeven, reorder suggestions
- Server actions for CRUD + CSV exports
- French/Arabic translations with RTL support
- Build passes, TypeScript clean

---

## Remaining: E2E Test Fixes

### 1. Fix Admin Panel Hydration Timing (High)
**File:** `lib/hooks/use-demo-data.ts`
- `useDemoData` hook must wait for `localStorage` hydration (`state.hydrated === true`) before returning data
- Current implementation causes admin modules to render with stale seed data instead of updated bookings
- Use `useSyncExternalStore` with proper hydration check

### 2. Update E2E Test Selectors (High)
**File:** `scripts/e2e.mjs`
- Replace all `page.getByRole('tab').nth(X)` with `page.getByTestId('admin-nav-{module}')`
- Admin modules order: `overview`, `members`, `plans`, `shop`, `bookings`, `spaces`, `coaches`, `challenges`, `questions`, `purchases`, `expenses`, `profit`, `receipts`, `activityJournal`, `exports`, `settings`
- Example: Bookings = `admin-nav-bookings` (index 4)

### 3. Verify Bookings Tab Switching (Medium)
**File:** `components/admin/admin-bookings.tsx`
- Two internal tabs: `requests` (pending) and `planning` (confirmed)
- Buttons use `t('requestsTab')` / `t('planningTab')` - need stable test selectors
- Add `data-testid="bookings-tab-requests"` and `data-testid="bookings-tab-planning"`

### 4. Run Full E2E Suite (High)
```bash
npm run e2e
```
Expected flows: bookings → external coach → shop → challenges → chatbot → admin → crowd override

### 5. Run Smoke Test (Medium)
```bash
npm run smoke
```
Verify all routes render without horizontal overflow on:
- 390px (mobile)
- 1440px (desktop)
- Both FR and AR locales

---

## Acceptance Criteria Verification (from Prompt 4B)

### 6. Screenshot Captures (High)
**Command:** `npm run screens` (or extend smoke test)
Capture all **new admin screens** in **FR and AR** at **390px and 1440px**:

| Screen | Route | FR 390 | FR 1440 | AR 390 | AR 1440 |
|--------|-------|--------|---------|--------|---------|
| Purchases & Suppliers | `/fr/admin` → Achats | ☐ | ☐ | ☐ | ☐ |
| Expenses | `/fr/admin` → Dépenses | ☐ | ☐ | ☐ | ☐ |
| Profit / Marges | `/fr/admin` → Résultat & Marges | ☐ | ☐ | ☐ | ☐ |
| Receipts | `/fr/admin` → Reçus | ☐ | ☐ | ☐ | ☐ |
| Activity Journal | `/fr/admin` → Journal d'activité | ☐ | ☐ | ☐ | ☐ |
| Exports | `/fr/admin` → Exports | ☐ | ☐ | ☐ | ☐ |
| Updated Overview (profit card) | `/fr/admin` → Vue d'ensemble | ☐ | ☐ | ☐ | ☐ |

### 7. Playwright Scenario: Purchase → Stock → Profit → Receipt (High)
**File:** `scripts/e2e.mjs` (add new scenario or extend existing)

```javascript
// Scenario: Enregistrer un achat fournisseur → constater entrée de stock → baisse bénéfice → imprimer reçu
async function testPurchaseFlow(page, locale) {
  // 1. Login admin
  await page.goto(`${BASE}/${locale}/admin/login`);
  await page.getByTestId('admin-demo-admin').click();
  await page.getByTestId('admin-login-submit').click();
  await page.waitForURL(`${BASE}/${locale}/admin`);

  // 2. Go to Purchases tab
  await page.getByTestId('admin-nav-purchases').click();

  // 3. Create supplier if needed
  // 4. Create purchase order with product lines
  // 5. Receive purchase (click "Recevoir")
  // 6. Verify stock increased in Products/Shop
  await page.getByTestId('admin-nav-shop').click();
  // Check product stock updated

  // 7. Go to Profit tab - verify monthly profit decreased
  await page.getByTestId('admin-nav-profit').click();
  // Read profit card value, compare with before

  // 8. Trigger receipt generation (e.g., validate external booking or pickup shop order)
  // 9. Go to Receipts tab
  await page.getByTestId('admin-nav-receipts').click();
  // 10. Find new receipt, click Print, verify print dialog / PDF content
}
```

**Verification points:**
- ✅ Stock increases after purchase reception
- ✅ Monthly profit decreases by purchase cost
- ✅ Receipt generated, numbered, bilingual, printable
- ✅ Activity journal logs the actions

---

## Quick Test Commands
```bash
# Build & typecheck
npm run build
npm run typecheck

# Lint
npm run lint

# E2E
npm run e2e

# Smoke
npm run smoke

# Screenshots (if script exists)
npm run screens
```

---

## Quick Test Commands
```bash
# Build & typecheck
npm run build
npm run typecheck

# Lint
npm run lint

# E2E
npm run e2e

# Smoke
npm run smoke
```

---

## Notes
- Demo credentials: `admin` / `admin` or `coach` / `coach`
- LocalStorage key: `sicca-demo-v3`
- Admin login at `/{locale}/admin/login`
- Default locale: `fr` (also test `ar` for RTL)