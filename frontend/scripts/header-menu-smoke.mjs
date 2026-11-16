/* Regression check: a scrolled pill must reveal fullscreen without morphing
   through rounded intermediate geometry. Uses an existing Playwright install. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SMOKE_BASE_URL || 'http://localhost:3100';
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const results = [];
  for (const width of [1199, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.evaluate(() => scrollTo({ top: 400, behavior: 'instant' }));
    await page.waitForTimeout(600);
    assert.equal(await page.locator('.p-header-scrolled').count(), 1);
    const frames = await page.evaluate(async () => {
      document.querySelector('.p-menu-toggle').click();
      const frames = [];
      for (let index = 0; index < 35; index++) {
        await new Promise(requestAnimationFrame);
        if (!document.querySelector('.p-header-menu-open')) continue;
        const element = document.querySelector('.p-header-inner');
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        frames.push({ width: rect.width, radius: parseFloat(style.borderTopLeftRadius) });
      }
      return frames;
    });
    assert.equal(frames.length > 0, true);
    assert.equal(frames.every(frame => frame.width === width && frame.radius === 0), true,
      `Opening must use fullscreen geometry from the first frame at ${width}px`);
    await page.keyboard.press('Escape');
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(600);
    const border = await page.locator('.p-header-inner').evaluate(element => getComputedStyle(element).borderBottomColor);
    assert.equal(border, 'rgba(0, 0, 0, 0)', 'The flat header must not have a gray separator');
    results.push({ width, frames: frames.length, fullscreenFromFirstFrame: true, separator: false });
  }
  console.log(JSON.stringify(results, null, 2));
} finally { await browser.close(); }
