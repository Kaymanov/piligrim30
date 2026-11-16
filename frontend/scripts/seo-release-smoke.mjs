/* Production build on local :3107 (SITE_URL=production) and :3108 (SITE_URL=test).
   Use deploy/seo-smoke-fixtures.py with a disposable /tmp SQLite database.
   Counter requests are stubbed; this never sends telemetry or real leads. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const errors = [];
await context.route('https://mc.yandex.ru/**', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
await context.route('https://www.googletagmanager.com/**', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
await context.route(/google-analytics\.com/, route => route.abort());
// Form requests are synthetic, so no database writes or notifications occur.
await context.route('**/api/v1/csrf/', route => route.fulfill({ json: { csrfToken: 'smoke-only' } }));
await context.route('**/api/v1/leads/', route => route.fulfill({ status: 201, json: { status: 'accepted' } }));
const page = await context.newPage();
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => {
  if (message.type() === 'error' && /hydrat|didn't match/i.test(message.text())) errors.push(message.text());
});
try {
  const response = await page.goto('http://127.0.0.1:3107/seo-smoke-landing', { waitUntil: 'networkidle' });
  assert.equal(response.status(), 200);
  assert.equal(await page.title(), 'Managed landing SEO title');
  assert.equal(await page.locator('h1').innerText(), 'Managed landing H1');
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://piligrim30.ru/seo-smoke-landing');
  assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /index, follow/);
  await page.waitForFunction(() => window.gtag && window.ym?.a?.length);
  let yandex = await page.evaluate(() => window.ym.a);
  assert.equal(yandex.filter(call => call[1] === 'init').length, 1);
  assert.equal(yandex.filter(call => call[1] === 'hit').length, 1);
  assert.equal(yandex[0][2].defer, true);
  const google = await page.evaluate(() => window.dataLayer);
  assert.equal(google.filter(call => call[0] === 'config').length, 1);
  assert.equal(google.find(call => call[0] === 'config')[1], 'G-TEST12345');
  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
  assert.ok(schemas.some(text => JSON.parse(text)['@type'] === 'LegalService'));
  await page.locator('.p-desktop-nav').getByRole('link', { name: 'SEO smoke service', exact: true }).click();
  await page.waitForURL('**/seo-smoke-service');
  await page.waitForFunction(() => window.ym.a.filter(call => call[1] === 'hit').length === 2);
  assert.equal(await page.locator('h1').innerText(), 'Managed service H1');
  yandex = await page.evaluate(() => window.ym.a);
  assert.equal(yandex.filter(call => call[1] === 'init').length, 1);
  assert.equal(yandex.filter(call => call[1] === 'hit').length, 2);
  assert.equal((await page.evaluate(() => window.dataLayer)).filter(call => call[0] === 'config').length, 1);
  const sitemap = await context.request.get('http://127.0.0.1:3107/sitemap.xml');
  const xml = await sitemap.text();
  assert.match(xml, /seo-smoke-landing/); assert.match(xml, /seo-smoke-service/);
  assert.doesNotMatch(xml, /seo-smoke-draft/);
  assert.equal((await context.request.get('http://127.0.0.1:3107/seo-smoke-draft')).status(), 404);
  assert.equal((await context.request.get('http://127.0.0.1:3107/missing-seo-page')).status(), 404);
  console.log('Production SSR: managed pages/services, metadata, sanitized HTML, sitemap, real 404 and SPA counters OK');

  await page.goto('http://127.0.0.1:3107/', { waitUntil: 'networkidle' });
  const form = page.locator('form').filter({ has: page.locator('input[name="phone"]') }).first();
  await form.locator('input[name="phone"]').fill('+79990001122');
  await form.locator('input[name="consent_accepted"]').check();
  await form.locator('button[type="submit"]').click();
  await page.waitForFunction(() => window.dataLayer.some(call => call[0] === 'event' && call[1] === 'generate_lead'));
  const events = await page.evaluate(() => ({ ym: window.ym.a, google: window.dataLayer }));
  assert.equal(events.ym.filter(call => call[1] === 'reachGoal' && call[2] === 'lead_submitted').length, 1);
  assert.doesNotMatch(JSON.stringify(events), /79990001122|consent_accepted/);
  console.log('Accepted synthetic lead: one goal/event, no form values in telemetry OK');

  await page.goto('http://127.0.0.1:3108/seo-smoke-landing', { waitUntil: 'networkidle' });
  assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex/);
  assert.equal(await page.locator('script[src*="metrika"], script[src*="googletagmanager"]').count(), 0);
  assert.equal(await page.evaluate(() => typeof window.gtag), 'undefined');
  assert.match(await (await context.request.get('http://127.0.0.1:3108/robots.txt')).text(), /Disallow: \//);
  assert.doesNotMatch(await (await context.request.get('http://127.0.0.1:3108/sitemap.xml')).text(), /<url>/);
  assert.deepEqual(errors, []);
  console.log('Test environment: noindex, blocked robots, empty sitemap, counters absent, no hydration errors OK');
} finally {
  await browser.close();
}
