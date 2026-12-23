import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

import { chromium, firefox, webkit } from 'playwright';

const reportURL = pathToFileURL(resolve('.test/material3-check/index.html')).href;

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
test(`${name} comparison navigation supports history, reload and app-bar back`, async () => {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage();
    await page.goto(reportURL);
    await page.waitForFunction(() => customElements.get('mdw-top-app-bar'));
    const preview = page.getByRole('button', { name: 'Inspect Checkbox Unselected, selected and indeterminate · Firefox' });
    await preview.click();
    assert.match(page.url(), /comparison=checkbox-overview-img-001/);
    assert.equal(await page.locator('#actual input:checked').inputValue(), 'firefox');
    await page.locator('#actual').getByLabel('WebKit').check();
    assert.match(page.url(), /browser=webkit/);
    await page.goBack();
    await page.locator('#overview').waitFor({ state: 'visible' });
    assert.equal(await preview.evaluate((element) => element === document.activeElement), true);
    await page.goForward();
    await page.locator('#detail').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#actual input:checked').inputValue(), 'webkit');
    await page.reload();
    await page.locator('#detail').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#actual input:checked').inputValue(), 'webkit');
    await page.getByRole('button', { name: 'All comparisons' }).click();
    await page.locator('#overview').waitFor({ state: 'visible' });

    const direct = await browser.newPage();
    await direct.goto(`${reportURL}#comparison=cards-overview-img-001&browser=firefox`);
    assert.equal(await direct.locator('#actual input:checked').inputValue(), 'firefox');
    assert.equal(await direct.getByRole('link', { name: 'Material specifications' }).getAttribute('href'), 'https://m3.material.io/components/cards/specs');
    await direct.goto(`${reportURL}#comparison=badges-overview-img-001&browser=${name}`);
    assert.equal(await direct.getByRole('link', { name: 'Material specifications' }).getAttribute('href'), 'https://m3.material.io/components/badges/specs');
    assert.equal(await direct.getByRole('link', { name: 'Material source page' }).getAttribute('href'), 'https://m3.material.io/components/badges/overview');
    assert.equal(await direct.getByRole('link', { name: 'Material specifications' }).isVisible(), true);
    for (const id of ['badges-specs-img-001', 'badges-specs-img-002']) {
      await direct.goto(`${reportURL}#comparison=${id}&browser=${name}`);
      await direct.waitForFunction(() => document.querySelector('#metric').textContent.includes('Pixelmatch differences'));
      assert.equal(await direct.locator('#split').isVisible(), true);
      assert.equal(await direct.getByLabel('Heatmap').isVisible(), true);
      assert.match(await direct.locator('#fixture-source').textContent(), new RegExp(id));
    }
    await direct.getByRole('button', { name: 'All comparisons' }).click();
    await direct.locator('#overview').waitFor({ state: 'visible' });
    assert.equal(new URL(direct.url()).hash, '');
    await direct.goto(`${reportURL}#comparison=textfield-overview-img-001&browser=${name}`);
    await direct.waitForFunction(() => document.querySelector('#metric').textContent.includes('Exact RGB differences'));
    assert.match(await direct.locator('#metric').textContent(), /Pixelmatch differences: \d/);
    assert.match(await direct.locator('#ocr-baseline').textContent(), /text field|filled|outlined/i);
    assert.match(await direct.locator('#ocr-actual').textContent(), /text field|filled|outlined/i);
    assert.match(await direct.locator('#ocr-match').textContent(), /recognized baseline words/i);
    const fixtureHTML = await direct.locator('#fixture-html').textContent();
    assert.match(fixtureHTML, /\n  <div class="reference-example">\n    <mdw-input/);
    assert.match(fixtureHTML, /value="Filled"/);
    assert.match(fixtureHTML, /supporting="Supporting text"/);
    assert.doesNotMatch(await direct.locator('#message').textContent(), /dimensions do not match/i);
    await direct.goto(`${reportURL}#comparison=navrail-overview-img-001&browser=${name}`);
    await direct.waitForFunction(() => document.querySelector('#metric').textContent.includes('Excluded:'));
    assert.match(await direct.locator('#mask-info').textContent(), /First gallery photograph/);
    assert.match(await direct.locator('#metric').textContent(), /Excluded: [1-9]/);
    const maskToggle = direct.getByLabel('Show excluded regions');
    assert.equal(await maskToggle.isChecked(), true);
    assert.equal(await direct.locator('#mask-layer .mask-region').count(), 4);
    assert.equal(await direct.locator('#mask-layer').isVisible(), true);
    const alignment = await direct.locator('#mask-layer').evaluate((layer) => {
      const bounds = layer.getBoundingClientRect();
      const first = layer.firstElementChild.getBoundingClientRect();
      return { x: (first.left - bounds.left) / bounds.width, y: (first.top - bounds.top) / bounds.height,
        width: first.width / bounds.width, height: first.height / bounds.height };
    });
    assert.ok(Math.abs(alignment.x - 152 / 502) < 0.002);
    assert.ok(Math.abs(alignment.y - 53 / 300) < 0.002);
    assert.ok(Math.abs(alignment.width - 143 / 502) < 0.002);
    assert.ok(Math.abs(alignment.height - 194 / 300) < 0.002);
    await maskToggle.uncheck();
    assert.equal(await direct.locator('#mask-layer').isVisible(), false);
    await maskToggle.check();
    await direct.locator('#split').fill('25');
    assert.equal(await direct.locator('#split').inputValue(), '25');
    await direct.locator('#mode').getByLabel('Heatmap').check();
    await direct.waitForFunction(() => document.querySelector('#left-label').textContent.includes('excluded regions'));
    const maskedPixel = await direct.locator('#left').evaluate((canvas) => [...canvas.getContext('2d').getImageData(160, 60, 1, 1).data]);
    assert.deepEqual(maskedPixel, [110, 110, 110, 255]);
    await direct.close();
  } finally {
    await browser.close();
  }
});
}