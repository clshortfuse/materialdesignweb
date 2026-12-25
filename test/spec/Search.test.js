import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import '../../components/Search.js';
import { html } from '../utils.js';

beforeEach(() => document.body.replaceChildren());

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

describe('mdw-search', () => {
  it('hides empty leading/trailing slots and toggles slotted state dynamically', async () => {
    const search = html`<mdw-search placeholder="Search orders"></mdw-search>`;
    await nextFrame();

    const { leading, trailing } = search.refs;
    assert.isFalse(leading.hasAttribute('slotted'));
    assert.isFalse(trailing.hasAttribute('slotted'));
    assert.equal(getComputedStyle(leading).display, 'none');
    assert.equal(getComputedStyle(trailing).display, 'none');

    const startIcon = document.createElement('span');
    startIcon.slot = 'leading';
    startIcon.textContent = 'search';
    const endIcon = document.createElement('span');
    endIcon.slot = 'trailing';
    endIcon.textContent = 'close';
    search.append(startIcon, endIcon);
    await nextFrame();

    assert.isTrue(leading.hasAttribute('slotted'));
    assert.isTrue(trailing.hasAttribute('slotted'));
    assert.equal(getComputedStyle(leading).display, 'flex');
    assert.equal(getComputedStyle(trailing).display, 'flex');

    startIcon.remove();
    endIcon.remove();
    await nextFrame();

    assert.isFalse(leading.hasAttribute('slotted'));
    assert.isFalse(trailing.hasAttribute('slotted'));
    assert.equal(getComputedStyle(leading).display, 'none');
    assert.equal(getComputedStyle(trailing).display, 'none');
  });
});
