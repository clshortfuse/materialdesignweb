import { assert } from '@esm-bundle/chai';

import '../../../loaders/theme.js';
import '../../../components/Body.js';
import '../../../components/Box.js';
import '../../../components/List.js';
import '../../../components/ListItem.js';
import Button from '../../../components/Button.js';
import Ripple from '../../../components/Ripple.js';
import { screenshotCompare } from '../../plugins/screenshotCompare.js';
import { addRobotoFont, disableAnimations } from '../../utils.js';

const examples = [
  {
    mediaID: 'buttons-guidelines-img-002',
    assetName: 'mmlqpj6e-03-do.png',
    labels: ['Place order'],
    expectedRects: [[385, 342, 133, 52]],
  },
  {
    mediaID: 'buttons-guidelines-img-003',
    assetName: "mmlqpykn-04-don't.png",
    labels: ['Edit order', 'Save', 'Place order'],
    expectedRects: [
      [157, 339, 121, 52],
      [289, 339, 87, 52],
      [387, 339, 133, 52],
    ],
  },
];
let fixtureStyleText;
let fixtureStyleURL;

disableAnimations(Button, Ripple);
await addRobotoFont();

before(async () => {
  await Promise.all(examples.map(async (example, index) => {
    const fixtureURL = new URL(
      `../../../demo/material3/components/buttons/${example.mediaID}.html`,
      import.meta.url,
    );
    const response = await fetch(fixtureURL);
    assert.isTrue(response.ok, `Unable to load ${fixtureURL}`);

    const sourceDocument = new DOMParser().parseFromString(await response.text(), 'text/html');
    const comparisonStyleLink = sourceDocument.querySelector('link[href$="comparison.css"]');
    const fixtureStyleLink = sourceDocument.querySelector('link[data-material3-fixture-style]');
    const comparison = sourceDocument.querySelector('[data-material3-comparison]');
    const officialReference = sourceDocument.querySelector('.reference-image');
    example.fixtureTemplate = sourceDocument.querySelector('#fixture');

    assert.exists(comparisonStyleLink, 'Comparison stylesheet is missing');
    assert.exists(fixtureStyleLink, 'Fixture stylesheet is missing');
    assert.exists(example.fixtureTemplate, 'Fixture root is missing');
    assert.exists(comparison, 'Comparison preview is missing');
    assert.include(
      officialReference?.getAttribute('src'),
      example.assetName,
      'Comparison preview must show the indexed official reference',
    );

    const currentFixtureStyleURL = new URL(fixtureStyleLink.getAttribute('href'), fixtureURL).href;
    if (fixtureStyleURL) {
      assert.equal(
        currentFixtureStyleURL,
        fixtureStyleURL,
        'Paired fixtures may share loaded CSS only when they declare the same stylesheet',
      );
    } else {
      fixtureStyleURL = currentFixtureStyleURL;
    }

    if (index === 0) {
      const styles = await Promise.all([comparisonStyleLink, fixtureStyleLink].map(async (styleLink) => {
        const styleURL = new URL(styleLink.getAttribute('href'), fixtureURL);
        const styleResponse = await fetch(styleURL);
        assert.isTrue(styleResponse.ok, `Unable to load ${styleURL}`);
        const style = document.createElement('style');
        style.textContent = await styleResponse.text();
        if (styleLink === fixtureStyleLink) {
          fixtureStyleText = style.textContent;
        }
        return style;
      }));
      for (const style of styles) {
        document.head.append(style);
      }
    }
  }));
  for (const example of examples) {
    example.fixtureStyleText = fixtureStyleText;
  }
});

beforeEach(() => document.body.replaceChildren());

