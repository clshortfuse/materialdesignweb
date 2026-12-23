import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import { chromium } from 'playwright';

import { generateResetCSS, generateThemeCSS, generateTypographyGlobalCSS, themeOptionsFromSearchParams } from '../services/theme.js';

let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { if (browser) await browser.close(); });

test('native reset provides scalable heading and paragraph typography', async () => {
  const page = await browser.newPage();
  try {
    const css = [generateThemeCSS({ lightness: 'light' }), generateTypographyGlobalCSS(), generateResetCSS()].join('\n');
    await page.setContent(`<style>${css}</style><h1>One</h1><h2>Two</h2><h3>Three</h3><h4>Four</h4><h5>Five</h5><h6>Six</h6><p>First</p><p>Second</p>`);
    const measurements = await page.evaluate(() => {
      const styles = [...document.body.children].map((element) => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return { size: style.fontSize, lineHeight: style.lineHeight, margin: style.marginBlockStart, top: rect.top, bottom: rect.bottom };
      });
      return { styles, bodyMargin: getComputedStyle(document.body).marginTop };
    });
    assert.equal(measurements.bodyMargin, '0px');
    assert.deepEqual(measurements.styles.map(({ size }) => size), ['32px', '24px', '22px', '16px', '14px', '11px', '16px', '16px']);
    assert.deepEqual(measurements.styles.map(({ lineHeight }) => lineHeight), ['40px', '32px', '28px', '24px', '20px', '16px', '24px', '24px']);
    assert.ok(measurements.styles.every(({ margin }) => Number.parseFloat(margin) > 0));
    assert.equal(measurements.styles[0].margin, '21.44px');
    assert.equal(measurements.styles[6].margin, '16px');
    assert.equal(measurements.styles[7].top - measurements.styles[6].bottom, 16);
    await page.addStyleTag({ content: 'h1 { font-size: 20px; margin-block: 3px; }' });
    const override = await page.locator('h1').evaluate((element) => [getComputedStyle(element).fontSize, getComputedStyle(element).marginTop]);
    assert.deepEqual(override, ['20px', '3px']);
  } finally {
    await page.close();
  }
});

test('theme loader reset remains optional', () => {
  assert.equal(themeOptionsFromSearchParams(new URLSearchParams()).resetCSS, true);
  assert.equal(themeOptionsFromSearchParams(new URLSearchParams('resetCSS=false')).resetCSS, false);
  assert.equal(themeOptionsFromSearchParams(new URLSearchParams('resetCss=false')).resetCSS, false);
});