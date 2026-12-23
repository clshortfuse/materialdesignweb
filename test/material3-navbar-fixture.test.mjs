import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium, firefox, webkit } from 'playwright';

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  test(`${name} navigation bar fixture has two stacked configurations`, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
      await page.route('http://fixture.test/**', async (route) => {
        const pathname = new URL(route.request().url()).pathname;
        if (pathname === '/demo/demo.min.js') {
          await route.fulfill({ contentType: 'text/javascript', body: "import('/loaders/theme.js'); import('/components/NavBar.js'); import('/components/NavBarItem.js');" });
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
      await page.goto('http://fixture.test/demo/material3/components/navbar/navbar-overview-img-001.html');
      await page.waitForFunction(() => customElements.get('mdw-nav-bar') && customElements.get('mdw-nav-bar-item'));
      const bars = page.locator('#fixture > mdw-nav-bar');
      assert.equal(await bars.count(), 2);
      const result = await bars.evaluateAll((nodes) => nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return { x: rect.x, y: rect.y, width: rect.width, bottom: rect.bottom,
          labels: Array.from(node.children, (item) => item.textContent.trim()),
          active: Array.from(node.children, (item) => item.hasAttribute('active')) };
      }));
      assert.deepEqual(result.map((bar) => bar.width), [414, 742]);
      assert.ok(result[0].bottom < result[1].y);
      assert.equal(result[0].x + result[0].width / 2, result[1].x + result[1].width / 2);
      for (const bar of result) {
        assert.deepEqual(bar.labels, ['Home', 'Browse', 'Radio', 'Library']);
        assert.deepEqual(bar.active, [true, false, false, false]);
      }
    } finally {
      await browser.close();
    }
  });
}