describe('Material 3 Buttons guidelines usage media', () => {
  for (const example of examples) {
    it(`recreates ${example.mediaID} with public button elements`, async () => {
      const fixture = /** @type {HTMLElement} */ (
        document.importNode(example.fixtureTemplate, true)
      );
      document.body.append(fixture);
      await Promise.all([
        'mdw-body',
        'mdw-box',
        'mdw-button',
        'mdw-list',
        'mdw-list-item',
      ].map((tagName) => customElements.whenDefined(tagName)));

      const fixtureRect = fixture.getBoundingClientRect();
      assert.strictEqual(fixture.localName, 'mdw-box');
      assert.strictEqual(getComputedStyle(fixture).display, 'flex');
      assert.strictEqual(getComputedStyle(fixture).flexDirection, 'row');
      assert.closeTo(fixtureRect.width, 676, 0.5);
      assert.closeTo(fixtureRect.height, 420, 0.5);

      const fixtureElements = [fixture, ...fixture.querySelectorAll('*')];
      for (const element of fixtureElements) {
        assert.notInclude(
          ['absolute', 'fixed'],
          getComputedStyle(element).position,
          `${element.localName} must participate in normal layout flow`,
        );
      }

      const contentPane = fixture.querySelector(':scope > mdw-box.content-pane');
      assert.exists(contentPane);
      const contentPaneRect = contentPane.getBoundingClientRect();
      assert.closeTo(contentPaneRect.x - fixtureRect.x, 134, 0.5);
      assert.closeTo(contentPaneRect.width, 408, 0.5);
      assert.closeTo(contentPaneRect.height, 420, 0.5);

      const list = fixture.querySelector('mdw-list.order-list');
      assert.exists(list);
      assert.strictEqual(list._ariaRole, 'list');
      assert.strictEqual(list.getAttribute('density'), '3');
      assert.strictEqual(list.getAttribute('gap'), '4');
      assert.isTrue(list.hasAttribute('flex-none'));
      assert.notMatch(example.fixtureStyleText, /\.(?:schedule-row|item-name|price)\b/);

      const rows = [...list.querySelectorAll(':scope > mdw-list-item')];
      assert.lengthOf(rows, 3);
      assert.deepEqual(
        rows.map((row) => [...row.querySelectorAll('mdw-body')]
          .map((element) => element.textContent)),
        [
          ['1', 'Spicy arugula salad', '$6.00'],
          ['4', 'Pork buns', '$12.95'],
          ['1', 'Waffle', '$8.95'],
        ],
      );
      for (const [index, row] of rows.entries()) {
        assert.strictEqual(row._ariaRole, 'listitem');
        assert.strictEqual(row.getAttribute('color'), 'surface-container');
        assert.strictEqual(row.getAttribute('ink'), 'on-surface');
        assert.strictEqual(row.getAttribute('shape-style'), 'full');
        assert.isTrue(row.hasAttribute('flex-none'));
        const rowRect = row.getBoundingClientRect();
        assert.closeTo(rowRect.x - fixtureRect.x, 141, 0.5);
        assert.closeTo(rowRect.y - fixtureRect.y, 14 + (index * 72), 0.5);
        assert.closeTo(rowRect.width, 394, 0.5);
        assert.closeTo(rowRect.height, 68, 0.5);
      }

      assert.lengthOf(fixture.querySelectorAll('mdw-body'), 11);
      assert.strictEqual(fixture.querySelector('.delivery-fee').localName, 'mdw-box');
      assert.deepEqual(
        [...fixture.querySelectorAll('.delivery-fee > mdw-body')]
          .map((element) => element.textContent.trim()),
        ['Delivery fee', 'Free'],
      );
      assert.strictEqual(fixture.querySelector('.order-total').localName, 'mdw-box');
      assert.strictEqual(fixture.querySelector('.order-total').getAttribute('type-style'), 'headline-small');
      assert.strictEqual(fixture.querySelector('.order-total').textContent.trim(), 'Total$27.90');
      assert.strictEqual(fixture.querySelector('.actions').localName, 'mdw-box');

      const buttons = [...fixture.querySelectorAll('mdw-button')];
      assert.lengthOf(buttons, example.labels.length);
      assert.deepEqual(buttons.map((button) => button.textContent.trim()), example.labels);

      for (const [index, button] of buttons.entries()) {
        assert.isTrue(button.hasAttribute('filled'));
        const rect = button.getBoundingClientRect();
        const [x, y, width, height] = example.expectedRects[index];
        assert.closeTo(rect.x - fixtureRect.x, x, 0.5);
        assert.closeTo(rect.y - fixtureRect.y, y, 0.5);
        assert.closeTo(rect.width, width, 0.5);
        assert.closeTo(rect.height, height, 0.5);
      }

      const {
        percentage,
        referenceLocation,
        differenceLocation,
      } = await screenshotCompare(
        `material3__buttons__${example.mediaID}`,
        '#fixture',
      );
      assert.isAbove(
        percentage,
        0.99,
        `Screenshot too different. Compare ${referenceLocation} with ${differenceLocation}`,
      );
    });
  }
});
