/* Regression: Firefox restores dynamic button.disabled values on reload before
   React hydrates. Catch console hydration errors as well as page exceptions. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const playwright = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browserName = process.env.SMOKE_BROWSER || 'firefox';
const base = process.env.SMOKE_BASE_URL || 'http://localhost:3000';
if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname)) {
  throw new Error('Run this check against a local preview only.');
}
const browser = await playwright[browserName].launch({ headless: true });
const errors = [];
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on('console', message => {
  if (message.type() === 'error' && /hydrat|server rendered|didn't match/i.test(message.text())) {
    errors.push(message.text());
  }
});
page.on('pageerror', error => errors.push(error.message));

try {
  await page.goto(base, { waitUntil: 'networkidle' });
  const prev = page.getByRole('button', { name: 'Предыдущие отзывы', exact: true });
  const next = page.getByRole('button', { name: 'Следующие отзывы', exact: true });
  await next.waitFor({ state: 'visible' });
  await page.waitForFunction(() => !document.querySelector('.p-review-next')?.disabled);
  assert.equal(await prev.isDisabled(), true);

  for (let iteration = 0; iteration < 2; iteration++) {
    await next.click();
    await page.waitForFunction(() => document.querySelector('.p-review-prev')?.disabled === false);
    await page.reload({ waitUntil: 'networkidle' });
    assert.deepEqual(errors, [], `Hydration after carousel navigation and reload (${browserName})`);
    // Restore the start through the real keyboard interface before repeating.
    const viewport = page.locator('.p-review-carousel-viewport');
    await viewport.focus();
    await viewport.press('Home');
    await page.waitForFunction(() => document.querySelector('.p-review-prev')?.disabled === true);
    console.log(`${browserName}: carousel navigation and reload ${iteration + 1} OK`);
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelector('.p-review-autoplay')?.disabled === true);
  assert.deepEqual(errors, [], `Hydration with reduced motion (${browserName})`);
  console.log(`${browserName}: reduced motion and console hydration checks OK`);
} finally {
  await browser.close();
}
