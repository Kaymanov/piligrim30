/* Requires an isolated PostgreSQL release_test fixture behind local nginx:3106.
   Never point this editing test at the VPS or the working preview database. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = 'http://127.0.0.1:3106';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => {
  if (message.type() === 'error' && /hydrat|didn't match/i.test(message.text())) errors.push(message.text());
});
const body = () => page.locator('body').innerText();
async function save() {
  await Promise.all([page.waitForURL(/\/admin\/[^?]+\/$/), page.locator('input[name="_save"]').click()]);
}
async function editRichText(text) {
  const editor = page.locator('.ck-editor__editable[contenteditable="true"]').first();
  await editor.waitFor(); await editor.click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(text);
}
try {
  await page.goto(`${base}/spisanie-dolgov`, { waitUntil: 'networkidle' });
  assert.match(await body(), /CMS H1 before/);
  assert.match(await body(), /CMS body before/);
  const structured = await page.locator('script[type="application/ld+json"]').allTextContents();
  assert.ok(structured.some(text => JSON.parse(text)['@type'] === 'Service'));

  await page.goto(`${base}/admin/`, { waitUntil: 'networkidle' });
  await page.locator('#id_username').fill('release-audit');
  await page.locator('#id_password').fill('local-release-test-only');
  await page.locator('input[type="submit"]').click();
  await page.waitForURL(`${base}/admin/`);

  await page.goto(`${base}/admin/services/service/1/change/`, { waitUntil: 'networkidle' });
  await page.locator('#id_h1').fill('CMS H1 after admin save');
  await page.locator('#id_short_description').fill('CMS intro after admin save');
  await editRichText('CMS body after admin save');
  await save();
  await page.goto(`${base}/spisanie-dolgov`, { waitUntil: 'networkidle' });
  assert.match(await body(), /CMS H1 after admin save/);
  assert.match(await body(), /CMS body after admin save/);
  console.log('Service H1/introduction/rich content: admin → production HTML OK');

  await page.goto(`${base}/admin/pages/page/1/change/`, { waitUntil: 'networkidle' });
  await page.locator('#id_h1').fill('Legal H1 after admin save');
  await editRichText('Legal content after admin save');
  await save();
  await page.goto(`${base}/privacy-policy`, { waitUntil: 'networkidle' });
  assert.match(await body(), /Legal H1 after admin save/);
  assert.match(await body(), /Legal content after admin save/);
  console.log('Legal document: admin → production HTML OK');

  await page.goto(`${base}/admin/seo/seopage/add/`, { waitUntil: 'networkidle' });
  await page.locator('#id_path').selectOption('/spisanie-dolgov');
  await page.locator('#id_seo_title').fill('SEO live admin roundtrip');
  await page.locator('#id_seo_description').fill('SEO description live admin roundtrip');
  await save();
  await page.goto(`${base}/spisanie-dolgov`, { waitUntil: 'networkidle' });
  assert.match(await page.title(), /SEO live admin roundtrip/);
  assert.equal(await page.locator('meta[name="description"]').getAttribute('content'), 'SEO description live admin roundtrip');
  assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex/);
  console.log('SEO admin → server metadata, test noindex OK');

  await page.goto(`${base}/admin/homepage/homesection/1/change/`, { waitUntil: 'networkidle' });
  await page.locator('#id_body').fill('Homepage unpublished admin roundtrip');
  await save();
  await page.goto(base, { waitUntil: 'networkidle' });
  assert.doesNotMatch(await body(), /Homepage unpublished admin roundtrip/);
  await page.goto(`${base}/admin/homepage/homepage/preview/`, { waitUntil: 'networkidle' });
  assert.match(await body(), /Homepage unpublished admin roundtrip/);
  await page.goto(`${base}/admin/homepage/homepage/`, { waitUntil: 'networkidle' });
  await page.locator('input[name="_selected_action"]').check();
  await page.locator('select[name="action"]').first().selectOption('publish_selected');
  await page.locator('button[name="index"]').first().click();
  await page.goto(base, { waitUntil: 'networkidle' });
  assert.match(await body(), /Homepage unpublished admin roundtrip/);
  console.log('Homepage draft → preview → explicit publication OK');

  await page.goto(`${base}/admin/redirects/redirect/add/`, { waitUntil: 'networkidle' });
  await page.locator('#id_old_path').fill('/legacy-release-check');
  await page.locator('#id_new_path').fill('/spisanie-dolgov');
  await save();
  const redirect = await page.request.get(`${base}/legacy-release-check?utm_source=audit`, { maxRedirects: 0 });
  assert.equal(redirect.status(), 301);
  const destination = new URL(redirect.headers().location);
  assert.equal(destination.origin, base);
  assert.equal(destination.pathname + destination.search, '/spisanie-dolgov?utm_source=audit');
  const robots = await page.request.get(`${base}/robots.txt`);
  assert.match(await robots.text(), /Disallow: \//);
  const missing = await page.request.get(`${base}/blog/absent-release-post`);
  assert.equal(missing.status(), 404);
  assert.deepEqual(errors, []);
  console.log('Admin redirect 301, query preservation, robots and genuine 404 OK');
} finally {
  await browser.close();
}
