import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import '../../components/Tooltip.js';
import { html } from '../utils.js';

beforeEach(() => document.body.replaceChildren());

describe('mdw-tooltip', () => {
  it('exposes role=tooltip and hides closed tooltip from assistive tech', () => {
    const tooltip = html`<mdw-tooltip>Helper text</mdw-tooltip>`;

    assert.equal(tooltip.readAriaProperty('role'), 'tooltip');
    assert.equal(tooltip.readAriaProperty('ariaHidden'), 'true');

    tooltip.open = true;
    assert.equal(tooltip.readAriaProperty('ariaHidden'), 'false');

    tooltip.open = false;
    assert.equal(tooltip.readAriaProperty('ariaHidden'), 'true');
  });

  it('sets aria-hidden=false when connected with open attribute', () => {
    const tooltip = html`<mdw-tooltip open>Visible tooltip</mdw-tooltip>`;

    assert.equal(tooltip.readAriaProperty('role'), 'tooltip');
    assert.equal(tooltip.readAriaProperty('ariaHidden'), 'false');
  });
});
