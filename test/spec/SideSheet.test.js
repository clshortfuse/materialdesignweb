import { assert } from '@esm-bundle/chai';

import '../../loaders/theme.js';
import SideSheet from '../../components/SideSheet.js';
import { html, makeFromConstructor, makeFromTagName } from '../utils.js';

beforeEach(() => document.body.replaceChildren());

describe('mdw-side-sheet', () => {
  it('can be created with document.createElement and constructor', () => {
    assert.equal(makeFromTagName('mdw-side-sheet').tagName.toLowerCase(), 'mdw-side-sheet');
    assert.equal(makeFromConstructor(SideSheet).tagName.toLowerCase(), 'mdw-side-sheet');
  });

  it('defaults to modal (fixed=false) and preserves open state when fixedBreakpoint is unset', () => {
    const sheet = html`<mdw-side-sheet open style="width:320px">Content</mdw-side-sheet>`;
    assert.isFalse(sheet.fixed);
    assert.isTrue(sheet.open);
    assert.isNotNull(document.querySelector('mdw-scrim'));

    sheet.remove();
    assert.isNull(document.querySelector('mdw-scrim'));
  });

  it('anchors inline-end side sheets to the right edge in LTR and left edge in RTL', async () => {
    const ltr = html`<mdw-side-sheet inline-end open style="width:320px">Right</mdw-side-sheet>`;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const ltrRect = ltr.getBoundingClientRect();
    assert.closeTo(ltrRect.right, window.innerWidth, 1);
    assert.isTrue(ltr._isSideSheetRtl);
    ltr.open = false;
    assert.equal(ltr._translateX, '100%');

    const rtlWrap = html`<div dir="rtl"><mdw-side-sheet inline-end open style="width:320px">Left</mdw-side-sheet></div>`;
    const rtlSheet = rtlWrap.querySelector('mdw-side-sheet');
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const rtlRect = rtlSheet.getBoundingClientRect();
    assert.closeTo(rtlRect.left, 0, 1);
    assert.isFalse(rtlSheet._isSideSheetRtl);
    rtlSheet.open = false;
    assert.equal(rtlSheet._translateX, '-100%');
  });

  it('switches between modal and fixed based on fixedBreakpoint', () => {
    const sheet = html`<mdw-side-sheet inline-end fixed-breakpoint="9999" style="width:320px">Sheet</mdw-side-sheet>`;
    assert.isFalse(sheet.fixed);

    sheet.fixedBreakpoint = 100;
    assert.isTrue(sheet.fixed);
    assert.isFalse(sheet.open);

    sheet.autoOpen = 100;
    assert.isTrue(sheet.open);
  });

  it('defers breakpoint resize evaluation until connected during in-document upgrade', () => {
    const tag = 'mdw-side-sheet-upgrade-test';
    const el = html`<${tag} fixed-breakpoint="0" auto-open="0" auto-close="-1"></${tag}>`;
    if (!customElements.get(tag)) {
      SideSheet
        .extend()
        .observe({
          fixedBreakpoint: { type: 'float', empty: 100 },
          autoOpen: { type: 'float', empty: 100 },
          autoClose: { type: 'float', empty: 100 },
        })
        .register(tag);
    }

    assert.isTrue(el.fixed);
    assert.isTrue(el.open);
    assert.equal(el.autoOpen, 0);
    assert.equal(el.autoClose, -1);

    el.autoClose = 100;
    assert.isFalse(el.open);

    el.autoClose = -1;
    assert.isTrue(el.open);
  });
});
