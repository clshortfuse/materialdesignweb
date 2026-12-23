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
});
