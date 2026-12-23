import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { chromium, firefox, webkit } from 'playwright';

const fixtures = [
  { folder: 'switch', tag: 'mdw-switch', module: 'Switch', checked: [false, true] },
  { folder: 'checkbox', tag: 'mdw-checkbox', module: 'Checkbox', checked: [false, true, false], indeterminate: [false, false, true] },
  { folder: 'radio', tag: 'mdw-radio', module: 'Radio', checked: [true, false] },
];

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  test(`${name} selection fixtures expose the intended states`, async () => {
    const browser = await engine.launch();
    try {
      for (const fixture of fixtures) {
        const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
        try {
          await page.route('http://fixture.test/**', async (route) => {
            const pathname = new URL(route.request().url()).pathname;
            if (pathname === '/demo/demo.min.js') {
              await route.fulfill({ contentType: 'text/javascript', body: `import('/components/${fixture.module}.js');` });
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
          await page.goto(`http://fixture.test/demo/material3/components/${fixture.folder}/${fixture.folder}-overview-img-001.html`);
          await page.waitForFunction((tag) => customElements.get(tag), fixture.tag);
          const result = await page.locator(fixture.tag).evaluateAll((elements) => elements.map((element) => ({
            checked: element.checked,
            indeterminate: element.indeterminate,
            label: element.getAttribute('aria-label'),
          })));
          assert.deepEqual(result.map((item) => item.checked), fixture.checked, fixture.folder);
          if (fixture.indeterminate) {
            assert.deepEqual(result.map((item) => item.indeterminate), fixture.indeterminate, fixture.folder);
          }
          assert.ok(result.every((item) => item.label), `${fixture.folder} controls must be labelled`);
          if (fixture.folder === 'switch') {
            const thumbs = await page.locator(fixture.tag).evaluateAll((elements) => elements.map((element) => {
              const icon = element.shadowRoot.querySelector('#switch');
              const thumb = icon.shadowRoot.querySelector('#thumb-shape');
              const track = icon.shadowRoot.querySelector('#track');
              return {
                registered: Boolean(customElements.get('mdw-box')),
                upgraded: thumb instanceof customElements.get('mdw-box'),
                background: getComputedStyle(thumb).backgroundColor,
                track: getComputedStyle(track).backgroundColor,
              };
            }));
            for (const thumb of thumbs) {
              assert.ok(thumb.registered && thumb.upgraded, 'switch thumb dependency must be registered');
              assert.notEqual(thumb.background, 'rgba(0, 0, 0, 0)', 'switch thumb must be visible');
              assert.notEqual(thumb.background, thumb.track, 'switch thumb must contrast with its track');
            }
          }
        } finally {
          await page.close();
        }
      }
    } finally {
      await browser.close();
    }
  });
}