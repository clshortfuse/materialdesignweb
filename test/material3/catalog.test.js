import { assert } from '@esm-bundle/chai';

const catalogURL = new URL('../../demo/material3/index.html', import.meta.url);

describe('Material 3 comparison catalog', () => {
  it('lists unique, loadable comparison fixtures', async () => {
    const response = await fetch(catalogURL);
    assert.isTrue(response.ok, `Unable to load ${catalogURL}`);

    const catalog = new DOMParser().parseFromString(await response.text(), 'text/html');
    const entries = [...catalog.querySelectorAll('[data-material3-comparison-link]')];
    assert.isNotEmpty(entries, 'Comparison catalog is empty');

    const mediaIDs = entries.map((entry) => entry.dataset.material3ComparisonLink);
    assert.strictEqual(new Set(mediaIDs).size, mediaIDs.length, 'Comparison media IDs must be unique');

    for (const entry of entries) {
      const mediaID = entry.dataset.material3ComparisonLink;
      const fixtureURL = new URL(entry.getAttribute('href'), catalogURL);
      // Catalog integrity is more important than parallelism for actionable errors.
      // eslint-disable-next-line no-await-in-loop
      const fixtureResponse = await fetch(fixtureURL);
      assert.isTrue(fixtureResponse.ok, `Unable to load ${fixtureURL}`);

      // eslint-disable-next-line no-await-in-loop
      const fixture = new DOMParser().parseFromString(await fixtureResponse.text(), 'text/html');
      assert.exists(
        fixture.querySelector(`#fixture[data-material3-media-id="${mediaID}"]`),
        `${fixtureURL} does not contain fixture ${mediaID}`,
      );
      assert.exists(
        fixture.querySelector('[data-material3-comparison]'),
        `${fixtureURL} does not contain comparison controls`,
      );
    }
  });

  it('loads each fixture through its standalone public page', async function testStandalonePages() {
    this.timeout(30_000);
    const response = await fetch(catalogURL);
    assert.isTrue(response.ok, `Unable to load ${catalogURL}`);
    const catalog = new DOMParser().parseFromString(await response.text(), 'text/html');
    const entries = [...catalog.querySelectorAll('[data-material3-comparison-link]')];
    const frame = document.createElement('iframe');
    document.body.append(frame);

    try {
      for (const entry of entries) {
        const mediaID = entry.dataset.material3ComparisonLink;
        const fixtureURL = new URL(entry.getAttribute('href'), catalogURL);
        // eslint-disable-next-line no-await-in-loop
        const fixtureResponse = await fetch(fixtureURL);
        assert.isTrue(fixtureResponse.ok, `Unable to load ${fixtureURL}`);
        // eslint-disable-next-line no-await-in-loop
        let fixtureSource = await fixtureResponse.text();
        fixtureSource = fixtureSource.replace('<head>', `<head><base href="${fixtureURL.href}">`);
        // Remote official images remain manually reviewed evidence and must not
        // make normal test runs network-dependent.
        const sourceDocument = new DOMParser().parseFromString(fixtureSource, 'text/html');
        for (const resource of sourceDocument.querySelectorAll('link[href], script[src]')) {
          const attribute = resource.localName === 'link' ? 'href' : 'src';
          resource.setAttribute(
            attribute,
            new URL(resource.getAttribute(attribute), fixtureURL).href,
          );
        }
        for (const image of sourceDocument.querySelectorAll('img[src^="http"]')) {
          image.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
        }
        // Catalog fixtures are intentionally checked serially for actionable failures.
        // eslint-disable-next-line no-await-in-loop
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error(`Timed out loading ${fixtureURL}`)), 10_000);
          frame.addEventListener('load', () => {
            clearTimeout(timeout);
            resolve();
          }, { once: true });
          frame.srcdoc = sourceDocument.documentElement.outerHTML;
        });

        const fixtureDocument = frame.contentDocument;
        const fixture = fixtureDocument.querySelector(
          `#fixture[data-material3-media-id="${mediaID}"]`,
        );
        for (const stylesheet of fixtureDocument.querySelectorAll('link[rel="stylesheet"]')) {
          assert.exists(stylesheet.sheet, `${fixtureURL} failed to load ${stylesheet.href}`);
        }
        assert.exists(fixture, `${fixtureURL} did not render fixture ${mediaID}`);
        const publicComponents = [fixture, ...fixture.querySelectorAll('*')]
          .filter((element) => element.localName.startsWith('mdw-'));
        assert.isNotEmpty(publicComponents, `${fixtureURL} does not exercise public components`);
        assert.isTrue(
          publicComponents.every(
            (component) => component.constructor !== fixtureDocument.defaultView.HTMLElement,
          ),
          `${fixtureURL} did not upgrade its public components`,
        );
        assert.isAbove(fixture.getBoundingClientRect().width, 0, `${fixtureURL} has zero-width content`);
        assert.isAbove(fixture.getBoundingClientRect().height, 0, `${fixtureURL} has zero-height content`);

        const comparison = fixtureDocument.querySelector('[data-material3-comparison]');
        const overlayButton = fixtureDocument.querySelector('button[data-mode="overlay"]');
        overlayButton.click();
        assert.equal(comparison.dataset.mode, 'overlay', `${fixtureURL} controls are not initialized`);
      }
    } finally {
      frame.remove();
    }
  });
});
