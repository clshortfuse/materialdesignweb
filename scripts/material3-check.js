import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import english from '@tesseract.js-data/eng';
import { build } from 'esbuild';
import { chromium, firefox, webkit } from 'playwright';
import { createWorker } from 'tesseract.js';

import { generateResetCSS, generateThemeCSS, generateTypographyGlobalCSS } from '../services/theme.js';

import { scenarios } from './material3-catalog.js';
import { normalizeMasks } from './material3-masks.js';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  if (index === -1) return fallback;
  if (!args[index + 1] || args[index + 1].startsWith('--')) throw new Error(`${name} requires a value`);
  return args[index + 1];
};
const output = resolve(option('--output', '.test/material3-check/index.html'));
const referencePath = option('--reference', '');
const scenarioFilter = option('--scenario', '');
const componentFilter = option('--component', '').toLowerCase();
const selected = scenarios.filter((scenario) => (!scenarioFilter || scenario.id === scenarioFilter)
  && (!componentFilter || scenario.component.toLowerCase() === componentFilter));
if (!selected.length) throw new Error('No matching comparison scenarios');
if (referencePath && selected.length !== 1) throw new Error('--reference requires exactly one selected scenario');
const engines = option('--browsers', 'chromium,firefox,webkit').split(',');
const browsers = { chromium, firefox, webkit };
if (!engines.length || engines.some((name) => !Object.hasOwn(browsers, name))) {
  throw new Error('--browsers must contain chromium, firefox, and/or webkit');
}
try {
  await readFile(resolve(root, 'demo/theme.css'));
} catch (error) {
  throw new Error('Missing demo/theme.css; run npm run build:demo:css first.', { cause: error });
}

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png' };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const path = resolve(root, `.${pathname}`);
    if (!path.startsWith(`${root}${sep}`)) throw new Error('Invalid path');
    const data = await readFile(path);
    response.writeHead(200, { 'Content-Type': mime[extname(path)] || 'application/octet-stream' });
    response.end(data);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
});

