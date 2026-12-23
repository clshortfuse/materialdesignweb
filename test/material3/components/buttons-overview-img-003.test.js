import { assert } from '@esm-bundle/chai';

import '../../../loaders/theme.js';
import Button from '../../../components/Button.js';
import Ripple from '../../../components/Ripple.js';
import { screenshotCompare } from '../../plugins/screenshotCompare.js';
import { addRobotoFont, disableAnimations } from '../../utils.js';

const fixtureURL = new URL(
  '../../../demo/material3/components/buttons/buttons-overview-img-003.html',
  import.meta.url,
);

/** @type {HTMLElement} */
let fixtureTemplate;

disableAnimations(Button, Ripple);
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
    'mmm1tos0-03.png',
    'Comparison preview must show the indexed official reference',
  );

  document.head.append(document.importNode(fixtureStyle, true));
});

beforeEach(() => document.body.replaceChildren());

describe('Material 3 Buttons expressive update media', () => {
  it('recreates buttons-overview-img-003 with public button elements', async () => {
    const fixture = /** @type {HTMLElement} */ (document.importNode(fixtureTemplate, true));
    document.body.append(fixture);
    await customElements.whenDefined('mdw-button');

    const { width, height } = fixture.getBoundingClientRect();
    assert.closeTo(width, 676, 0.5);
    assert.closeTo(height, 722, 0.5);

    const buttons = [...fixture.querySelectorAll('mdw-button')];
    assert.lengthOf(buttons, 11);

    const sizeButtons = buttons.slice(0, 5);
    const expectedSizes = [
      [96, 32],
      [68, 40],
      [109, 56],
      [158, 96],
      [280, 136],
    ];
    for (const [index, button] of sizeButtons.entries()) {
      assert.strictEqual(button.getAttribute('filled'), 'tonal');
      const rect = button.getBoundingClientRect();
      assert.closeTo(rect.width, expectedSizes[index][0], 0.5);
      assert.closeTo(rect.height, expectedSizes[index][1], 0.5);
    }

    assert.isFalse(buttons[5].hasAttribute('filled'));
    assert.isTrue(buttons[6].hasAttribute('filled'));
    assert.isTrue(buttons[7].hasAttribute('outlined'));
    assert.isTrue(buttons[8].hasAttribute('outlined'));
    assert.isTrue(buttons[9].hasAttribute('filled'));
    assert.isTrue(buttons[10].hasAttribute('filled'));

    const callouts = [...fixture.querySelectorAll('.callout')];
    assert.lengthOf(callouts, 4);
    for (const [index, callout] of callouts.entries()) {
      assert.strictEqual(callout.textContent, String(index + 1));
      assert.closeTo(callout.getBoundingClientRect().width, 40, 0.5);
      assert.closeTo(callout.getBoundingClientRect().height, 40, 0.5);
    }

    const {
      percentage,
      referenceLocation,
      differenceLocation,
    } = await screenshotCompare(
      'material3__buttons__buttons-overview-img-003',
      '#fixture',
    );
    assert.isAbove(
      percentage,
      0.99,
      `Screenshot too different. Compare ${referenceLocation} with ${differenceLocation}`,
    );
  });
});
