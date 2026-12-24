/* Browser integration checks against an isolated LOCAL database only.
   PLAYWRIGHT_MODULE may point at an already installed Playwright package. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const testPhone = '+7999' + String(Date.now()).slice(-7);
const base = process.env.SMOKE_BASE_URL || 'http://localhost:3100';
if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname)) throw Error('Use an isolated local server; all lead submissions are mocked.');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const checks = [];
  try {
    for (const width of [1440, 1024, 768, 390, 360]) {
      await page.setViewportSize({ width, height: 950 });
      await page.goto(base, { waitUntil: 'networkidle' });
      assert.equal(await page.locator('h1').count(), 1);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `overflow at ${width}`);
      assert.equal(await page.locator('.p-problem-grid>li').count(), 8);
      assert.equal(await page.locator('.p-timeline>li').count(), 8);
      const workflow = page.locator('.p-workflow');
      const controls = workflow.locator('.p-workflow-controls button');
      assert.ok(await controls.first().isDisabled());
      if (width <= 980) await workflow.locator('select').selectOption('7');
      else await workflow.locator('.p-timeline button').last().click();
      assert.equal(await workflow.locator('.p-workflow-meta:visible span').first().textContent(), 'Этап 8 из 8');
      await controls.last().click();
      assert.ok(await controls.first().isDisabled());
      assert.equal(await page.locator('.p-team-card').count(), 3);
      assert.equal(await page.locator('a[href^="https://max.ru/"]').count() > 0, true);
      if (width < 720) {
        await page.locator('.p-menu-toggle').click();
        assert.equal(await page.locator('.p-menu-toggle').getAttribute('aria-expanded'), 'true');
        assert.equal(await page.locator('.p-menu-panel').getAttribute('inert'), null);
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('.p-menu-toggle').getAttribute('aria-expanded'), 'false');
        assert.equal(await page.locator('.p-menu-toggle').evaluate(el => el === document.activeElement), true);
      }
      checks.push(`layout ${width}`);
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.locator('.p-header-row .p-ai-button').click();
    assert.equal(await page.locator('dialog[open] textarea').count(), 1);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.p-header-row .p-ai-button').evaluate(el => el === document.activeElement), true);
    checks.push('AI dialog opens; Escape restores focus');

    const quiz = page.locator('#quiz');
    await quiz.scrollIntoViewIfNeeded();
    for (let step = 0; step < 6; step++) {
      await page.waitForFunction(() => !document.querySelector('#quiz fieldset.p-quiz-question')?.disabled);
      await quiz.locator('.p-quiz-options input').first().check();
      if (step === 3) { // Property: multi-select and exclusive none.
        await quiz.locator('.p-quiz-options input').nth(1).check();
        assert.equal(await quiz.locator('input:checked').count(), 2);
        const none = quiz.locator('.p-quiz-options label').last();
        await none.locator('input').check();
        assert.equal(await quiz.locator('input:checked').count(), 1);
      }
      const next = quiz.locator('.p-quiz-navigation button').last();
      await next.focus(); await next.press('Enter');
      if (step < 5) await page.waitForFunction(n => document.querySelector('#quiz [role=progressbar]')?.getAttribute('aria-valuenow') === String(n), step + 2);
    }
    await quiz.locator('.p-quiz-result').waitFor();
    assert.equal(await quiz.locator('.p-answer-summary>div').count(), 6);
    assert.equal(await quiz.locator('.p-quiz-form').count(), 1);
    checks.push('six quiz answers; multi-select; result before contact form');
    const form = quiz.locator('form');
    await form.getByLabel(/^Имя/).fill('Проверка интерфейса');
    await form.getByLabel(/^Телефон/).fill(testPhone);
    await form.getByLabel(/^Комментарий/).fill('Локальная проверка. Не реальное обращение.');
    await form.getByRole('button', { name: 'Отправить результат юристу' }).click();
    assert.equal(await form.locator('[aria-invalid="true"][type="checkbox"]').count(), 1);
    await form.locator('input[type="checkbox"]').check();
    let intercepted; let failLead = true;
    await page.route('**/api/v1/leads/quiz/', async route => {
      intercepted = route.request().postDataJSON();
      await route.fulfill({ status: failLead ? 503 : 201, contentType: 'application/json', body: failLead ? '{"detail":"Local failure simulation"}' : '{"id":9901,"accepted":true}' });
    });
    await form.getByRole('button', { name: 'Отправить результат юристу' }).click();
    await form.locator('[role="alert"]').waitFor();
    assert.equal(await form.getByLabel(/^Телефон/).inputValue(), testPhone);
    assert.equal(await quiz.locator('.p-answer-summary>div').count(), 6);
    assert.equal(Object.keys(intercepted.quiz_answers).length, 6);
    assert.equal(intercepted.source_page, `${base}/`);
    failLead = false;
    const submitted = page.waitForResponse(r => r.url().endsWith('/leads/quiz/') && r.request().method() === 'POST');
    await form.getByRole('button', { name: 'Отправить результат юристу' }).click();
    const response = await submitted;
    assert.equal(response.status(), 201, await response.text());
    await quiz.locator('.p-form-success').waitFor();
    checks.push('consent validation; failed send preserves answers and inputs; retry succeeds');

    await page.locator('.p-team-card').nth(1).getByRole('button').click();
    const dialog = page.locator('dialog[open]');
    await dialog.locator('.p-form-lawyer').waitFor();
    assert.match(await dialog.locator('.p-form-lawyer').innerText(), /Михаил/);
    await page.keyboard.press('Escape');
    checks.push('selected lawyer reaches consultation form');

    await page.locator('.p-theme-toggle').click();
    assert.equal(await page.locator('html').evaluate(el => el.classList.contains('dark')), true);
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('html').evaluate(el => el.classList.contains('dark')), true);
    checks.push('dark theme survives reload');
    await page.locator('.p-theme-toggle').click();
    for (const path of ['/contacts', '/cases', '/reviews', '/faq', '/blog', '/services', '/bankrotstvo-fizicheskih-lic']) {
      const response = await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
      assert.equal(response.status(), 200, path);
      assert.equal(await page.locator('h1').count(), 1, path);
    }
    checks.push('existing sections and service routes return 200');
    await page.setViewportSize({ width: 777, height: 626 });
    const missing = await page.goto(base + '/missing-home-scroll-test', { waitUntil: 'networkidle' });
    assert.equal(missing.status(), 404);
    await page.getByRole('link', { name: 'На главную', exact: true }).click();
    await page.locator('.p-hero').waitFor();
    await page.waitForLoadState('networkidle');
    assert.equal(await page.evaluate(() => window.scrollY), 0, '404 to home');
    for (const selector of ['header .p-brand', 'footer a[href="/"]']) {
      await page.evaluate(() => window.scrollTo({ top: 2400, behavior: 'instant' }));
      await page.locator(selector).first().click();
      await page.waitForFunction(() => window.scrollY === 0);
    }
    checks.push('404 and both brand links return to the top of the homepage');
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ checks, browserErrors: errors }, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