await new Promise((accept) => server.listen(0, '127.0.0.1', accept));
const baseURL = `http://127.0.0.1:${server.address().port}`;
const comparisons = [];
let ocrWorker;
// Browser engines run sequentially to keep resource use and rendering stable.
/* eslint-disable no-await-in-loop */
try {
  ocrWorker = await createWorker('eng', 1, { langPath: english.langPath, gzip: true, cacheMethod: 'none' });
  for (const scenario of selected) {
    const masks = normalizeMasks(scenario.masks, scenario.width, scenario.height);
    const comparison = { ...scenario, masks, results: [] };
    comparisons.push(comparison);
    try {
      let reference;
      if (referencePath) {
        reference = await readFile(resolve(referencePath));
      } else {
        const response = await fetch(scenario.referenceURL);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        reference = Buffer.from(await response.arrayBuffer());
      }
      const hash = createHash('sha256').update(reference).digest('hex');
      if (hash !== scenario.referenceHash) throw new Error(`Reference SHA-256 mismatch: ${hash}`);
      comparison.reference = `data:image/png;base64,${reference.toString('base64')}`;
    } catch (error) {
      comparison.referenceError = error.message;
    }
    for (const name of engines) {
      let browser;
      try {
        browser = await browsers[name].launch({ headless: true });
        const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce' });
        const recognize = async (src) => {
          const scaled = await page.evaluate(async ({ image, width, height, exclusions }) => {
            const img = new Image();
            img.src = image;
            await img.decode();
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext('2d');
            context.drawImage(img, 0, 0, width, height);
            context.fillStyle = 'white';
            for (const rect of exclusions) {
              context.fillRect(rect.x * 2, rect.y * 2, rect.width * 2, rect.height * 2);
            }
            return canvas.toDataURL('image/png').split(',')[1];
          }, { image: src, width: scenario.referenceWidth, height: scenario.referenceHeight, exclusions: masks });
          const { data } = await ocrWorker.recognize(Buffer.from(scaled, 'base64'));
          return { text: data.text.trim(), confidence: data.confidence };
        };
        if (comparison.reference && !comparison.ocr) {
          try {
            comparison.ocr = await recognize(comparison.reference);
          } catch (error) {
            comparison.ocr = { error: error.message };
          }
        }
        // Load source modules rather than a potentially stale generated demo bundle.
        const modules = ['/loaders/theme.js', ...scenario.modules.map((item) => `/components/${item}.js`)];
        await page.route('**/demo/demo.min.js', (route) => route.fulfill({
          contentType: 'text/javascript',
          body: `Promise.all(${JSON.stringify(modules)}.map((url) => import(url)));`,
        }));
        await page.goto(`${baseURL}/demo/material3/components/${scenario.component.toLowerCase()}/${scenario.id}.html`, { waitUntil: 'load' });
        if (!comparison.fixtureHTML) {
          comparison.fixtureHTML = await page.evaluate(async () => {
            const response = await fetch(window.location.href);
            if (!response.ok) throw new Error(`Fixture source: HTTP ${response.status}`);
            const source = new DOMParser().parseFromString(await response.text(), 'text/html');
            const fixture = source.querySelector('#fixture');
            if (!fixture) throw new Error('Fixture source does not contain #fixture');
            return fixture.outerHTML;
          });
        }
        await page.addStyleTag({ url: `${baseURL}/node_modules/@fontsource/roboto/400.css` });
        const iframeCount = await page.locator('#fixture iframe').count();
        if (iframeCount > 0) {
          await page.waitForFunction(() => [...document.querySelectorAll('#fixture iframe')].every((frame) => (
            frame.contentDocument?.readyState === 'complete'
            && frame.contentWindow?.location?.href !== 'about:blank'
          )), { timeout: 15_000 });
          for (const frame of page.frames()) {
            if (frame === page.mainFrame()) continue;
            await frame.addStyleTag({ url: `${baseURL}/node_modules/@fontsource/roboto/400.css` });
            await frame.waitForFunction(
              (tags) => tags.every((tag) => customElements.get(tag)),
              scenario.tags,
              { timeout: 15_000 },
            );
            await frame.evaluate(async () => {
              await document.fonts.ready;
            });
          }
        } else {
          const tagsReady = (tags) => tags.every((tag) => customElements.get(tag));
          await page.waitForFunction(tagsReady, scenario.tags, { timeout: 15_000 });
        }
        await page.evaluate(async () => {
          document.querySelector('[data-material3-comparison]')?.removeAttribute('data-preview-scale');
          document.querySelector('.reference-panel')?.remove();
          await document.fonts.ready;
        });
        const measurements = await page.locator('#fixture').evaluate((element, definitions) => {
          const rect = element.getBoundingClientRect();
          return {
            width: rect.width,
            height: rect.height,
            values: definitions.map((definition) => {
              const rootNode = definition.frame
                ? element.querySelector(definition.frame)?.contentDocument
                : element;
              if (!rootNode) return [];
              const view = rootNode.defaultView || rootNode.ownerDocument?.defaultView || window;
              return [...rootNode.querySelectorAll(definition.selector)].map((node) => {
                if (definition.property) {
                  return Number.parseFloat(view.getComputedStyle(node)[definition.property]);
                }
                const box = node.getBoundingClientRect();
                return definition.dimension === 'width' ? box.width : box.height;
              });
            }),
          };
        }, scenario.checks);
        const checks = [
          { name: 'Fixture width', expected: scenario.width, values: [measurements.width], count: 1 },
          { name: 'Fixture height', expected: scenario.height, values: [measurements.height], count: 1 },
          ...scenario.checks.map((check, index) => ({ ...check, values: measurements.values[index] })),
        ].map((check) => ({
          ...check,
          tolerance: 0.5,
          pass: check.values.length === check.count
            && check.values.every((value) => Math.abs(value - check.expected) <= 0.5),
        }));
        const fixture = page.locator('#fixture');
        await fixture.scrollIntoViewIfNeeded();
        // Fractional element origins can expand Playwright's screenshot by a pixel.
        await fixture.evaluate((element) => {
          const rect = element.getBoundingClientRect();
          element.style.translate = `${Math.round(rect.left) - rect.left}px ${Math.round(rect.top) - rect.top}px`;
        });
        const screenshot = await fixture.screenshot({ animations: 'disabled', scale: 'css' });
        const imageWidth = screenshot.readUInt32BE(16);
        const imageHeight = screenshot.readUInt32BE(20);
        if (imageWidth !== scenario.width || imageHeight !== scenario.height) {
          throw new Error(`Capture dimensions ${imageWidth}×${imageHeight} do not match ${scenario.width}×${scenario.height}`);
        }
        const image = `data:image/png;base64,${screenshot.toString('base64')}`;
        let ocr;
        try {
          ocr = await recognize(image);
        } catch (error) {
          ocr = { error: error.message };
        }
        comparison.results.push({ name, version: browser.version(), checks, image, ocr });
      } catch (error) {
        comparison.results.push({ name, error: error.message });
      } finally {
        if (browser) {
          await browser.close();
        }
      }
    }
  }
} finally {
  if (ocrWorker) {
    await ocrWorker.terminate();
  }
  await new Promise((accept) => server.close(accept));
}
/* eslint-enable no-await-in-loop */
const themeCSS = `${generateThemeCSS({ lightness: 'light' })}\n${generateTypographyGlobalCSS()}`;
const data = { generated: new Date().toISOString(), comparisons, themeCSS, resetCSS: generateResetCSS() };
const template = await readFile(new URL('material3-report.html', import.meta.url), 'utf8');
const boxBundle = await build({
  absWorkingDir: root,
  stdin: {
    contents: "import './components/Box.js'; import './components/TopAppBar.js'; "
      + "import { pixelmatch } from './utils/pixelmatch.js'; window.mdwPixelmatch = pixelmatch; "
      + "import { maskPixels } from './scripts/material3-masks.js'; window.mdwMaskPixels = maskPixels;",
    resolveDir: root,
    loader: 'js',
  },
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
});
const html = template
  .replace('/* REPORT_THEME */', themeCSS)
  .replace('/* REPORT_BOX */', () => boxBundle.outputFiles[0].text.replaceAll('</script', '<\\/script'))
  .replace('/* REPORT_DATA */', `const report = ${JSON.stringify(data).replaceAll('<', '\\u003c')};`);
await mkdir(resolve(output, '..'), { recursive: true });
await writeFile(output, html);
console.log(`Report: ${output}`);
for (const comparison of comparisons) {
  console.log(`${comparison.id}: ${comparison.referenceError || 'reference verified'}`);
  for (const result of comparison.results) {
    console.log(`  ${result.name}: ${result.error || (result.checks.every((check) => check.pass) ? 'geometry passed' : 'geometry failed')}`);
  }
}
if (comparisons.some((comparison) => comparison.referenceError
  || comparison.ocr?.error
  || comparison.results.some((result) => result.error || result.ocr?.error
    || result.checks.some((check) => !check.pass)))) {
  process.exitCode = 1;
}
