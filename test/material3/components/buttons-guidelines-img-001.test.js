import { assert } from '@esm-bundle/chai';

import '../../../loaders/theme.js';
import Button from '../../../components/Button.js';
import IconButton from '../../../components/IconButton.js';
import Ripple from '../../../components/Ripple.js';
import { screenshotCompare } from '../../plugins/screenshotCompare.js';
import { addRobotoFont, disableAnimations } from '../../utils.js';

const fixtureURL = new URL(
  '../../../demo/material3/components/buttons/buttons-guidelines-img-001.html',
  import.meta.url,
);

/** @type {HTMLElement} */
let fixtureTemplate;

disableAnimations(Button, IconButton, Ripple);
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
  const rules = fixtureStyle.textContent.split('}').map((rule) => rule.trim()).filter(Boolean);
  assert.lengthOf(rules, 2, 'Fixture CSS must only style the canvas and placement wrappers');
  assert.match(rules[0], /^#fixture\s*\{/);
  assert.match(rules[1], /^#fixture\s*>\s*\.placement\s*\{/);
  assert.exists(fixtureTemplate, 'Fixture root is missing');
  assert.exists(comparison, 'Comparison preview is missing');
  assert.include(
    officialReference?.getAttribute('src'),
    'mmlqkp7g-01.png',
    'Comparison preview must show the indexed official reference',
  );

  document.head.append(document.importNode(fixtureStyle, true));
});

beforeEach(() => document.body.replaceChildren());

describe('Material 3 Buttons guidelines hero media', () => {
  it('recreates buttons-guidelines-img-001 with public controls', async () => {
    const fixture = /** @type {HTMLElement} */ (document.importNode(fixtureTemplate, true));
    document.body.append(fixture);
    await Promise.all([
      customElements.whenDefined('mdw-button'),
      customElements.whenDefined('mdw-icon-button'),
    ]);

    const { width, height } = fixture.getBoundingClientRect();
    assert.closeTo(width, 1024, 0.5);
    assert.closeTo(height, 300, 0.5);

    const buttons = [...fixture.querySelectorAll('mdw-button')];
    const iconButtons = [...fixture.querySelectorAll('mdw-icon-button')];
    assert.lengthOf(buttons, 11);
    assert.lengthOf(iconButtons, 12);
    assert.lengthOf(fixture.querySelectorAll('[filled="tonal"]'), 12);
    assert.lengthOf(fixture.querySelectorAll('[filled=""]'), 5);
    assert.lengthOf(fixture.querySelectorAll('[outlined]'), 6);

    const controls = [...fixture.querySelectorAll('mdw-button, mdw-icon-button')];
    const editPath = 'M772-603 602-771l56-56q23-23 56.5-23t56.5 23l56 56q23 23 24 55.5T829-660l-57 57Zm-58 59L290-120H120v-170l424-424 170 170Z';
    const labels = {
      'tonal-1': 'Small', 'tonal-2': 'XSmall', 'tonal-3': 'XLarge',
      'filled-1': 'Large', 'tonal-7': 'Medium', 'tonal-8': 'Large',
      'outlined-3': 'Medium', 'tonal-11': 'XL', 'filled-4': 'Small',
      'outlined-4': 'Medium', 'filled-5': 'XSmall',
    };
    const textOnly = new Set(['tonal-1', 'tonal-7', 'tonal-8', 'outlined-4', 'filled-5']);
    for (const control of controls) {
      assert.isFalse(control.hasAttribute('class'), control.id);
      assert.isTrue(control.parentElement.classList.contains('placement'), control.id);
      assert.strictEqual(control.textContent.trim(), labels[control.id] ?? '', control.id);
      if (textOnly.has(control.id)) {
        assert.isFalse(control.hasAttribute('svg-path'), control.id);
      } else {
        assert.strictEqual(control.getAttribute('svg-path'), editPath, control.id);
        assert.strictEqual(control.getAttribute('view-box'), '0 -960 960 960');
        if (!labels[control.id]) assert.strictEqual(control.getAttribute('aria-label'), 'Edit');
      }
    }
    for (const [id, size] of Object.entries({
      'tonal-1': 14, 'tonal-7': 16, 'tonal-8': 22, 'tonal-3': 32,
    })) {
      assert.strictEqual(parseFloat(getComputedStyle(fixture.querySelector(`#${id}`)).fontSize), size, id);
    }
    for (const [id, size] of Object.entries({
      'tonal-2': 32, 'filled-2': 96, 'tonal-7': 56,
      'filled-3': 56, 'outlined-4': 56, 'filled-5': 32,
    })) {
      assert.closeTo(fixture.querySelector(`#${id}`).getBoundingClientRect().height, size, 0.5, id);
    }
    assert.strictEqual(getComputedStyle(fixture.querySelector('#filled-2')).borderTopLeftRadius, '999px');
    assert.strictEqual(getComputedStyle(fixture.querySelector('#tonal-8')).borderTopLeftRadius, '999px');
  });

  it('matches the browser screenshot baseline', async () => {
    const fixture = /** @type {HTMLElement} */ (document.importNode(fixtureTemplate, true));
    document.body.append(fixture);
    await Promise.all([
      customElements.whenDefined('mdw-button'),
      customElements.whenDefined('mdw-icon-button'),
    ]);
    const {
      percentage,
      referenceLocation,
      differenceLocation,
    } = await screenshotCompare(
      'material3__buttons__buttons-guidelines-img-001',
      '#fixture',
    );
    assert.isAbove(
      percentage,
      0.99,
      `Screenshot too different. Compare ${referenceLocation} with ${differenceLocation}`,
    );
  });
});
