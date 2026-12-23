import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { chromium } from 'playwright';

test('Card overview fixture renders the three public variants', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
    await page.route('http://fixture.test/**', async (route) => {
      const pathname = new URL(route.request().url()).pathname;
      if (pathname === '/demo/demo.min.js') {
        await route.fulfill({ contentType: 'text/javascript', body: "import('/components/Box.js'); import('/components/Card.js'); import('/components/Icon.js');" });
        return;
      }
      try {
        const file = new URL(`..${pathname}`, import.meta.url);
        const contentType = pathname.endsWith('.js') ? 'text/javascript' : pathname.endsWith('.css') ? 'text/css' : 'text/html';
        await route.fulfill({ contentType, body: await readFile(file) });
      } catch {
        await route.fulfill({ status: 404 });
      }
    });
    await page.route('https://**', (route) => route.abort());
    await page.goto('http://fixture.test/demo/material3/components/cards/cards-overview-img-001.html');
    await page.waitForFunction(() => customElements.get('mdw-card') && customElements.get('mdw-box') && customElements.get('mdw-icon'));
    await page.evaluate(() => document.querySelector('[data-material3-comparison]').removeAttribute('data-preview-scale'));
    const result = await page.locator('#fixture').evaluate((fixture) => ({
      width: fixture.getBoundingClientRect().width,
      height: fixture.getBoundingClientRect().height,
      cards: [...fixture.querySelectorAll('mdw-card')].map((card) => ({
        height: card.getBoundingClientRect().height,
        variants: ['elevated', 'filled', 'outlined'].filter((attribute) => card.hasAttribute(attribute)),
        icon: card.querySelector('mdw-icon')?.getAttribute('icon'),
        path: card.querySelector('mdw-icon')?.getAttribute('svg-path'),
        viewBox: card.querySelector('mdw-icon')?.getAttribute('view-box'),
        hidden: card.querySelector('mdw-icon')?.getAttribute('aria-hidden'),
      })),
    }));
    assert.equal(result.width, 1024);
    assert.equal(result.height, 300);
    assert.deepEqual(result.cards.map((card) => card.variants), [['elevated'], ['filled'], ['outlined']]);
    assert.deepEqual(result.cards.map((card) => card.height), [124, 124, 124]);
    const path = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
    for (const card of result.cards) {
      assert.equal(card.icon, 'more_vert');
      assert.equal(card.path, path);
      assert.equal(card.viewBox, '0 -960 960 960');
      assert.equal(card.hidden, 'true');
    }
  } finally {
    await browser.close();
  }
});