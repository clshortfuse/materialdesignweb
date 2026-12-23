import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import Pane from '../../components/Pane.js';
import { html, makeFromConstructor, makeFromTagName } from '../utils.js';

beforeEach(() => document.body.replaceChildren());

describe('mdw-pane', () => {
  it('can be created with document.createElement and constructor', () => {
    assert.equal(makeFromTagName('mdw-pane').tagName.toLowerCase(), 'mdw-pane');
    assert.equal(makeFromConstructor(Pane).tagName.toLowerCase(), 'mdw-pane');
  });

  it('uses explicit surface background, zero min sizes, and keeps document scrolling by default', () => {
    const pane = html`<mdw-pane>Explicit</mdw-pane>`;
    const styles = getComputedStyle(pane);
    assert.notEqual(styles.backgroundColor, 'rgba(0, 0, 0, 0)');
    assert.equal(styles.minInlineSize, '0px');
    assert.equal(styles.minBlockSize, '0px');
    assert.equal(styles.overflowY, 'visible');
  });

  it('uses transparent background and zero corner radius when implicit is set', () => {
    const host = html`
      <div style="--mdw-pane__shape__size: 16px">
        <mdw-pane id="explicit">Explicit</mdw-pane>
        <mdw-pane id="implicit" implicit>Implicit</mdw-pane>
      </div>
    `;
    const explicitStyles = getComputedStyle(host.querySelector('#explicit'));
    const implicitStyles = getComputedStyle(host.querySelector('#implicit'));
    assert.equal(explicitStyles.borderTopLeftRadius, '16px');
    assert.equal(implicitStyles.backgroundColor, 'rgba(0, 0, 0, 0)');
    assert.equal(implicitStyles.borderTopLeftRadius, '0px');
  });
});
