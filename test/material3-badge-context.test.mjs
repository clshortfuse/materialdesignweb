import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { chromium, firefox, webkit } from 'playwright';

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  test(`${name} badge navigation comparisons render their public components`, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, reducedMotion: 'reduce' });
      await page.route('http://fixture.test/**', async (route) => {
        const pathname = new URL(route.request().url()).pathname;
        if (pathname === '/demo/demo.min.js') {
          await route.fulfill({ contentType: 'text/javascript', body: "import('/loaders/theme.js'); import('/components/NavBarItem.js'); import('/components/NavRailItem.js'); import('/components/NavDrawer.js'); import('/components/NavDrawerItem.js');" });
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
      await page.goto('http://fixture.test/demo/material3/components/badges/badges-specs-img-001.html');
      await page.waitForFunction(() => customElements.get('mdw-nav-bar-item') && customElements.get('mdw-nav-rail-item'));
      const items = page.locator('#fixture mdw-nav-bar-item, #fixture mdw-nav-rail-item');
      assert.equal(await items.count(), 15);
      assert.deepEqual(await items.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('badge'))),
        ['', '1', '999+', '', '1', '999+', '', '1', '999+', '', '1', '999+', '', '3', '999+']);
      assert.equal(await items.evaluateAll((nodes) => nodes.filter((node) => node.hasAttribute('active')).length), 9);
      assert.equal(await items.evaluateAll((nodes) => nodes.filter((node) => node.getAttribute('src')?.startsWith('data:image/svg+xml,')).length), 15);
      assert.equal(await items.first().isVisible(), true);
      await items.evaluateAll((nodes) => nodes.forEach((node) => {
        node.shadowRoot.querySelector('#badge').style.transition = 'none';
      }));
      for (const direction of ['ltr', 'rtl']) {
        await page.locator('#fixture').evaluate((fixture, dir) => { fixture.style.direction = dir; }, direction);
        const dots = await items.evaluateAll((nodes) => nodes.filter((node) => node.getAttribute('badge') === '').map((node) => {
          const badge = node.shadowRoot.querySelector('#badge');
          const icon = node.shadowRoot.querySelector('#icon').getBoundingClientRect();
          const rect = badge.getBoundingClientRect();
          const direction = getComputedStyle(node).direction;
          return { width: rect.width, height: rect.height,
            horizontal: direction === 'rtl' ? rect.right - icon.left : icon.right - rect.left,
            vertical: rect.bottom - icon.top };
        }));
        assert.equal(dots.length, 5);
        for (const dot of dots) {
          assert.deepEqual(dot, { width: 6, height: 6, horizontal: 6, vertical: 6 }, `${direction} dot geometry`);
        }
      }
      await items.first().evaluate(async (node) => {
        const badge = node.shadowRoot.querySelector('#badge');
        badge.style.transition = 'none';
        node.setAttribute('badge', '1');
        await new Promise(requestAnimationFrame);
      });
      assert.equal(await items.first().evaluate((node) => node.shadowRoot.querySelector('#badge').textContent), '1');
      assert.equal(await items.first().evaluate((node) => node.shadowRoot.querySelector('#badge').getBoundingClientRect().width), 16);
      await items.first().evaluate(async (node) => {
        node.setAttribute('badge', '');
        await new Promise(requestAnimationFrame);
      });
      assert.equal(await items.first().evaluate((node) => node.shadowRoot.querySelector('#badge').getBoundingClientRect().width), 6);
      await items.first().evaluate(async (node) => {
        node.removeAttribute('badge');
        await new Promise(requestAnimationFrame);
      });
      assert.equal(await items.first().evaluate((node) => node.shadowRoot.querySelector('#badge').getBoundingClientRect().width), 0);
      await page.goto('http://fixture.test/demo/material3/components/badges/badges-specs-img-002.html');
      await page.waitForFunction(() => customElements.get('mdw-nav-drawer-item'));
      const inbox = page.locator('mdw-nav-drawer-item[badge="24"]');
      assert.equal(await inbox.count(), 1);
      assert.equal(await inbox.isVisible(), true);
      assert.equal(await inbox.textContent(), 'Inbox');
      assert.equal(await inbox.evaluate((node) => node.shadowRoot.querySelector('#badge-text').textContent), '24');
    } finally {
      await browser.close();
    }
  });
}