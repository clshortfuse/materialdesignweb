import { assert } from '@esm-bundle/chai';

import '../../../loaders/theme.js';
import Button from '../../../components/Button.js';
import Ripple from '../../../components/Ripple.js';
import { screenshotCompare } from '../../plugins/screenshotCompare.js';
import { addRobotoFont, disableAnimations } from '../../utils.js';

const fixtureURL = new URL(
  '../../../demo/material3/components/buttons/buttons-overview-img-001.html',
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
    'mmm1vtk3-05.png',
    'Comparison preview must show the indexed official reference',
  );

  document.head.append(document.importNode(fixtureStyle, true));
});

beforeEach(() => document.body.replaceChildren());

describe('Material 3 Buttons official media', () => {
  it('recreates buttons-overview-img-001 with public button variants', async () => {
    const fixture = /** @type {HTMLElement} */ (document.importNode(fixtureTemplate, true));
    document.body.append(fixture);
    await customElements.whenDefined('mdw-button');

    const buttons = [...fixture.querySelectorAll('mdw-button')];
    assert.lengthOf(buttons, 5);
    assert.isTrue(buttons[0].hasAttribute('filled'));
    assert.strictEqual(buttons[1].getAttribute('filled'), 'tonal');
    assert.isTrue(buttons[2].hasAttribute('elevated'));
    assert.isTrue(buttons[3].hasAttribute('outlined'));
    assert.isFalse(buttons[4].hasAttribute('filled'));

    const { width, height } = fixture.getBoundingClientRect();
    assert.closeTo(width, 502, 0.5);
    assert.closeTo(height, 300, 0.5);
    for (const button of buttons) {
      assert.closeTo(button.getBoundingClientRect().height, 40, 0.5);
    }

    const {
      percentage,
      referenceLocation,
      differenceLocation,
    } = await screenshotCompare(
      'material3__buttons__buttons-overview-img-001',
      '#fixture',
    );
    assert.isAbove(
      percentage,
      0.99,
      `Screenshot too different. Compare ${referenceLocation} with ${differenceLocation}`,
    );
  });
});
