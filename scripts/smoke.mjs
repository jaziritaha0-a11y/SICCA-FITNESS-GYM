import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from '@playwright/test';

const PORT = '3201';
const BASE = `http://127.0.0.1:${PORT}`;
const nextBin = `${process.cwd()}/node_modules/next/dist/bin/next`;
const server = spawn(process.execPath, [nextBin, 'start', '-p', PORT], {
  stdio: 'ignore',
  env: {...process.env, NEXT_TELEMETRY_DISABLED: '1'}
});

async function waitForServer() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(`${BASE}/fr`);
      if (res.ok) return;
    } catch {
      // ignore
    }
    await delay(500);
  }
  throw new Error('server timeout');
}

const errors = [];
let browser;
try {
  await waitForServer();
  browser = await chromium.launch();
  const context = await browser.newContext({viewport: {width: 390, height: 844}});
  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  const routes = [
    '',
    '/formules',
    '/espaces',
    '/espaces/musculation',
    '/coachs',
    '/contact',
    '/reservation',
    '/boutique',
    '/challenges',
    '/admin'
  ];

  for (const locale of ['fr', 'ar']) {
    for (const route of routes) {
      const response = await page.goto(`${BASE}/${locale}${route}`, {
        waitUntil: 'networkidle'
      });
      if (!response || response.status() >= 400) {
        throw new Error(`${locale}${route}: HTTP ${response?.status()}`);
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      if (overflow > 1) {
        throw new Error(`${locale}${route}: horizontal overflow ${overflow}px`);
      }
    }
  }

  await page.goto(`${BASE}/ar`, {waitUntil: 'networkidle'});
  const dir = await page.getAttribute('html', 'dir');
  if (dir !== 'rtl') throw new Error(`dir=${dir}`);

  await page.goto(`${BASE}/fr/formules`, {waitUntil: 'networkidle'});
  const planCards = await page.locator('main a[href="/fr/contact"]').count();
  if (planCards < 7) throw new Error(`plan cards=${planCards}`);
  await page.getByRole('button', {name: '12 mois'}).click();
  const totalBefore = await page.locator('main').innerText();
  if (!totalBefore.toLowerCase().includes('séances à l’unité')) {
    throw new Error('single sessions missing');
  }

  await page.goto(`${BASE}/fr/espaces`, {waitUntil: 'networkidle'});
  const spaceLinks = await page.locator('main a[href^="/fr/espaces/"]').count();
  if (spaceLinks < 7) throw new Error(`space links=${spaceLinks}`);

  await page.goto(`${BASE}/fr/coachs`, {waitUntil: 'networkidle'});
  const coachDialogs = await page.getByRole('button', {name: 'Voir le planning'}).count();
  if (coachDialogs !== 8) throw new Error(`coach dialogs=${coachDialogs}`);

  await page.goto(`${BASE}/fr/contact`, {waitUntil: 'networkidle'});
  await page.fill('#contact-name', 'Test Smoke');
  await page.fill('#contact-phone', '+216 20 123 456');
  await page.fill('#contact-question', 'Question de test automatique');
  await page.getByRole('button', {name: 'Envoyer la question'}).click();
  await page
    .getByText('Message enregistré', {exact: true})
    .waitFor({timeout: 5000});
  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem('sicca-demo-v3');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed.state.data.chatQuestions.find(
      (item) => item.memberName === 'Test Smoke'
    );
  });
  if (!saved || saved.phone !== '+216 20 123 456') {
    throw new Error('contact question not persisted');
  }

  for (const path of ['/sitemap.xml', '/robots.txt']) {
    const res = await page.request.get(`${BASE}${path}`);
    if (!res.ok()) throw new Error(`${path}: ${res.status()}`);
    const body = await res.text();
    if (path === '/sitemap.xml' && !body.includes('/ar/formules')) {
      throw new Error('sitemap missing ar alternate');
    }
  }

  await context.close();

  if (errors.length > 0) {
    throw new Error(`console errors:\n${errors.join('\n')}`);
  }

  console.log('smoke ok: routes, RTL, counts, contact persistence, SEO');
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}

