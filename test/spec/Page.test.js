import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import '../../components/Page.js';
import '../../components/Pane.js';
import { html } from '../utils.js';

beforeEach(() => document.body.replaceChildren());

describe('mdw-page and mdw-pane', () => {
  it('renders single pane by default and hides slot="two"', () => {
    const page = html`
      <mdw-page style="width:960px">
        <mdw-pane id="primary">Primary</mdw-pane>
        <mdw-pane id="secondary" slot="two">Secondary</mdw-pane>
      </mdw-page>
    `;
    assert.isAbove(page.querySelector('#primary').getBoundingClientRect().width, 900);
    assert.equal(page.querySelector('#secondary').getBoundingClientRect().width, 0);
  });

  it('list-detail shows 1 pane below 840px and toggles with pane-two-active', () => {
    const page = html`
      <mdw-page layout="list-detail" style="width:700px">
        <mdw-pane id="list">List</mdw-pane>
        <mdw-pane id="detail" slot="two">Detail</mdw-pane>
      </mdw-page>
    `;
    const list = page.querySelector('#list');
    const detail = page.querySelector('#detail');
    assert.closeTo(list.getBoundingClientRect().width, 700, 0.5);
    assert.equal(detail.getBoundingClientRect().width, 0);

    page.paneTwoActive = true;
    assert.equal(list.getBoundingClientRect().width, 0);
    assert.closeTo(detail.getBoundingClientRect().width, 700, 0.5);
  });

  it('list-detail uses 360px fixed list at Expanded (840–1199px) and 412px at Large (1200px+) with 24px spacer', () => {
    const expanded = html`
      <mdw-page layout="list-detail" style="width:960px">
        <mdw-pane id="list">List</mdw-pane>
        <mdw-pane id="detail" slot="two">Detail</mdw-pane>
      </mdw-page>
    `;
    const expList = expanded.querySelector('#list').getBoundingClientRect();
    const expDetail = expanded.querySelector('#detail').getBoundingClientRect();
    assert.closeTo(expList.width, 360, 0.5);
    assert.closeTo(expDetail.left - expList.right, 24, 0.5);
    assert.closeTo(expDetail.width, 960 - 360 - 24, 0.5);

    const large = html`
      <mdw-page layout="list-detail" style="width:1280px">
        <mdw-pane id="list">List</mdw-pane>
        <mdw-pane id="detail" slot="two">Detail</mdw-pane>
      </mdw-page>
    `;
    const lrgList = large.querySelector('#list').getBoundingClientRect();
    const lrgDetail = large.querySelector('#detail').getBoundingClientRect();
    assert.closeTo(lrgList.width, 412, 0.5);
    assert.closeTo(lrgDetail.left - lrgList.right, 24, 0.5);
    assert.closeTo(lrgDetail.width, 1280 - 412 - 24, 0.5);
  });

  it('supporting-pane stacks below at Compact/Medium and moves to side (360/412px) at Expanded/Large', () => {
    const medium = html`
      <mdw-page layout="supporting-pane" style="width:700px">
        <mdw-pane id="primary" style="height:200px">Primary</mdw-pane>
        <mdw-pane id="supporting" slot="two" style="height:120px">Supporting</mdw-pane>
      </mdw-page>
    `;
    const medPrimary = medium.querySelector('#primary').getBoundingClientRect();
    const medSupporting = medium.querySelector('#supporting').getBoundingClientRect();
    assert.closeTo(medPrimary.width, 700, 0.5);
    assert.closeTo(medSupporting.width, 700, 0.5);
    assert.closeTo(medSupporting.top - medPrimary.bottom, 24, 0.5);

    const expanded = html`
      <mdw-page layout="supporting-pane" style="width:960px">
        <mdw-pane id="primary">Primary</mdw-pane>
        <mdw-pane id="supporting" slot="two">Supporting</mdw-pane>
      </mdw-page>
    `;
    const expPrimary = expanded.querySelector('#primary').getBoundingClientRect();
    const expSupporting = expanded.querySelector('#supporting').getBoundingClientRect();
    assert.closeTo(expSupporting.width, 360, 0.5);
    assert.closeTo(expSupporting.left - expPrimary.right, 24, 0.5);
    assert.closeTo(expPrimary.width, 960 - 360 - 24, 0.5);

    const large = html`
      <mdw-page layout="supporting-pane" style="width:1280px">
        <mdw-pane id="primary">Primary</mdw-pane>
        <mdw-pane id="supporting" slot="two">Supporting</mdw-pane>
      </mdw-page>
    `;
    const lrgPrimary = large.querySelector('#primary').getBoundingClientRect();
    const lrgSupporting = large.querySelector('#supporting').getBoundingClientRect();
    assert.closeTo(lrgSupporting.width, 412, 0.5);
    assert.closeTo(lrgSupporting.left - lrgPrimary.right, 24, 0.5);
    assert.closeTo(lrgPrimary.width, 1280 - 412 - 24, 0.5);
  });

  it('split shows 1 pane at Compact (<600px) and 50/50 panes with 24px spacer at Medium+ (>=600px)', () => {
    const compact = html`
      <mdw-page layout="split" style="width:400px">
        <mdw-pane id="one">One</mdw-pane>
        <mdw-pane id="two" slot="two">Two</mdw-pane>
      </mdw-page>
    `;
    assert.closeTo(compact.querySelector('#one').getBoundingClientRect().width, 400, 0.5);
    assert.equal(compact.querySelector('#two').getBoundingClientRect().width, 0);

    const medium = html`
      <mdw-page layout="split" style="width:700px">
        <mdw-pane id="one">One</mdw-pane>
        <mdw-pane id="two" slot="two">Two</mdw-pane>
      </mdw-page>
    `;
    const one = medium.querySelector('#one').getBoundingClientRect();
    const two = medium.querySelector('#two').getBoundingClientRect();
    assert.closeTo(two.left - one.right, 24, 0.5);
    assert.closeTo(one.width, two.width, 0.5);
    assert.closeTo(one.width, (700 - 24) / 2, 0.5);
  });

  it('supports implicit containment on mdw-pane', () => {
    const page = html`
      <mdw-page style="width:700px">
        <mdw-pane id="explicit">Explicit</mdw-pane>
        <mdw-pane id="implicit" implicit>Implicit</mdw-pane>
      </mdw-page>
    `;
    assert.notEqual(getComputedStyle(page.querySelector('#explicit')).backgroundColor, 'rgba(0, 0, 0, 0)');
    assert.equal(getComputedStyle(page.querySelector('#implicit')).backgroundColor, 'rgba(0, 0, 0, 0)');
  });

  describe('resizable drag handle', () => {
    it('renders drag handle in the 24px spacer, shrinks smoothly during drag, and snaps to 360/412/50% or either-side collapse on release', () => {
      const page = html`
        <mdw-page layout="list-detail" resizable style="width:1000px;height:400px">
          <mdw-pane id="list">List</mdw-pane>
          <mdw-pane id="detail" slot="two">Detail</mdw-pane>
        </mdw-page>
      `;
      const { handle } = page.refs;
      const handleRect = handle.getBoundingClientRect();
      assert.equal(handle.getAttribute('role'), 'separator');
      assert.closeTo(handleRect.width, 24, 0.5);

      let changes = 0;
      page.addEventListener('change', () => { changes += 1; });

      // Drag from 360px near 412px (+44px -> 404px -> snaps to 412px on release)
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, isPrimary: true, button: 0, clientX: 372, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, isPrimary: true, clientX: 416, bubbles: true }));
      assert.closeTo(page.querySelector('#list').getBoundingClientRect().width, 404, 0.5);
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, isPrimary: true, clientX: 416, bubbles: true }));
      assert.equal(page._paneWidth, 412);
      assert.equal(changes, 1);

      // Drag near 50% ((1000 - 24)/2 = 488px; drag +70px -> 482px -> snaps to 488px)
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 2, isPrimary: true, button: 0, clientX: 424, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 2, isPrimary: true, clientX: 494, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 2, isPrimary: true, clientX: 494, bubbles: true }));
      assert.equal(page._paneWidth, 488);

      // Drag below collapse threshold (<160px): shrinks smoothly during drag, collapses start pane on release
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 3, isPrimary: true, button: 0, clientX: 500, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 3, isPrimary: true, clientX: 120, bubbles: true }));
      assert.isNull(page.paneCollapsed);
      assert.equal(page._paneWidth, 108);
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 3, isPrimary: true, clientX: 120, bubbles: true }));
      assert.equal(page.paneCollapsed, 'start');
      assert.equal(page._paneWidth, 488);
      assert.equal(page.querySelector('#list').getBoundingClientRect().width, 0);
      assert.closeTo(page.querySelector('#detail').getBoundingClientRect().width, 1000 - 24, 0.5);

      // Tap restores pre-collapse width, then dragging far right collapses trailing pane ('end')
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 4, isPrimary: true, button: 0, clientX: 12, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 4, isPrimary: true, clientX: 12, bubbles: true }));
      assert.isNull(page.paneCollapsed);
      assert.equal(page._paneWidth, 488);

      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 5, isPrimary: true, button: 0, clientX: 500, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 5, isPrimary: true, clientX: 900, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 5, isPrimary: true, clientX: 900, bubbles: true }));
      assert.equal(page.paneCollapsed, 'end');
      assert.equal(page.querySelector('#detail').getBoundingClientRect().width, 0);
      assert.closeTo(page.querySelector('#list').getBoundingClientRect().width, 1000 - 24, 0.5);
    });

    it('toggles collapse on handle tap and Enter/Space, and resizes with Arrow keys', () => {
      const page = html`
        <mdw-page layout="supporting-pane" resizable style="width:1000px;height:400px">
          <mdw-pane id="primary">Primary</mdw-pane>
          <mdw-pane id="supporting" slot="two">Supporting</mdw-pane>
        </mdw-page>
      `;
      const { handle } = page.refs;
      assert.closeTo(page.querySelector('#supporting').getBoundingClientRect().width, 360, 0.5);

      // Tap (no drag movement) collapses the supporting pane
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, isPrimary: true, button: 0, clientX: 628, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, isPrimary: true, clientX: 628, bubbles: true }));
      assert.equal(page.paneCollapsed, 'end');
      assert.equal(page.querySelector('#supporting').getBoundingClientRect().width, 0);

      // Space restores the supporting pane
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      assert.isNull(page.paneCollapsed);
      assert.closeTo(page.querySelector('#supporting').getBoundingClientRect().width, 360, 0.5);

      // ArrowLeft in LTR grows trailing supporting pane by 24px (360 -> 384)
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      assert.equal(page._paneWidth, 384);

      // Shift+ArrowRight shrinks trailing supporting pane by 48px (384 -> 336)
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }));
      assert.equal(page._paneWidth, 336);
    });

    it('supports resizable split-pane collapse in either direction and persistence across breakpoint changes', () => {
      const page = html`
        <mdw-page layout="split" resizable style="width:900px;height:400px">
          <mdw-pane id="one">One</mdw-pane>
          <mdw-pane id="two" slot="two">Two</mdw-pane>
        </mdw-page>
      `;
      const { handle } = page.refs;
      assert.closeTo(page.querySelector('#one').getBoundingClientRect().width, (900 - 24) / 2, 0.5);

      // Drag left collapses start pane (#one) and expands #two to 100%
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, isPrimary: true, button: 0, clientX: 450, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, isPrimary: true, clientX: 80, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, isPrimary: true, clientX: 80, bubbles: true }));
      assert.equal(page.paneCollapsed, 'start');
      assert.equal(page.querySelector('#one').getBoundingClientRect().width, 0);
      assert.closeTo(page.querySelector('#two').getBoundingClientRect().width, 900 - 24, 0.5);

      // Enter restores 50/50, Enter again collapses trailing pane (#two) and persists across Large breakpoint
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      assert.isNull(page.paneCollapsed);
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      assert.equal(page.paneCollapsed, 'end');
      assert.equal(page.querySelector('#two').getBoundingClientRect().width, 0);

      page.style.width = '1280px';
      assert.equal(page.paneCollapsed, 'end');
      assert.closeTo(page.querySelector('#one').getBoundingClientRect().width, 1280 - 24, 0.5);
    });

    it('handles touch stress cases: multi-touch rejection, tap slop, pointercancel rollback, out-of-bounds, RTL, and disconnect cleanup', () => {
      const page = html`
        <mdw-page layout="list-detail" resizable style="width:1000px;height:400px">
          <mdw-pane id="list">List</mdw-pane>
          <mdw-pane id="detail" slot="two"><button id="corner-btn" style="margin:0;width:40px;height:40px">Back</button></mdw-pane>
        </mdw-page>
      `;
      const { handle } = page.refs;

      // 1. Touch target does not intercept taps near top corner of detail pane
      const btnRect = page.querySelector('#corner-btn').getBoundingClientRect();
      assert.equal(document.elementFromPoint(btnRect.left + 4, btnRect.top + 4), page.querySelector('#corner-btn'));

      // 2. Touch tap with 6px finger wiggle (<8px touch slop) toggles collapse cleanly
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 10, pointerType: 'touch', isPrimary: true, button: 0, clientX: 372, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 10, pointerType: 'touch', isPrimary: true, clientX: 378, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 10, pointerType: 'touch', isPrimary: true, clientX: 378, bubbles: true }));
      assert.equal(page.paneCollapsed, 'start');

      // 3. Pulling open from collapsed edge with touch, then second finger arrives mid-drag and is ignored
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 11, pointerType: 'touch', isPrimary: true, button: 0, clientX: 12, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 11, pointerType: 'touch', isPrimary: true, clientX: 416, bubbles: true }));
      // Secondary finger touches handle and moves wildly — must be ignored
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 12, pointerType: 'touch', isPrimary: false, button: 0, clientX: 900, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 12, pointerType: 'touch', isPrimary: false, clientX: 50, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 12, pointerType: 'touch', isPrimary: false, clientX: 50, bubbles: true }));
      assert.isTrue(page._dragging);
      assert.equal(page._dragPointerId, 11);
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 11, pointerType: 'touch', isPrimary: true, clientX: 416, bubbles: true }));
      assert.isFalse(page._dragging);
      assert.isNull(page.paneCollapsed);
      assert.equal(page._paneWidth, 412);

      // 4. Touch drag out-of-bounds (-500px and +2000px) followed by pointercancel restores pre-drag state
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 13, pointerType: 'touch', isPrimary: true, button: 0, clientX: 424, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 13, pointerType: 'touch', isPrimary: true, clientX: -500, bubbles: true }));
      assert.equal(page._paneWidth, 0);
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 13, pointerType: 'touch', isPrimary: true, clientX: 2000, bubbles: true }));
      assert.equal(page._paneWidth, 1000 - 24);
      handle.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 13, pointerType: 'touch', isPrimary: true, bubbles: true }));
      assert.isFalse(page._dragging);
      assert.isNull(page.paneCollapsed);
      assert.equal(page._paneWidth, 412);

      // 5. RTL touch drag: dragging LEFT in RTL grows the leading list pane
      page.dir = 'rtl';
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 14, pointerType: 'touch', isPrimary: true, button: 0, clientX: 576, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 14, pointerType: 'touch', isPrimary: true, clientX: 500, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 14, pointerType: 'touch', isPrimary: true, clientX: 500, bubbles: true }));
      assert.equal(page._paneWidth, 488);

      // 6. Disconnect mid-drag cleans up dragging state
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 15, pointerType: 'touch', isPrimary: true, button: 0, clientX: 500, bubbles: true }));
      assert.isTrue(page._dragging);
      page.remove();
      assert.isFalse(page._dragging);
      assert.isNull(page._dragPointerId);
    });

    it('clamps custom pane width when container narrows and resets stale width on layout change', () => {
      const page = html`
        <mdw-page layout="list-detail" resizable style="width:1000px;height:400px">
          <mdw-pane id="list">List</mdw-pane>
          <mdw-pane id="detail" slot="two">Detail</mdw-pane>
        </mdw-page>
      `;
      const { handle, layout } = page.refs;
      const list = page.querySelector('#list');
      const detail = page.querySelector('#detail');

      // Drag from 360px to 650px (+290px, outside snap thresholds)
      handle.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, isPrimary: true, button: 0, clientX: 372, bubbles: true }));
      handle.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, isPrimary: true, clientX: 662, bubbles: true }));
      assert.closeTo(list.getBoundingClientRect().width, 650, 0.5);
      handle.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, isPrimary: true, clientX: 662, bubbles: true }));
      assert.equal(page._paneWidth, 650);
      assert.closeTo(list.getBoundingClientRect().width, 650, 0.5);

      // Narrow host to 840px (availableWidth = 816, maxWidth = 576): sibling keeps >= 240px
      page.style.width = '840px';
      list.getBoundingClientRect();
      layout.getAnimations().forEach((animation) => animation.finish());
      assert.closeTo(list.getBoundingClientRect().width, 576, 0.5);
      assert.closeTo(detail.getBoundingClientRect().width, 240, 0.5);

      // Subsequent ArrowLeft steps from clamped width (576 -> 552), not stale 650
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      assert.equal(page._paneWidth, 552);
      list.getBoundingClientRect();
      layout.getAnimations().forEach((animation) => animation.finish());
      assert.closeTo(list.getBoundingClientRect().width, 552, 0.5);

      // Switching layout clears stale resized width
      page.layout = 'supporting-pane';
      assert.isNull(page._paneWidth);
      assert.equal(layout.style.getPropertyValue('--mdw-page__pane-width'), '');
    });
  });

  it('does not hide primary pane when pane-two-active is set and container enters multi-pane', () => {
    const listDetail = html`
      <mdw-page layout="list-detail" pane-two-active style="width:700px">
        <mdw-pane id="list">List</mdw-pane>
        <mdw-pane id="detail" slot="two">Detail</mdw-pane>
      </mdw-page>
    `;
    const list = listDetail.querySelector('#list');
    const detail = listDetail.querySelector('#detail');
    assert.equal(list.getBoundingClientRect().width, 0);
    assert.closeTo(detail.getBoundingClientRect().width, 700, 0.5);

    listDetail.style.width = '960px';
    assert.closeTo(list.getBoundingClientRect().width, 360, 0.5);
    assert.closeTo(detail.getBoundingClientRect().width, 960 - 360 - 24, 0.5);

    const split = html`
      <mdw-page layout="split" pane-two-active style="width:400px">
        <mdw-pane id="one">One</mdw-pane>
        <mdw-pane id="two" slot="two">Two</mdw-pane>
      </mdw-page>
    `;
    const one = split.querySelector('#one');
    const two = split.querySelector('#two');
    assert.equal(one.getBoundingClientRect().width, 0);
    assert.closeTo(two.getBoundingClientRect().width, 400, 0.5);

    split.style.width = '700px';
    assert.closeTo(one.getBoundingClientRect().width, (700 - 24) / 2, 0.5);
    assert.closeTo(two.getBoundingClientRect().width, (700 - 24) / 2, 0.5);
  });

  it('supports legacy pane-two mode with default 840px and custom breakpoints without hiding primary pane', async () => {
    const defaultLegacy = html`
      <mdw-page pane-two="fixed" pane-two-active style="width:700px;height:300px">
        <mdw-pane id="one">One</mdw-pane>
        <mdw-pane id="two" slot="two">Two</mdw-pane>
      </mdw-page>
    `;
    assert.equal(defaultLegacy.querySelector('#one').getBoundingClientRect().width, 0);
    assert.closeTo(defaultLegacy.querySelector('#two').getBoundingClientRect().width, 700, 0.5);

    defaultLegacy.style.width = '960px';
    assert.closeTo(defaultLegacy.querySelector('#one').getBoundingClientRect().width, 960 - 360 - 24, 0.5);
    assert.closeTo(defaultLegacy.querySelector('#two').getBoundingClientRect().width, 360, 0.5);
    assert.equal(getComputedStyle(defaultLegacy.refs.two).position, 'sticky');

    const customLegacy = html`
      <mdw-page pane-two="fixed" pane-two-breakpoint="720" pane-two-active style="width:600px;height:300px">
        <mdw-pane id="one">One</mdw-pane>
        <mdw-pane id="two" slot="two">Two</mdw-pane>
      </mdw-page>
    `;
    const waitFrames = () => new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
    await waitFrames();
    assert.equal(customLegacy.querySelector('#one').getBoundingClientRect().width, 0);
    assert.closeTo(customLegacy.querySelector('#two').getBoundingClientRect().width, 600, 0.5);

    customLegacy.style.width = '760px';
    await waitFrames();
    assert.closeTo(customLegacy.querySelector('#one').getBoundingClientRect().width, 760 - 360 - 24, 0.5);
    assert.closeTo(customLegacy.querySelector('#two').getBoundingClientRect().width, 360, 0.5);
    assert.equal(getComputedStyle(customLegacy.refs.two).position, 'sticky');
  });

  it('keeps slotted secondary pane at full content height while sticky slot scrolls', () => {
    const page = html`
      <mdw-page layout="list-detail" style="width:960px">
        <mdw-pane id="list" style="height:1200px">List</mdw-pane>
        <mdw-pane id="detail" slot="two">
          <div style="height:1200px">Tall detail content</div>
        </mdw-pane>
      </mdw-page>
    `;
    const detail = page.querySelector('#detail');
    const twoSlot = page.refs.two;
    assert.isAtLeast(detail.getBoundingClientRect().height, 1200);
    assert.isAtLeast(twoSlot.scrollHeight, 1200);
    assert.isAtMost(twoSlot.getBoundingClientRect().height, window.innerHeight + 0.5);
    assert.equal(getComputedStyle(twoSlot).overflowY, 'auto');
  });

  it('reflects multi-pane and dispatches multipanechange across 839px/840px for list-detail', async () => {
    const waitFrames = () => new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const page = html`
      <mdw-page layout="list-detail" style="width:700px">
        <mdw-pane id="list">List</mdw-pane>
        <mdw-pane id="detail" slot="two">Detail</mdw-pane>
      </mdw-page>
    `;
    let changes = 0;
    page.addEventListener('multipanechange', () => { changes += 1; });

    await waitFrames();
    assert.isFalse(page.multiPane);
    assert.isFalse(page.hasAttribute('multi-pane'));

    page.style.width = '839px';
    await waitFrames();
    assert.isFalse(page.multiPane);
    assert.equal(changes, 0);

    page.style.width = '840px';
    await waitFrames();
    assert.isTrue(page.multiPane);
    assert.isTrue(page.hasAttribute('multi-pane'));
    assert.equal(changes, 1);

    page.style.width = '1000px';
    await waitFrames();
    assert.isTrue(page.multiPane);
    assert.equal(changes, 1);

    page.style.width = '700px';
    await waitFrames();
    assert.isFalse(page.multiPane);
    assert.isFalse(page.hasAttribute('multi-pane'));
    assert.equal(changes, 2);

    page.style.width = '960px';
    await waitFrames();
    assert.isTrue(page.multiPane);

    page.layout = 'single';
    await waitFrames();
    assert.isFalse(page.multiPane);
    assert.isFalse(page._resizeObserverEnabled);
  });

  it('reflects multi-pane at 600px for split and custom pane-two-breakpoint for legacy pages', async () => {
    const waitFrames = () => new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const split = html`
      <mdw-page layout="split" style="width:599px">
        <mdw-pane>One</mdw-pane>
        <mdw-pane slot="two">Two</mdw-pane>
      </mdw-page>
    `;
    let splitChanges = 0;
    split.addEventListener('multipanechange', () => { splitChanges += 1; });

    await waitFrames();
    assert.isFalse(split.multiPane);

    split.style.width = '600px';
    await waitFrames();
    assert.isTrue(split.multiPane);
    assert.equal(splitChanges, 1);

    const legacy = html`
      <mdw-page pane-two="fixed" pane-two-breakpoint="700" style="width:699px">
        <mdw-pane>One</mdw-pane>
        <mdw-pane slot="two">Two</mdw-pane>
      </mdw-page>
    `;
    let legacyChanges = 0;
    legacy.addEventListener('multipanechange', () => { legacyChanges += 1; });

    await waitFrames();
    assert.isFalse(legacy.multiPane);

    legacy.style.width = '700px';
    await waitFrames();
    assert.isTrue(legacy.multiPane);
    assert.equal(legacyChanges, 1);
  });

  it('supports light-DOM styling via reflected multi-pane attribute', async () => {
    const waitFrames = () => new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const style = document.createElement('style');
    style.textContent = '#back-probe { display: none; } mdw-page:not([multi-pane]) #back-probe { display: flex; }';
    const page = html`
      <mdw-page layout="list-detail" style="width:700px">
        <mdw-pane slot="two"><span id="back-probe">Back</span></mdw-pane>
      </mdw-page>
    `;
    document.body.append(style);

    await waitFrames();
    assert.equal(getComputedStyle(page.querySelector('#back-probe')).display, 'flex');

    page.style.width = '900px';
    await waitFrames();
    assert.equal(getComputedStyle(page.querySelector('#back-probe')).display, 'none');
  });
});
