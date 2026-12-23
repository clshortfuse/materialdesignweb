import { assert } from '@esm-bundle/chai';

import '../../../loaders/theme.js';
import '../../../components/Body.js';
import '../../../components/Box.js';
import '../../../components/Headline.js';
import '../../../components/List.js';
import '../../../components/ListItem.js';
import { screenshotCompare } from '../../plugins/screenshotCompare.js';
import { addRobotoFont } from '../../utils.js';

const fixtureURL = new URL(
  '../../../demo/material3/components/lists/lists-overview-img-002.html',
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
    'mi8pwbjv-02.png',
    'Comparison preview must show the indexed official reference',
  );

  document.head.append(document.importNode(fixtureStyle, true));
});

beforeEach(() => document.body.replaceChildren());

describe('Material 3 Lists overview expressive media', () => {
  it('recreates original and expressive highlighted selection with OCR-matched text', async () => {
    const fixture = /** @type {HTMLElement} */ (document.importNode(fixtureTemplate, true));
    document.body.append(fixture);
    await Promise.all([
      'mdw-body',
      'mdw-box',
      'mdw-headline',
      'mdw-list',
      'mdw-list-item',
    ].map((tagName) => customElements.whenDefined(tagName)));

    const fixtureRect = fixture.getBoundingClientRect();
    assert.closeTo(fixtureRect.width, 676, 0.5);
    assert.closeTo(fixtureRect.height, 300, 0.5);

    const cards = [...fixture.querySelectorAll(':scope > mdw-box.planner-card')];
    assert.lengthOf(cards, 2);
    assert.closeTo(cards[0].getBoundingClientRect().left - fixtureRect.left, 51, 0.5);
    assert.closeTo(cards[1].getBoundingClientRect().left - fixtureRect.left, 352, 0.5);

    const headings = cards.map((card) => card.querySelector('mdw-headline'));
    const subheadings = cards.map((card) => card.querySelector('mdw-body'));
    assert.deepEqual(headings.map((heading) => heading.textContent.trim()), ['My tasks', 'My tasks']);
    assert.deepEqual(
      subheadings.map((subheading) => subheading.textContent.trim()),
      ['Party planning', 'Party planning'],
    );

    const lists = [...fixture.querySelectorAll('mdw-list.task-list')];
    assert.lengthOf(lists, 2);
    for (const list of lists) {
      assert.strictEqual(list._ariaRole, 'list');
      assert.lengthOf(list.querySelectorAll(':scope > mdw-list-item'), 3);
      assert.lengthOf(list.querySelectorAll(':scope > mdw-list-item[selected]'), 2);
    }

    assert.isFalse(lists[0].hasAttribute('density'));
    assert.strictEqual(lists[0].getAttribute('padding'), '0');
    assert.strictEqual(lists[1].getAttribute('density'), '-2');
    assert.strictEqual(lists[1].getAttribute('padding-x'), '8');
    assert.strictEqual(lists[1].getAttribute('padding-y'), '0');

    const expectedTasks = [
      'Mail out invitations',
      'Order a gluten free dessert for 12',
      'Karaoke venue reservation',
    ];
    const originalItems = [...lists[0].querySelectorAll(':scope > mdw-list-item')];
    const expressiveItems = [...lists[1].querySelectorAll(':scope > mdw-list-item')];
    for (const items of [originalItems, expressiveItems]) {
      assert.deepEqual(items.map((item) => item.textContent.trim()), expectedTasks);
      assert.deepEqual(items.map((item) => item.hasAttribute('selected')), [true, false, true]);
    }

    for (const item of originalItems) {
      assert.isFalse(item.hasAttribute('shape-style'));
      assert.strictEqual(getComputedStyle(item).borderStartStartRadius, '0px');
      assert.closeTo(item.getBoundingClientRect().height, 56, 0.5);
      assert.isFalse(item.hasAttribute('color'));
    }
    for (const item of expressiveItems) {
      assert.closeTo(item.getBoundingClientRect().height, 48, 0.5);
    }
    for (const [index, item] of expressiveItems.entries()) {
      if (index === 0) continue;
      assert.closeTo(
        item.getBoundingClientRect().top - expressiveItems[index - 1].getBoundingClientRect().bottom,
        1,
        0.5,
      );
    }

    for (const item of expressiveItems.filter((candidate) => candidate.selected)) {
      assert.strictEqual(item.getAttribute('color'), 'secondary-container');
      assert.strictEqual(item.getAttribute('shape-style'), 'full');
      assert.strictEqual(getComputedStyle(item).borderStartStartRadius, '24px');
    }
    for (const list of lists) {
      for (const item of list.querySelectorAll(':scope > mdw-list-item[selected]')) {
        assert.exists(item.shadowRoot.querySelector('mdw-checkbox-icon'));
      }
    }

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
      'material3__lists__lists-overview-img-002',
      '#fixture',
    );
    assert.isAbove(
      percentage,
      0.99,
      `Screenshot too different. Compare ${referenceLocation} with ${differenceLocation}`,
    );
  });
});
