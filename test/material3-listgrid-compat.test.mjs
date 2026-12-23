import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium, firefox, webkit } from 'playwright';

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  test(`${name} released list grid exposes separate actions`, { timeout: 30000 }, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage();
      page.setDefaultTimeout(10000);
      await page.route('http://fixture.test/**', async (route) => {
        const pathname = new URL(route.request().url()).pathname;
        if (pathname === '/') {
          await route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body></body></html>' });
          return;
        }
        try {
          await route.fulfill({ contentType: 'text/javascript', body: await readFile(new URL(`..${pathname}`, import.meta.url)) });
        } catch {
          await route.fulfill({ status: 404 });
        }
      });
      await page.goto('http://fixture.test/');
      await page.evaluate(() => import('/components/ListGrid.js'));
      await page.setContent('<mdw-list-grid aria-label="Songs"><mdw-list-row actionable>Song<mdw-list-cell slot="trailing-action"><button aria-label="Bookmark">Bookmark</button></mdw-list-cell></mdw-list-row></mdw-list-grid>');
      const result = await page.locator('mdw-list-grid').evaluate((grid) => {
        const row = grid.querySelector('mdw-list-row');
        const cell = row.querySelector('mdw-list-cell');
        return { role: grid.getAttribute('role'), rowRole: row.readAriaProperty('role'),
          cellRole: cell.getAttribute('role'), targets: [...grid.getKbdNavChildren()].length };
      });
      assert.deepEqual(result, { role: 'grid', rowRole: 'row', cellRole: 'gridcell', targets: 2 });
      await page.locator('mdw-list-row').evaluate((row) => {
        row.actionCount = 0;
        row.buttonCount = 0;
        row.addEventListener('action', () => { row.actionCount += 1; });
        row.querySelector('button').addEventListener('click', () => { row.buttonCount += 1; });
      });
      await page.locator('mdw-list-row').evaluate((row) => row.refs.primaryAction.click());
      await page.getByRole('button', { name: 'Bookmark' }).click();
      assert.deepEqual(await page.locator('mdw-list-row').evaluate((row) => ({
        primary: row.actionCount, secondary: row.buttonCount,
      })), { primary: 1, secondary: 1 });
      await page.locator('mdw-list-row').evaluate((row) => row.refs.primaryAction.focus());
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.getByRole('button', { name: 'Bookmark' }).evaluate((button) => button.matches(':focus')), true);
      const cell = await page.locator('mdw-list-cell').boundingBox();
      assert.ok(cell.width >= 48 && cell.height >= 48);
    } finally {
      await browser.close();
    }
  });
}