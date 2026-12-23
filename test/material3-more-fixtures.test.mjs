import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { chromium, firefox, webkit } from 'playwright';

const fixtures = [
  { folder: 'badges', tag: 'mdw-badge', module: 'Badge', extraModules: ['Icon'], count: 3, content: ['', '1', '999+'] },
  { folder: 'divider', tag: 'mdw-divider', module: 'Divider', count: 4 },
  { folder: 'iconbutton', tag: 'mdw-icon-button', module: 'IconButton', count: 5 },
  { folder: 'slider', tag: 'mdw-slider', module: 'Slider', count: 1, values: ['50'] },
  { folder: 'progress', tag: 'mdw-progress', module: 'Progress', count: 2, values: ['25', '75'] },
  { folder: 'fab', tag: 'mdw-fab', module: 'Fab', count: 3 },
  { folder: 'extendedfab', tag: 'mdw-fab', module: 'Fab', count: 3, content: ['Compose', 'Compose', 'Compose'] },
  { folder: 'chips', tag: 'mdw-chip', module: 'Chip', extraModules: ['FilterChip', 'InputChip'], count: 2, content: ['Assist', 'Suggestion'] },
  { folder: 'textfield', tag: 'mdw-input', module: 'Input', count: 2, values: ['Filled', 'Outlined'] },
  { folder: 'navbar', tag: 'mdw-nav-bar', module: 'NavBar', extraModules: ['NavBarItem'], count: 2 },
  { folder: 'navrail', tag: 'mdw-nav-rail', module: 'NavRail', extraModules: ['NavRailItem'], count: 1, content: ['All FilesRecentImagesLibrary'] },
  { folder: 'snackbar', tag: 'mdw-snackbar', module: 'Snackbar', count: 1, content: ['Single-line snackbar with action'] },
  { folder: 'tooltip', tag: 'mdw-tooltip', module: 'Tooltip', count: 1, content: ['Tooltip'] },
];

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  test(`${name} overview fixtures upgrade and expose their intended composition`, async () => {
    const browser = await engine.launch();
    try {
      for (const fixture of fixtures) {
        const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
        try {
          await page.route('http://fixture.test/**', async (route) => {
            const pathname = new URL(route.request().url()).pathname;
            if (pathname === '/demo/demo.min.js') {
              const modules = [fixture.module, ...(fixture.extraModules ?? [])];
              await route.fulfill({ contentType: 'text/javascript', body: modules.map((module) => `import('/components/${module}.js');`).join('\n') });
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
          await page.goto(`http://fixture.test/demo/material3/components/${fixture.folder}/${fixture.folder}-overview-img-001.html`);
          await page.waitForFunction((tag) => customElements.get(tag), fixture.tag);
          const elements = await page.locator(`#fixture ${fixture.tag}`).evaluateAll((nodes) => nodes.map((node) => ({
            text: node.textContent.trim(),
            value: node.getAttribute('value'),
            upgraded: node.constructor !== HTMLElement,
          })));
          assert.equal(elements.length, fixture.count, fixture.folder);
          assert.ok(elements.every((element) => element.upgraded), fixture.folder);
          if (fixture.content) assert.deepEqual(elements.map((element) => element.text), fixture.content);
          if (fixture.values) assert.deepEqual(elements.map((element) => element.value), fixture.values);
          if (fixture.folder === 'fab' || fixture.folder === 'extendedfab') {
            for (const control of await page.locator('#fixture mdw-fab').all()) {
              assert.equal(await control.isVisible(), true, fixture.folder);
            }
          }
          if (fixture.folder === 'extendedfab') {
            const heights = await page.locator('#fixture mdw-fab').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
            assert.deepEqual(heights, [56, 80, 96]);
            const medium = page.locator('#fixture mdw-fab[fab-size="medium"]');
            assert.equal(await medium.count(), 1);
            const geometry = await medium.evaluate((element) => ({
              height: element.getBoundingClientRect().height,
              gap: getComputedStyle(element).gap,
              radius: getComputedStyle(element).borderRadius,
              iconSize: getComputedStyle(element.shadowRoot.querySelector('#icon')).fontSize,
              padding: getComputedStyle(element).paddingInlineStart,
              size: element.fabSize,
            }));
            assert.equal(geometry.height, 80);
            assert.equal(geometry.gap, '12px');
            assert.equal(geometry.iconSize, '28px');
            assert.equal(geometry.padding, '26px');
            assert.equal(geometry.size, 'medium');
            assert.equal(geometry.radius, '20px');
            const centers = await page.locator('#fixture .reference-example').evaluateAll((nodes) => nodes.map((node) => {
              const control = node.querySelector('mdw-fab').getBoundingClientRect();
              const callout = node.querySelector('.badge-callout').getBoundingClientRect();
              return { control: control.top + control.height / 2, callout: callout.top + callout.height / 2 };
            }));
            assert.ok(centers.every((item) => Math.abs(item.control - centers[0].control) < 1));
            assert.ok(centers.every((item) => Math.abs(item.callout - centers[0].callout) < 1));
            const changed = await medium.evaluate(async (element) => {
              element.fabSize = 'large';
              await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
              return { attr: element.getAttribute('fab-size'), height: element.getBoundingClientRect().height };
            });
            assert.deepEqual(changed, { attr: 'large', height: 96 });
            const variants = await page.evaluate(async () => {
              const iconOnly = document.createElement('mdw-fab');
              iconOnly.setAttribute('fab-size', 'medium');
              iconOnly.setAttribute('icon', 'edit');
              const disabled = document.createElement('mdw-fab');
              disabled.setAttribute('fab-size', 'medium');
              disabled.setAttribute('extended', '');
              disabled.setAttribute('disabled', '');
              disabled.textContent = 'Compose';
              const override = document.createElement('mdw-fab');
              override.setAttribute('fab-size', 'medium');
              override.setAttribute('extended', '');
              override.setAttribute('type-style', 'body-small');
              override.textContent = 'Compose';
              document.body.append(iconOnly, disabled, override);
              await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
              const result = {
                iconOnly: iconOnly.getBoundingClientRect().height,
                disabled: disabled.getBoundingClientRect().height,
                controlDisabled: disabled.shadowRoot.querySelector('#control').disabled,
                fontSize: getComputedStyle(override).fontSize,
              };
              iconOnly.remove();
              disabled.remove();
              override.remove();
              return result;
            });
            assert.deepEqual(variants, { iconOnly: 80, disabled: 80, controlDisabled: true, fontSize: '12px' });
          }
          if (fixture.folder === 'badges') {
            const icons = page.locator('#fixture mdw-icon[icon="change_history"][svg-path]');
            assert.equal(await icons.count(), 3);
            await page.waitForFunction(() => customElements.get('mdw-icon'));
            assert.ok(await icons.evaluateAll((nodes) => nodes.every((node) => node.constructor !== HTMLElement)));
          }
          if (fixture.folder === 'divider') {
            await page.locator('[data-material3-comparison]').evaluate((element) => element.removeAttribute('data-preview-scale'));
            const rows = page.locator('#fixture .divider-row');
            assert.equal(await rows.count(), 5);
            assert.deepEqual(await rows.allTextContents(), [
              'A Year in EcuadorPodcast68 min', 'Wizards & WinonaPodcast109 min',
              'Gamer CoursePodcast57 min', 'Song HistoriesPodcast46 min', 'The BreakdownPodcast73 min',
            ]);
            for (const row of await rows.all()) {
              assert.equal(await row.evaluate((element) => element.getBoundingClientRect().height), 67);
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