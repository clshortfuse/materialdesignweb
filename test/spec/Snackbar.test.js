import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import '../../components/Snackbar.js';
import '../../components/SnackbarContainer.js';
import { html } from '../utils.js';

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const nextFrame = () => new Promise((resolve) => { requestAnimationFrame(resolve); });

beforeEach(() => document.body.replaceChildren());

describe('mdw-snackbar', () => {
  it('stays open until explicitly closed and fires cancelable action/close events', async () => {
    const snackbar = html`<mdw-snackbar open action="Undo" close-button style="transition-duration:0s">Saved</mdw-snackbar>`;
    await wait(80);
    assert.isTrue(snackbar.open);

    let actionFired = 0;
    snackbar.addEventListener('action', (event) => {
      actionFired += 1;
      event.preventDefault();
    });
    snackbar.refs.action.click();
    assert.equal(actionFired, 1);
    assert.isTrue(snackbar.open);

    await snackbar.close();
    assert.isFalse(snackbar.open);
  });
});

describe('mdw-snackbar-container', () => {
  it('queues appended open snackbars in FIFO order with at most one open', async () => {
    const container = html`<mdw-snackbar-container></mdw-snackbar-container>`;
    const first = html`<mdw-snackbar open style="transition-duration:0s">One</mdw-snackbar>`;
    const second = html`<mdw-snackbar open style="transition-duration:0s">Two</mdw-snackbar>`;
    const third = html`<mdw-snackbar open style="transition-duration:0s">Three</mdw-snackbar>`;

    container.append(first);
    await nextFrame();
    assert.isTrue(first.open);

    container.append(second, third);
    await nextFrame();
    assert.isTrue(first.open);
    assert.isFalse(second.open);
    assert.isFalse(third.open);

    await first.close();
    await nextFrame();
    assert.isFalse(first.open);
    assert.isTrue(second.open);
    assert.isFalse(third.open);

    await second.close();
    await nextFrame();
    assert.isFalse(second.open);
    assert.isTrue(third.open);

    await third.close();
    await nextFrame();
    assert.isFalse(third.open);
  });

  it('queues an already-slotted snackbar opened via show() while another is active', async () => {
    const container = html`<mdw-snackbar-container></mdw-snackbar-container>`;
    const first = html`<mdw-snackbar open style="transition-duration:0s">First</mdw-snackbar>`;
    const second = html`<mdw-snackbar style="transition-duration:0s">Second</mdw-snackbar>`;

    container.append(first, second);
    await nextFrame();
    assert.isTrue(first.open);
    assert.isFalse(second.open);

    second.show();
    assert.isTrue(first.open);
    assert.isFalse(second.open);

    await first.close();
    await nextFrame();
    assert.isTrue(second.open);
    await second.close();
  });

  it('does not advance the queue when close event is prevented', async () => {
    const container = html`<mdw-snackbar-container></mdw-snackbar-container>`;
    const first = html`<mdw-snackbar open close-button style="transition-duration:0s">Guarded</mdw-snackbar>`;
    const second = html`<mdw-snackbar open style="transition-duration:0s">Waiting</mdw-snackbar>`;

    container.append(first, second);
    await nextFrame();

    const preventClose = (event) => event.preventDefault();
    first.addEventListener('close', preventClose);
    first.refs.close.click();
    await nextFrame();

    assert.isTrue(first.open);
    assert.isFalse(second.open);

    first.removeEventListener('close', preventClose);
    first.refs.close.click();
    await nextFrame();
    assert.isFalse(first.open);
    assert.isTrue(second.open);
  });

  it('advances immediately when the active snackbar is removed from the container', async () => {
    const container = html`<mdw-snackbar-container></mdw-snackbar-container>`;
    const first = html`<mdw-snackbar open style="transition-duration:0s">First</mdw-snackbar>`;
    const second = html`<mdw-snackbar open style="transition-duration:0s">Second</mdw-snackbar>`;

    container.append(first, second);
    await nextFrame();
    assert.isTrue(first.open);
    assert.isFalse(second.open);

    first.remove();
    await nextFrame();
    assert.isTrue(second.open);
  });

  it('cleans up and rebinds listeners across disconnect and reconnect', async () => {
    const container = html`<mdw-snackbar-container></mdw-snackbar-container>`;
    const first = html`<mdw-snackbar open style="transition-duration:0s">First</mdw-snackbar>`;
    const second = html`<mdw-snackbar style="transition-duration:0s">Second</mdw-snackbar>`;

    container.append(first, second);
    await nextFrame();
    assert.isTrue(first.open);

    container.remove();
    assert.equal(container._watchedSnackbars.size, 0);

    document.body.append(container);
    await nextFrame();
    assert.equal(container._watchedSnackbars.size, 2);
    assert.isTrue(first.open);

    second.show();
    assert.isTrue(first.open);
    assert.isFalse(second.open);

    await first.close();
    await nextFrame();
    assert.isTrue(second.open);
  });
});
