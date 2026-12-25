import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import '../../components/TopAppBar.js';
import { html } from '../utils.js';

beforeEach(() => document.body.replaceChildren());

describe('mdw-top-app-bar', () => {
  it('left-aligns small bar headline with 4px gap and truncates without overflowing trailing actions', () => {
    const appBar = html`
      <mdw-top-app-bar size="small" headline="A very long small top app bar headline that should truncate cleanly" style="width: 320px;">
        <button slot="leading" type="button">Back</button>
        <button slot="trailing" type="button">Save</button>
      </mdw-top-app-bar>
    `;

    const style = getComputedStyle(appBar);
    assert.equal(style.gap, '4px');

    const hostRect = appBar.getBoundingClientRect();
    const leadingRect = appBar.refs.leading.getBoundingClientRect();
    const headlineRect = appBar.refs.headline.getBoundingClientRect();
    const trailingRect = appBar.refs.trailing.getBoundingClientRect();

    assert.closeTo(headlineRect.left - leadingRect.right, 4, 1);
    assert.isAtMost(trailingRect.right, hostRect.right + 1);
  });

  it('applies resolved on-surface-variant rgb() color to trailing slot', () => {
    const appBar = html`
      <mdw-top-app-bar headline="Title">
        <span slot="trailing">Action</span>
      </mdw-top-app-bar>
    `;

    const probe = document.createElement('span');
    probe.style.color = 'rgb(var(--mdw-color__on-surface-variant))';
    appBar.append(probe);

    assert.equal(
      getComputedStyle(appBar.refs.trailing).color,
      getComputedStyle(probe).color,
    );
  });

  it('renders companion slot as a <slot> and hides headline in medium/large until size resets', async () => {
    const appBar = html`<mdw-top-app-bar size="medium" headline="Inbox"></mdw-top-app-bar>`;
    await new Promise((resolve) => requestAnimationFrame(resolve));

    assert.equal(appBar.refs.companionSlot.tagName, 'SLOT');
    assert.equal(appBar.refs.companionSlot.textContent, 'Inbox');
    assert.equal(getComputedStyle(appBar.refs.headline).opacity, '0');

    appBar.size = 'large';
    await new Promise((resolve) => requestAnimationFrame(resolve));
    assert.equal(appBar.refs.companionSlot.tagName, 'SLOT');
    assert.equal(getComputedStyle(appBar.refs.headline).opacity, '0');

    appBar.size = 'small';
    appBar.refs.headline.getAnimations().forEach((animation) => animation.finish());
    await new Promise((resolve) => requestAnimationFrame(resolve));
    appBar.refs.headline.getAnimations().forEach((animation) => animation.finish());
    assert.equal(getComputedStyle(appBar.refs.headline).opacity, '1');

    appBar.removeAttribute('size');
    appBar.refs.headline.getAnimations().forEach((animation) => animation.finish());
    assert.equal(getComputedStyle(appBar.refs.headline).opacity, '1');
  });
});
