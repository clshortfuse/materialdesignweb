import { assert } from '@esm-bundle/chai';

import '../../../loaders/theme.js';
import '../../../components/Box.js';
import '../../../components/Label.js';
import '../../../components/List.js';
import '../../../components/ListItem.js';
import { screenshotCompare } from '../../plugins/screenshotCompare.js';
import { addRobotoFont } from '../../utils.js';

const fixtureURL = new URL(
  '../../../demo/material3/components/lists/lists-overview-img-004.html',
  import.meta.url,
);

/** @type {HTMLElement} */
let fixtureTemplate;

await addRobotoFont();

before(async () => {
  const response = await fetch(fixtureURL);
  assert.isTrue(response.ok, `Unable to load ${fixtureURL}`);

  const sourceDocument = new DOMParser().parseFromString(await response.text(), 'text/html');
  const fixtureStyle = sourceDocument.querySelector('style[data-material3-fixture-style]');
  fixtureTemplate = sourceDocument.querySelector('#fixture');
  const comparison = sourceDocument.querySelector('[data-material3-comparison]');
  const officialReference = sourceDocument.querySelector('.reference-image');

  assert.exists(fixtureStyle, 'Fixture style is missing');
  assert.exists(fixtureTemplate, 'Fixture root is missing');
  assert.exists(comparison, 'Comparison preview is missing');
  assert.include(
    officialReference?.getAttribute('src'),
    'mi8q2xsp-04.png',
    'Comparison preview must show the indexed official reference',
  );

  document.head.append(document.importNode(fixtureStyle, true));
});

beforeEach(() => document.body.replaceChildren());

describe('Material 3 Lists overview baseline media', () => {
  it('recreates standardized one-, two-, and three-line list heights', async () => {
    const fixture = /** @type {HTMLElement} */ (document.importNode(fixtureTemplate, true));
    document.body.append(fixture);
    await Promise.all([
      'mdw-box',
      'mdw-label',
      'mdw-list',
      'mdw-list-item',
    ].map((tagName) => customElements.whenDefined(tagName)));

    const fixtureRect = fixture.getBoundingClientRect();
    assert.strictEqual(fixture.localName, 'mdw-box');
    assert.closeTo(fixtureRect.width, 502, 0.5);
    assert.closeTo(fixtureRect.height, 372, 0.5);

    const list = fixture.querySelector(':scope > mdw-list');
    assert.exists(list);
    assert.strictEqual(list._ariaRole, 'list');
    assert.strictEqual(list.getAttribute('padding'), '0');
    assert.strictEqual(list.getAttribute('gap'), '24');
    const items = [...list.querySelectorAll(':scope > mdw-list-item')];
    assert.lengthOf(items, 3);
    const expectedHeights = [88, 72, 56];
    const expectedText = ['3-line item with checkbox', '2-line item with image', '1-line item'];
    for (const [index, item] of items.entries()) {
      assert.strictEqual(item._ariaRole, 'listitem');
      assert.strictEqual(item.getAttribute('color'), 'surface-container');
      assert.include(item.textContent, expectedText[index]);
      assert.closeTo(item.getBoundingClientRect().height, expectedHeights[index], 0.5);
      if (index > 0) {
        const previousRect = items[index - 1].getBoundingClientRect();
        assert.closeTo(item.getBoundingClientRect().top - previousRect.bottom, 24, 0.5);
      }
    }
    assert.strictEqual(items[0].getAttribute('checkbox'), 'trailing');
    assert.isTrue(items[0].hasAttribute('selected'));

    const allElements = [fixture, ...fixture.querySelectorAll('*')];
    for (const element of allElements) {
      assert.notInclude(
        ['absolute', 'fixed'],
        getComputedStyle(element).position,
        `${element.localName} must participate in normal layout flow`,
      );
    }

    const {
      percentage,
      referenceLocation,
      differenceLocation,
    } = await screenshotCompare(
      'material3__lists__lists-overview-img-004',
      '#fixture',
    );
    assert.isAbove(
      percentage,
      0.99,
      `Screenshot too different. Compare ${referenceLocation} with ${differenceLocation}`,
    );
  });
});
