import { assert } from '@esm-bundle/chai';

import '../../../loaders/theme.js';
import '../../../components/Box.js';
import '../../../components/IconButton.js';
import '../../../components/ListCell.js';
import '../../../components/ListGrid.js';
import '../../../components/ListRow.js';
import { screenshotCompare } from '../../plugins/screenshotCompare.js';
import { addRobotoFont } from '../../utils.js';

const fixtureURL = new URL(
  '../../../demo/material3/components/lists/lists-guidelines-img-032.html',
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
    'miem2107-32.png',
    'Comparison preview must show the indexed official reference',
  );

  document.head.append(document.importNode(fixtureStyle, true));
});

beforeEach(() => document.body.replaceChildren());

describe('Material 3 Lists guidelines multi-action media', () => {
  it('recreates primary and supplementary actions with public components', async () => {
    const fixture = /** @type {HTMLElement} */ (document.importNode(fixtureTemplate, true));
    document.body.append(fixture);
    await Promise.all([
      'mdw-box',
      'mdw-icon-button',
      'mdw-list-cell',
      'mdw-list-grid',
      'mdw-list-row',
    ].map((tagName) => customElements.whenDefined(tagName)));
    await new Promise((resolve) => setTimeout(resolve, 0));

    const fixtureRect = fixture.getBoundingClientRect();
    assert.closeTo(fixtureRect.width, 676, 0.5);
    assert.closeTo(fixtureRect.height, 364, 0.5);

    const list = fixture.querySelector(':scope > mdw-list-grid.song-list');
    assert.exists(list);
    assert.strictEqual(list.readAriaProperty('role'), 'grid');
    assert.strictEqual(list.getAttribute('density'), '-1');
    assert.strictEqual(list.getAttribute('padding'), '0');
    assert.closeTo(list.getBoundingClientRect().left - fixtureRect.left, 134, 0.5);
    assert.closeTo(list.getBoundingClientRect().top - fixtureRect.top, 54, 0.5);
    assert.closeTo(list.getBoundingClientRect().width, 408, 0.5);
    assert.strictEqual(getComputedStyle(list).gap, '2px');

    const items = [...list.querySelectorAll(':scope > mdw-list-row')];
    assert.lengthOf(items, 3);
    assert.deepEqual(
      items.map((item) => item.childNodes.item(2)?.textContent.trim()),
      ['Strangers', '21st Century Strangers', 'Decorations'],
    );

    for (const [index, item] of items.entries()) {
      assert.isTrue(item.hasAttribute('actionable'));
      assert.isFalse(item.hasAttribute('button'));
      assert.isTrue(item.hasAttribute('onaction'));
      assert.strictEqual(item.getAttribute('lines'), '3');
      assert.strictEqual(item.getAttribute('color'), 'surface');
      assert.strictEqual(item.getAttribute('shape-style'), 'large');
      assert.closeTo(item.getBoundingClientRect().height, 84, 0.5);
      assert.strictEqual(getComputedStyle(item).borderStartStartRadius, '16px');
      assert.isFalse(item.refs.row.hasAttribute('role'));
      assert.strictEqual(item._ariaRole, 'row');
      assert.strictEqual(item.refs.primaryCell.getAttribute('role'), 'gridcell');
      assert.strictEqual(item.refs.primaryAction.getAttribute('aria-labelledby'), 'content');

      const cells = [...item.querySelectorAll(':scope > mdw-list-cell[slot="trailing-action"]')];
      assert.lengthOf(cells, 2);
      const actions = cells.map((cell) => cell.querySelector(':scope > mdw-icon-button'));
      const artwork = item.querySelector(':scope > .album-art[slot="leading"]');
      assert.strictEqual(artwork?.getAttribute('aria-hidden'), 'true');
      assert.isFalse(artwork?.hasAttribute('aria-label'));
      assert.isTrue(item.refs.primaryAction.isConnected);
      const assignedActions = /** @type {HTMLSlotElement} */ (item.refs.actions).assignedElements();
      assert.deepEqual(assignedActions, cells);
      for (const [actionIndex, cell] of cells.entries()) {
        const action = actions[actionIndex];
        assert.exists(action);
        assert.strictEqual(cell.getAttribute('role'), 'gridcell');
        assert.strictEqual(cell.slot, 'trailing-action');
        assert.isTrue(action.hasAttribute('onclick'));
      }
      assert.strictEqual(item.refs.primaryAction.tabIndex, index === 0 ? 0 : -1);
      for (const action of actions) {
        const actionRect = action.getBoundingClientRect();
        assert.closeTo(actionRect.width, 48, 0.5);
        assert.closeTo(actionRect.height, 84, 0.5);
      }

      if (index > 0) {
        assert.closeTo(
          item.getBoundingClientRect().top - items[index - 1].getBoundingClientRect().bottom,
          2,
          0.5,
        );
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
      'material3__lists__lists-guidelines-img-032',
      '#fixture',
    );
    assert.isAbove(
      percentage,
      0.99,
      `Screenshot too different. Compare ${referenceLocation} with ${differenceLocation}`,
    );
  });
});
