import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { chromium, firefox, webkit } from 'playwright';

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  test(`${name} icon button fixture uses aligned public variants`, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, reducedMotion: 'reduce' });
      await page.route('http://fixture.test/**', async (route) => {
        const pathname = new URL(route.request().url()).pathname;
        if (pathname === '/demo/demo.min.js') {
          await route.fulfill({ contentType: 'text/javascript', body: "import('/loaders/theme.js'); import('/components/Box.js'); import('/components/IconButton.js');" });
          return;
        }
        try {
          const contentType = pathname.endsWith('.js') ? 'text/javascript' : pathname.endsWith('.css') ? 'text/css' : 'text/html';
          await route.fulfill({ contentType, body: await readFile(new URL(`..${pathname}`, import.meta.url)) });
        } catch {
          await route.fulfill({ status: 404 });
        }
      });
      await page.route('https://**', (route) => route.abort());
      await page.goto('http://fixture.test/demo/material3/components/iconbutton/iconbutton-overview-img-001.html');
      await page.waitForFunction(() => customElements.get('mdw-box') && customElements.get('mdw-icon-button'));
      await page.evaluate(() => document.querySelector('[data-material3-comparison]').removeAttribute('data-preview-scale'));
      const buttons = await page.locator('#fixture').evaluate((fixture) => {
        const origin = fixture.getBoundingClientRect();
        return [...fixture.querySelectorAll('mdw-icon-button')].map((button) => {
          const rect = button.getBoundingClientRect();
          return { type: button.type, checked: button.checked, filled: button.getAttribute('filled'),
            outlined: button.hasAttribute('outlined'), left: rect.left - origin.left, top: rect.top - origin.top,
            width: rect.width, height: rect.height, radius: getComputedStyle(button).borderTopLeftRadius, fontSize: getComputedStyle(button).fontSize,
            padding: getComputedStyle(button).padding };
        });
      });
      assert.deepEqual(buttons.map((button) => button.type), ['button', 'checkbox', 'checkbox', 'button', 'button']);
      assert.deepEqual(buttons.map((button) => button.checked), [false, false, true, false, false]);
      assert.deepEqual(buttons.map((button) => button.filled), [null, '', '', 'tonal', null]);
      assert.equal(buttons[4].outlined, true);
      assert.deepEqual(buttons.map((button) => [button.width, button.height]), [[56, 56], [96, 96], [96, 96], [72, 56], [48, 56]]);
      assert.deepEqual(buttons.slice(1).map((button, index) => button.left - buttons[index].left - buttons[index].width), [24, 24, 24, 24]);
      assert.ok(buttons.every((button) => button.top + button.height / 2 === 200));
      assert.deepEqual(buttons.map((button) => button.fontSize), ['24px', '32px', '32px', '24px', '24px']);
      assert.deepEqual(buttons.map((button) => button.padding), ['16px', '32px', '32px', '16px 24px', '16px 12px']);
      assert.equal(buttons[1].radius, '50%');
      assert.equal(buttons[2].radius, '28px');
    } finally {
      await browser.close();
    }
  });
}