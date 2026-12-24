import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3107';
const output = process.env.SMOKE_OUTPUT || '/tmp/piligrim-ui-polish';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [360, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.locator('#cases').scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    const header = await page.locator('.p-header-inner').evaluate(element => ({
      blur: getComputedStyle(element).backdropFilter,
      background: getComputedStyle(element).backgroundColor,
    }));
    assert.match(header.blur, /blur\(18px\)/, `Production header blur at ${width}`);
    const cards = page.locator('#cases .p-case-card');
    assert.ok(await cards.count(), 'Real case cards exist');
    for (const card of await cards.all()) {
      const metrics = await card.locator('.p-case-data').evaluate(element => ({
        width: element.clientWidth, contentWidth: element.scrollWidth,
      }));
      assert.ok(metrics.contentWidth <= metrics.width + 1, `Metrics fit at ${width}`);
      for (const money of await card.locator('.p-case-money').all()) {
        assert.ok(await money.evaluate(element => element.getClientRects().length === 1), 'Currency stays with amount');
      }
    }
    await page.locator('#cases').screenshot({ path: `${output}/cases-${width}.png` });
    for (const name of ['alexey', 'mikhail']) {
      const portrait = page.locator(`.p-team-photo[src*="${name}-portrait-lavender-20261118.webp"]`);
      assert.equal(await portrait.count(), 1, `${name} portrait is connected`);
      await portrait.scrollIntoViewIfNeeded();
      await expectImage(portrait);
    }
    if (width === 1440) await page.locator('#team').screenshot({ path: `${output}/team-${width}.png` });
    const caseHref = await cards.first().locator('h3 a').getAttribute('href');
    await page.goto(base + caseHref, { waitUntil: 'networkidle' });
    await page.locator('.p-detail-cta').scrollIntoViewIfNeeded();
    const gaps = await page.locator('.p-detail-cta .p-form').evaluate(element => {
      const form = element.getBoundingClientRect(), panel = element.parentElement.getBoundingClientRect();
      return { left: form.left - panel.left, right: panel.right - form.right };
    });
    assert.ok(Math.abs(gaps.left - gaps.right) <= 1, `Centered detail form at ${width}: ${JSON.stringify(gaps)}`);
    await page.locator('.p-detail-cta').screenshot({ path: `${output}/form-${width}.png` });
    await page.locator('.p-form-submit').click();
    assert.equal(await page.locator('input[name="phone"]').getAttribute('aria-invalid'), 'true');
    assert.equal(await page.locator('input[name="phone"]').evaluate(element => document.activeElement === element), true);
    assert.ok(await page.locator('.p-field-error').count() >= 2, 'Phone and consent validation retained');
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    await page.locator('.p-detail-cta').screenshot({ path: `${output}/form-dark-${width}.png` });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No horizontal overflow at ${width}`);
    assert.deepEqual(errors, [], `No browser errors at ${width}`);
    console.log(JSON.stringify({ width, header, formGaps: gaps, status: 'PASS' }));
    await page.close();
  }
} finally {
  await browser.close();
}

async function expectImage(locator) {
  await locator.evaluate(image => image.decode());
  assert.ok(await locator.evaluate(image => image.complete && image.naturalWidth > 0));
}
