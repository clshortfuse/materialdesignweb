import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import '../../components/Page.js';
import '../../components/Pane.js';
import '../../components/Root.js';
import '../../components/SideSheet.js';
import { html } from '../utils.js';

beforeEach(() => document.body.replaceChildren());

describe('mdw-root', () => {
  it('renders docked inline-end side sheets in slot="end" beside main content without horizontal overflow', async () => {
    const root = html`
      <mdw-root style="width:700px">
        <mdw-page>
          <mdw-pane id="main">Main</mdw-pane>
        </mdw-page>
        <mdw-side-sheet id="sheet" slot="end" inline-end fixed open style="width:260px">End</mdw-side-sheet>
      </mdw-root>
    `;
    const sheet = root.querySelector('#sheet');
    // Allow WebKit adoptedStyleSheets and ResizeObserver to settle on first layout frame
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const mainRect = root.querySelector('#main').getBoundingClientRect();
    const sheetRect = sheet.getBoundingClientRect();

    assert.closeTo(sheetRect.width, 260, 0.5);
    assert.closeTo(mainRect.width, 700 - 260, 0.5);
    assert.closeTo(sheetRect.left, mainRect.right, 0.5);

    sheet.open = false;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await Promise.all(sheet.getAnimations().map((animation) => animation.finished));
    assert.closeTo(root.querySelector('#main').getBoundingClientRect().width, 700, 1);
    assert.isAtMost(document.documentElement.scrollWidth, window.innerWidth + 1);
  });

  it('keeps slot="end" collapsed to 0px when empty', () => {
    const root = html`
      <mdw-root style="width:800px">
        <mdw-page><mdw-pane id="main">Main</mdw-pane></mdw-page>
      </mdw-root>
    `;
    assert.closeTo(root.querySelector('#main').getBoundingClientRect().width, 800, 0.5);
  });

  it('preserves position:sticky on top app bars and fixed start/end side sheets during window scroll', async () => {
    const root = html`
      <mdw-root style="width:760px">
        <mdw-side-sheet id="start-sheet" slot="start" fixed open style="width:120px">Start</mdw-side-sheet>
        <mdw-page>
          <mdw-pane id="main">
            <div id="sticky-bar" style="position:sticky;top:0;height:56px">Bar</div>
            <div style="height:2000px">Tall content</div>
          </mdw-pane>
        </mdw-page>
        <mdw-side-sheet id="end-sheet" slot="end" inline-end fixed open style="width:160px">End</mdw-side-sheet>
      </mdw-root>
    `;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    assert.closeTo(root.querySelector('#main').getBoundingClientRect().width, 760 - 120 - 160, 0.5);

    window.scrollTo(0, 400);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    assert.closeTo(root.querySelector('#sticky-bar').getBoundingClientRect().top, 0, 1);
    assert.closeTo(root.querySelector('#start-sheet').getBoundingClientRect().top, 0, 1);
    assert.closeTo(root.querySelector('#end-sheet').getBoundingClientRect().top, 0, 1);
    window.scrollTo(0, 0);
  });

  it('aligns default shell and floating container breakpoints to Material 3 (600px / 1200px)', async () => {
    const iframe = document.createElement('iframe');
    iframe.style.width = '599px';
    iframe.style.height = '600px';
    iframe.style.border = '0';
    iframe.srcdoc = `
      <!DOCTYPE html>
      <html>
        <head>
          <base href="${window.location.origin}/">
          <script type="module">
            import '/loaders/theme.js';
            import '/components/NavBar.js';
            import '/components/NavRail.js';
            import '/components/NavDrawer.js';
            import '/components/FabContainer.js';
            import '/components/SnackbarContainer.js';
          </script>
        </head>
        <body>
          <mdw-nav-bar id="bar"></mdw-nav-bar>
          <mdw-nav-rail id="rail"></mdw-nav-rail>
          <mdw-nav-drawer id="drawer"></mdw-nav-drawer>
          <mdw-fab-container id="fab"></mdw-fab-container>
          <mdw-fab-container id="fab-keep" hide-breakpoint="0"></mdw-fab-container>
          <mdw-snackbar-container id="snack"></mdw-snackbar-container>
        </body>
      </html>
    `;
    document.body.append(iframe);

    await new Promise((resolve) => {
      iframe.addEventListener('load', resolve, { once: true });
    });
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;
    const tags = ['mdw-nav-bar', 'mdw-nav-rail', 'mdw-nav-drawer', 'mdw-fab-container', 'mdw-snackbar-container'];
    for (let i = 0; i < 100; i += 1) {
      if (tags.every((tag) => win.customElements.get(tag))) break;
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => { setTimeout(resolve, 20); });
    }
    assert.isTrue(tags.every((tag) => Boolean(win.customElements.get(tag))));

    const bar = doc.getElementById('bar');
    const rail = doc.getElementById('rail');
    const drawer = doc.getElementById('drawer');
    const fab = doc.getElementById('fab');
    const fabKeep = doc.getElementById('fab-keep');
    const snack = doc.getElementById('snack');

    const setWidth = async (px) => {
      iframe.style.width = `${px}px`;
      await new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      });
      win.dispatchEvent(new Event('resize'));
      await new Promise((resolve) => { requestAnimationFrame(resolve); });
    };

    await setWidth(599);
    assert.isTrue(bar.open, '599 bar.open');
    assert.isFalse(rail.open, '599 rail.open');
    assert.isFalse(rail.fixed, '599 rail.fixed');
    assert.isFalse(rail.expanded, '599 rail.expanded');
    assert.isFalse(drawer.open, '599 drawer.open');
    assert.isFalse(drawer.fixed, '599 drawer.fixed');
    assert.notEqual(win.getComputedStyle(fab).display, 'none', '599 fab display');
    assert.equal(win.getComputedStyle(fabKeep).marginTop, '16px', '599 fab margin');
    assert.equal(win.getComputedStyle(snack).marginTop, '16px', '599 snack margin');
    assert.equal(win.getComputedStyle(snack).justifyContent, 'center', '599 snack justify');

    await setWidth(600);
    assert.isFalse(bar.open, '600 bar.open');
    assert.isTrue(rail.open, '600 rail.open');
    assert.isTrue(rail.fixed, '600 rail.fixed');
    assert.isFalse(rail.expanded, '600 rail.expanded');
    assert.isFalse(drawer.open, '600 drawer.open');
    assert.isFalse(drawer.fixed, '600 drawer.fixed');
    assert.equal(win.getComputedStyle(fab).display, 'none', '600 fab display');
    assert.equal(win.getComputedStyle(fabKeep).marginTop, '24px', '600 fab margin');
    assert.equal(win.getComputedStyle(snack).marginTop, '24px', '600 snack margin');

    await setWidth(1199);
    assert.isFalse(bar.open, '1199 bar.open');
    assert.isTrue(rail.open, '1199 rail.open');
    assert.isTrue(rail.fixed, '1199 rail.fixed');
    assert.isFalse(rail.expanded, '1199 rail.expanded');
    assert.isFalse(drawer.open, '1199 drawer.open');
    assert.isFalse(drawer.fixed, '1199 drawer.fixed');

    await setWidth(1200);
    assert.isFalse(bar.open, '1200 bar.open');
    assert.isTrue(rail.open, '1200 rail.open');
    assert.isTrue(rail.fixed, '1200 rail.fixed');
    assert.isTrue(rail.expanded, '1200 rail.expanded');
    assert.isTrue(drawer.open, '1200 drawer.open');
    assert.isTrue(drawer.fixed, '1200 drawer.fixed');
    assert.equal(win.getComputedStyle(snack).justifyContent, 'flex-start', '1200 snack justify');
  });
});
