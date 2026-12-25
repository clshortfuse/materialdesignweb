import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import '../../components/Dialog.js';
import '../../components/Input.js';
import { html } from '../utils.js';

beforeEach(() => document.body.replaceChildren());

describe('mdw-dialog', () => {
  it('renders basic dialog by default without fullscreen header controls', () => {
    const dialog = html`<mdw-dialog headline="Basic">Body text</mdw-dialog>`;
    dialog.useHistory = false;
    dialog.showPopup();

    assert.isFalse(dialog._fullscreenActive);
    assert.isNull(dialog.shadowRoot.getElementById('close'));
    assert.equal(dialog.refs.confirm.getAttribute('autofocus'), '');

    dialog.close('confirm');
    assert.isFalse(dialog.open);
    assert.equal(dialog.returnValue, 'confirm');

    dialog.showPopup(undefined, false);
    dialog.close('cancel');
    assert.equal(dialog.returnValue, 'cancel');
  });

  it('supports fullscreen="always" with showPopup() and native showModal()', () => {
    for (const mode of ['showPopup', 'showModal']) {
      document.body.replaceChildren();
      const dialog = html`
        <mdw-dialog fullscreen="always" headline="Create event" confirm="Save">
          <div>Form body</div>
        </mdw-dialog>
      `;
      dialog.useHistory = false;
      dialog[mode]();

      const surface = mode === 'showModal' ? dialog.refs.dialog : dialog;
      const rect = surface.getBoundingClientRect();
      assert.isTrue(dialog._fullscreenActive, mode);
      assert.closeTo(rect.width, window.innerWidth, 1, mode);
      assert.closeTo(rect.height, window.innerHeight, 1, mode);
      assert.equal(getComputedStyle(surface).borderRadius, '0px', mode);

      const closeButton = dialog.shadowRoot.getElementById('close');
      assert.isNotNull(closeButton, mode);
      assert.equal(dialog.refs.cancel.getBoundingClientRect().width, 0, mode);
      assert.isAbove(dialog.refs.confirm.getBoundingClientRect().width, 0, mode);

      const headerRect = dialog.shadowRoot.getElementById('header-bg').getBoundingClientRect();
      assert.isAtLeast(headerRect.height, 64, mode);
      assert.closeTo(closeButton.getBoundingClientRect().left + 8, 16, 1, mode);
      assert.closeTo(dialog.refs.headline.getBoundingClientRect().left + 8, 56, 1, mode);
      assert.equal(dialog.refs.headline.getBoundingClientRect().top < headerRect.bottom, true, mode);
      assert.equal(dialog.refs.actions.getBoundingClientRect().right > dialog.refs.headline.getBoundingClientRect().left, true, mode);
      assert.equal(dialog.shadowRoot.activeElement?.id, 'close', mode);

      dialog.close();
    }
  });

  it('focuses an authored autofocus input inside a fullscreen dialog', () => {
    const dialog = html`
      <mdw-dialog fullscreen="always" headline="Create event" confirm="Save">
        <mdw-input id="title" autofocus filled label="Title"></mdw-input>
      </mdw-dialog>
    `;
    dialog.useHistory = false;
    dialog.showPopup();

    assert.equal(document.activeElement?.id, 'title');
    dialog.close();
  });

  it('adapts fullscreen below 600px and morphs live across the breakpoint', async () => {
    const iframe = document.createElement('iframe');
    iframe.style.width = '420px';
    iframe.style.height = '640px';
    iframe.style.border = '0';
    iframe.srcdoc = `
      <!DOCTYPE html>
      <html>
        <head>
          <base href="${window.location.origin}/">
          <script type="module">
            import '/loaders/theme.js';
            import '/components/Dialog.js';
            window.ready = true;
          </script>
        </head>
        <body>
          <mdw-dialog id="dlg" fullscreen headline="Create event" confirm="Save">Content</mdw-dialog>
        </body>
      </html>
    `;
    document.body.append(iframe);

    await new Promise((resolve) => {
      iframe.addEventListener('load', resolve, { once: true });
    });
    const win = iframe.contentWindow;
    const waitReady = async () => {
      for (let i = 0; i < 50; i += 1) {
        if (win.customElements.get('mdw-dialog')) return;
        // eslint-disable-next-line no-await-in-loop
        await new Promise((resolve) => { setTimeout(resolve, 20); });
      }
      throw new Error('Timed out waiting for mdw-dialog in iframe');
    };
    await waitReady();

    const dlg = iframe.contentDocument.getElementById('dlg');
    dlg.useHistory = false;
    dlg.showPopup();

    assert.isTrue(dlg._fullscreenActive);
    assert.closeTo(dlg.getBoundingClientRect().width, 420, 1);
    assert.equal(win.getComputedStyle(dlg).borderRadius, '0px');
    assert.isNotNull(dlg.shadowRoot.getElementById('close'));

    iframe.style.width = '720px';
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
    win.dispatchEvent(new Event('resize'));

    assert.isTrue(dlg.open);
    assert.isFalse(dlg._fullscreenActive);
    assert.isBelow(dlg.getBoundingClientRect().width, 600);
    assert.equal(win.getComputedStyle(dlg).borderRadius, '28px');
    assert.isNull(dlg.shadowRoot.getElementById('close'));

    iframe.style.width = '420px';
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
    win.dispatchEvent(new Event('resize'));

    assert.isTrue(dlg.open);
    assert.isTrue(dlg._fullscreenActive);
    assert.closeTo(dlg.getBoundingClientRect().width, 420, 1);
    dlg.close();
  });

  it('dispatches cancelable cancel on close button and supports nested confirmation dialog', async () => {
    const dlg = html`
      <mdw-dialog fullscreen="always" headline="New note" confirm="Save">
        <div>Draft content</div>
      </mdw-dialog>
    `;
    const confirmDiscard = html`
      <mdw-dialog headline="Discard draft?" confirm="Discard" cancel="Keep editing">
        Unsaved changes will be lost.
      </mdw-dialog>
    `;
    dlg.useHistory = false;
    confirmDiscard.useHistory = false;

    dlg.showPopup();
    assert.isTrue(dlg.open);

    // Unprevented close button click closes with returnValue 'cancel'
    dlg.shadowRoot.getElementById('close').click();
    assert.isFalse(dlg.open);
    assert.equal(dlg.returnValue, 'cancel');

    // Prevented cancel keeps fullscreen dialog open even while secondary dialog takes focus
    dlg.showPopup();
    let cancelCount = 0;
    dlg.addEventListener('cancel', (event) => {
      cancelCount += 1;
      event.preventDefault();
      confirmDiscard.showPopup(dlg);
    });
    dlg.shadowRoot.getElementById('close').click();
    await new Promise((resolve) => queueMicrotask(resolve));

    assert.equal(cancelCount, 1);
    assert.isTrue(dlg.open);
    assert.isTrue(confirmDiscard.open);

    confirmDiscard.close('confirm');
    assert.isFalse(confirmDiscard.open);
    assert.isTrue(dlg.open);
    dlg.close('cancel');
    assert.isFalse(dlg.open);
  });

  it('updates header scroll state and resets on close', () => {
    const dlg = html`
      <mdw-dialog fullscreen="always" headline="Scrollable" confirm="Save">
        <div style="height:2000px">Tall content</div>
      </mdw-dialog>
    `;
    dlg.useHistory = false;
    dlg.showPopup();

    const { content, dividerTop } = dlg.refs;
    assert.isFalse(dlg._scrolled);
    assert.isNull(dividerTop.getAttribute('size'));

    content.scrollTop = 120;
    content.dispatchEvent(new Event('scroll'));
    assert.isTrue(dlg._scrolled);
    assert.equal(dividerTop.getAttribute('size'), 'full');

    dlg.close();
    assert.isFalse(dlg._scrolled);
    assert.equal(content.scrollTop, 0);
  });

  it('supports alert mode with role=alertdialog and blocks scrim/backdrop/focusout dismissal', async () => {
    const basic = html`<mdw-dialog headline="Basic">Body</mdw-dialog>`;
    assert.equal(basic.refs.dialog.getAttribute('role'), 'dialog');

    const dlg = html`<mdw-dialog alert headline="End assignment?" confirm="End" cancel="Cancel">Cannot be undone.</mdw-dialog>`;
    dlg.useHistory = false;
    assert.equal(dlg.refs.dialog.getAttribute('role'), 'alertdialog');

    // Non-modal scrim click and focusout must not close alert dialog
    dlg.showPopup();
    dlg.refs.scrim.click();
    assert.isTrue(dlg.open);

    dlg.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await new Promise((resolve) => queueMicrotask(resolve));
    assert.isTrue(dlg.open);

    const waitClose = () => new Promise((resolve) => dlg.addEventListener('close', resolve, { once: true }));

    const closedCancel = waitClose();
    dlg.refs.cancel.refs.control.click();
    await closedCancel;
    assert.isFalse(dlg.open);
    assert.equal(dlg.returnValue, 'cancel');

    // Native modal backdrop click must not close alert dialog
    dlg.showModal();
    dlg.refs.dialog.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: -10, clientY: -10 }));
    assert.isTrue(dlg.open);

    const closedConfirm = waitClose();
    dlg.refs.confirm.refs.control.click();
    await closedConfirm;
    assert.isFalse(dlg.open);
    assert.equal(dlg.returnValue, 'confirm');
  });

  it('forwards confirm-ink to the default confirm button', () => {
    const basic = html`<mdw-dialog headline="Basic">Body</mdw-dialog>`;
    assert.isNull(basic.refs.confirm.getAttribute('ink'));

    const destructive = html`<mdw-dialog confirm-ink="error" headline="Delete?">Body</mdw-dialog>`;
    destructive.useHistory = false;
    destructive.showPopup();
    assert.equal(destructive.refs.confirm.getAttribute('ink'), 'error');

    const probe = document.createElement('span');
    probe.style.color = 'rgb(var(--mdw-color__error))';
    document.body.append(probe);
    assert.equal(getComputedStyle(destructive.refs.confirm).color, getComputedStyle(probe).color);
    destructive.close();
  });

  it('opens modally via prompt(), resolves returnValue, and resets stale returnValue on reopen', async () => {
    const dlg = html`<mdw-dialog alert confirm-ink="error" headline="Discard?" confirm="Discard" cancel="Keep">Lost.</mdw-dialog>`;
    dlg.useHistory = false;

    const p1 = dlg.prompt();
    assert.isTrue(dlg.open);
    assert.isTrue(dlg.native);
    dlg.refs.confirm.refs.control.click();
    assert.equal(await p1, 'confirm');

    // Pressing Escape on next open should resolve '' (not stale 'confirm')
    const p2 = dlg.prompt();
    assert.equal(dlg.returnValue, '');
    dlg.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    assert.equal(await p2, '');

    const p3 = dlg.prompt();
    dlg.refs.cancel.refs.control.click();
    assert.equal(await p3, 'cancel');
  });

  it('passes host inline-size through to modal dialog and slotted grid form', () => {
    for (const mode of ['popup', 'modal']) {
      const dlg = html`
        <mdw-dialog headline="Edit" style="inline-size: 520px">
          <form style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px">
            <div>A</div>
            <div>B</div>
          </form>
        </mdw-dialog>
      `;
      dlg.useHistory = false;
      if (mode === 'modal') {
        dlg.showModal();
      } else {
        dlg.showPopup();
      }

      const surface = mode === 'modal' ? dlg.refs.dialog : dlg;
      const form = dlg.querySelector('form');
      assert.closeTo(surface.getBoundingClientRect().width, 520, 1, `${mode} surface`);
      assert.closeTo(form.getBoundingClientRect().width, 472, 1, `${mode} form`);
      dlg.close();
    }

    const defaultDlg = html`<mdw-dialog headline="Hi">Ok</mdw-dialog>`;
    defaultDlg.useHistory = false;
    defaultDlg.showModal();
    const defaultWidth = defaultDlg.refs.dialog.getBoundingClientRect().width;
    assert.closeTo(defaultWidth, 280, 1, 'default short dialog min-inline-size');
    assert.isAtMost(defaultWidth, 560, 'default dialog max-inline-size');
    defaultDlg.close();
  });

  it('passes explicit inline-size and max-inline-size beyond 560px when viewport allows', async () => {
    const iframe = document.createElement('iframe');
    iframe.style.width = '800px';
    iframe.style.height = '600px';
    iframe.style.border = '0';
    iframe.srcdoc = `
      <!DOCTYPE html>
      <html>
        <head>
          <base href="${window.location.origin}/">
          <script type="module">
            import '/loaders/theme.js';
            import '/components/Dialog.js';
          </script>
        </head>
        <body>
          <mdw-dialog id="dlg" headline="Wide" style="inline-size: 620px; max-inline-size: 620px">
            <form style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px">
              <div>A</div>
              <div>B</div>
            </form>
          </mdw-dialog>
        </body>
      </html>
    `;
    document.body.append(iframe);
    try {
      await new Promise((resolve) => {
        iframe.addEventListener('load', resolve, { once: true });
      });
      const win = iframe.contentWindow;
      for (let i = 0; i < 50; i += 1) {
        if (win.customElements.get('mdw-dialog')) break;
        // eslint-disable-next-line no-await-in-loop
        await new Promise((resolve) => { setTimeout(resolve, 20); });
      }
      const dlg = iframe.contentDocument.getElementById('dlg');
      const form = dlg.querySelector('form');
      dlg.useHistory = false;
      dlg.showModal();
      assert.closeTo(dlg.refs.dialog.getBoundingClientRect().width, 620, 1);
      assert.closeTo(form.getBoundingClientRect().width, 572, 1);
      dlg.close();
    } finally {
      iframe.remove();
    }
  });
});
