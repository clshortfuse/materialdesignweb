import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import '../../components/Fab.js';
import '../../components/IconButton.js';
import '../../components/NavDrawerSection.js';
import '../../components/NavRail.js';
import '../../components/NavRailItem.js';
import { html } from '../utils.js';

const nextFrame = () => new Promise((resolve) => {
  requestAnimationFrame(() => requestAnimationFrame(resolve));
});

beforeEach(() => document.body.replaceChildren());

describe('mdw-nav-rail', () => {
  it('defaults to M3 Expressive 96px collapsed width and vertical item layout', async () => {
    const rail = html`
      <mdw-nav-rail fixed-breakpoint="0" auto-open="0" auto-expand="-1" style="min-block-size:400px;max-block-size:400px">
        <mdw-nav-rail-item id="item" icon="inbox" active>Inbox</mdw-nav-rail-item>
      </mdw-nav-rail>
    `;
    await nextFrame();

    assert.equal(rail.getBoundingClientRect().width, 96);
    assert.isFalse(rail.expanded);
    const item = rail.querySelector('#item');
    assert.isFalse(item.hasAttribute('expanded'));
    assert.equal(getComputedStyle(item).gridAutoFlow, 'row');
    assert.equal(getComputedStyle(item.refs.slot).display, 'contents');
  });

  it('expands standard rail to 220px-360px and syncs direct items, sectioned items, fab, and dynamic items', async () => {
    const rail = html`
      <mdw-nav-rail fixed-breakpoint="0" auto-open="0" auto-expand="-1" style="min-block-size:400px;max-block-size:400px">
        <mdw-fab id="fab" slot="start" icon="edit">Compose</mdw-fab>
        <mdw-nav-rail-item id="inbox" icon="inbox" active badge="24">Inbox</mdw-nav-rail-item>
        <mdw-nav-drawer-section label="Labels">
          <mdw-nav-rail-item id="work" icon="label">Work</mdw-nav-rail-item>
        </mdw-nav-drawer-section>
      </mdw-nav-rail>
    `;
    await nextFrame();

    const fab = rail.querySelector('#fab');
    const inbox = rail.querySelector('#inbox');
    const work = rail.querySelector('#work');

    rail.expanded = true;
    await nextFrame();
    await Promise.all([
      ...inbox.refs.shape.getAnimations(),
      ...work.refs.shape.getAnimations(),
    ].map((animation) => animation.finished));
    await nextFrame();

    const width = rail.getBoundingClientRect().width;
    assert.isAtLeast(width, 220);
    assert.isAtMost(width, 360);
    assert.isTrue(fab.hasAttribute('extended'));
    assert.isTrue(inbox.hasAttribute('expanded'));
    assert.isTrue(work.hasAttribute('expanded'));

    const itemRect = inbox.getBoundingClientRect();
    const shapeRect = inbox.refs.shape.getBoundingClientRect();
    const anchorRect = inbox.refs.anchor.getBoundingClientRect();
    const badgeRect = inbox.refs.badge.getBoundingClientRect();
    const iconRect = inbox.refs.icon.getBoundingClientRect();
    const slotRect = inbox.refs.slot.getBoundingClientRect();

    // Default M3 Expressive expanded pill hugs icon + label + badge while hit target spans full width
    assert.isBelow(shapeRect.width, itemRect.width);
    assert.approximately(shapeRect.left, itemRect.left, 1);
    assert.approximately(shapeRect.right, badgeRect.right + 16, 1);
    assert.approximately(anchorRect.width, itemRect.width, 1);
    assert.equal(getComputedStyle(inbox.refs.slot).display, 'block');
    assert.isAbove(slotRect.left, iconRect.left);
    assert.isAbove(badgeRect.left, slotRect.left);
    assert.equal(getComputedStyle(inbox.refs.badge).position, 'static');

    const workItemRect = work.getBoundingClientRect();
    const workShapeRect = work.refs.shape.getBoundingClientRect();
    const workSlotRect = work.refs.slot.getBoundingClientRect();
    assert.isBelow(workShapeRect.width, workItemRect.width);
    assert.approximately(workShapeRect.right, workSlotRect.right + 16, 1);

    // full-width stretches expanded indicator pills to fill the rail item width
    rail.fullWidth = true;
    await nextFrame();
    assert.approximately(inbox.refs.shape.getBoundingClientRect().width, inbox.getBoundingClientRect().width, 1);
    assert.approximately(work.refs.shape.getBoundingClientRect().width, work.getBoundingClientRect().width, 1);

    rail.fullWidth = false;
    await nextFrame();
    assert.isBelow(inbox.refs.shape.getBoundingClientRect().width, inbox.getBoundingClientRect().width);
    assert.isBelow(work.refs.shape.getBoundingClientRect().width, work.getBoundingClientRect().width);

    const dynamicItem = document.createElement('mdw-nav-rail-item');
    dynamicItem.setAttribute('icon', 'send');
    dynamicItem.textContent = 'Sent';
    rail.append(dynamicItem);
    await nextFrame();

    assert.isTrue(dynamicItem.hasAttribute('expanded'));

    rail.expanded = false;
    await nextFrame();

    assert.equal(rail.getBoundingClientRect().width, 96);
    assert.isFalse(fab.hasAttribute('extended'));
    assert.isFalse(inbox.hasAttribute('expanded'));
    assert.isFalse(work.hasAttribute('expanded'));
    assert.isFalse(dynamicItem.hasAttribute('expanded'));
  });

  it('overlays modal expanded rail without shifting siblings and collapses on scrim click, Escape, and disconnect', async () => {
    const wrapper = html`
      <div style="display:flex;inline-size:800px;block-size:400px">
        <mdw-nav-rail id="rail" modal fixed-breakpoint="0" auto-open="0" auto-expand="-1" style="min-block-size:400px;max-block-size:400px">
          <mdw-nav-rail-item icon="inbox" active>Inbox</mdw-nav-rail-item>
        </mdw-nav-rail>
        <main id="content" style="flex:1">Content</main>
      </div>
    `;
    await nextFrame();

    const rail = wrapper.querySelector('#rail');
    const content = wrapper.querySelector('#content');
    const initialContentLeft = content.getBoundingClientRect().left;

    rail.expanded = true;
    await nextFrame();

    assert.equal(rail.getBoundingClientRect().width, 96);
    assert.equal(content.getBoundingClientRect().left, initialContentLeft);
    const panel = rail.refs.panel;
    const panelRect = panel.getBoundingClientRect();
    assert.isAtLeast(panelRect.width, 220);
    assert.isAtMost(panelRect.width, 360);
    assert.equal(getComputedStyle(panel).position, 'absolute');
    assert.equal(getComputedStyle(panel).borderEndEndRadius, '16px');
    assert.isNotNull(rail._scrim);
    assert.isTrue(rail._scrim.isConnected);
    assert.isFalse(rail._scrim.hidden);

    // Scrim click collapses expanded while keeping rail open
    rail._scrim.click();
    await nextFrame();

    assert.isFalse(rail.expanded);
    assert.isTrue(rail.open);
    assert.isTrue(rail._scrim.hidden);

    // Escape collapses expanded while keeping rail open
    rail.expanded = true;
    await nextFrame();
    assert.isFalse(rail._scrim.hidden);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextFrame();

    assert.isFalse(rail.expanded);
    assert.isTrue(rail.open);
    assert.isTrue(rail._scrim.hidden);

    // Disconnect removes scrim and keydown listener
    rail.expanded = true;
    await nextFrame();
    const scrim = rail._scrim;
    assert.isTrue(scrim.isConnected);

    rail.remove();
    assert.isFalse(scrim.isConnected);
    // Firing Escape after disconnect does not change expanded
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    assert.isTrue(rail.expanded);
  });

  it('auto-expands by default at 1200px while supporting legacy auto-close="1200"', async () => {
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
            import '/components/NavRail.js';
            import '/components/NavRailItem.js';
          </script>
        </head>
        <body>
          <mdw-nav-rail id="rail">
            <mdw-nav-rail-item icon="inbox" active>Inbox</mdw-nav-rail-item>
          </mdw-nav-rail>
          <mdw-nav-rail id="legacy" auto-close="1200">
            <mdw-nav-rail-item icon="inbox" active>Inbox</mdw-nav-rail-item>
          </mdw-nav-rail>
        </body>
      </html>
    `;
    document.body.append(iframe);

    try {
      await new Promise((resolve) => {
        iframe.addEventListener('load', resolve, { once: true });
      });
      const win = iframe.contentWindow;
      const doc = iframe.contentDocument;
      for (let i = 0; i < 100; i += 1) {
        if (win.customElements.get('mdw-nav-rail') && win.customElements.get('mdw-nav-rail-item')) break;
        // eslint-disable-next-line no-await-in-loop
        await new Promise((resolve) => { setTimeout(resolve, 20); });
      }
      const rail = doc.getElementById('rail');
      const legacy = doc.getElementById('legacy');

      const setWidth = async (px) => {
        iframe.style.width = `${px}px`;
        await new Promise((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(resolve));
        });
        win.dispatchEvent(new Event('resize'));
        await new Promise((resolve) => { requestAnimationFrame(resolve); });
      };

      await setWidth(599);
      assert.isFalse(rail.open, '599 open');
      assert.isFalse(rail.expanded, '599 expanded');
      assert.isFalse(legacy.open, '599 legacy open');

      await setWidth(600);
      assert.isTrue(rail.open, '600 open');
      assert.isFalse(rail.expanded, '600 expanded');
      assert.isTrue(legacy.open, '600 legacy open');

      await setWidth(1199);
      assert.isTrue(rail.open, '1199 open');
      assert.isFalse(rail.expanded, '1199 expanded');
      assert.isTrue(legacy.open, '1199 legacy open');

      await setWidth(1200);
      assert.isTrue(rail.open, '1200 open');
      assert.isTrue(rail.expanded, '1200 expanded');
      assert.isFalse(legacy.open, '1200 legacy open');
      assert.isFalse(legacy.expanded, '1200 legacy expanded');

      await setWidth(900);
      assert.isTrue(rail.open, '900 open');
      assert.isFalse(rail.expanded, '900 expanded');
      assert.isTrue(legacy.open, '900 legacy open');
    } finally {
      iframe.remove();
    }
  });
});
