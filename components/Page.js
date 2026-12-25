/* https://m3.material.io/foundations/layout/scaffold/panes */

import CustomElement from '../core/CustomElement.js';
import { ELEMENT_STYLE_TYPE } from '../core/customTypes.js';
import { isRtl } from '../core/dom.js';
import DelegatesFocusMixin from '../mixins/DelegatesFocusMixin.js';
import ResizeObserverMixin from '../mixins/ResizeObserverMixin.js';

const MIN_PANE_WIDTH = 240;
const COLLAPSE_THRESHOLD = 160;
const SNAP_THRESHOLD = 24;
const DRAG_THRESHOLD = 4;
const TOUCH_DRAG_THRESHOLD = 8;
const KEY_STEP = 24;
const SNAP_WIDTHS = [360, 412];

/**
 * Snap a dragged pane width to M3 recommended widths (360px, 412px, 50% centered)
 * or clamp within safe bounds.
 * @param {number} width
 * @param {number} availableWidth
 * @return {number}
 */
function snapPaneWidth(width, availableWidth) {
  const maxWidth = Math.max(MIN_PANE_WIDTH, availableWidth - MIN_PANE_WIDTH);
  const clamped = Math.min(maxWidth, Math.max(MIN_PANE_WIDTH, width));
  const half = Math.round(availableWidth / 2);
  const candidates = [...SNAP_WIDTHS, half];
  for (const snap of candidates) {
    if (snap >= MIN_PANE_WIDTH && snap <= maxWidth && Math.abs(clamped - snap) <= SNAP_THRESHOLD) {
      return snap;
    }
  }
  return Math.round(clamped);
}

/**
 * Resolve normalized collapsed edge ('start' | 'end' | null) for a layout.
 * Bare boolean `pane-collapsed` (`""`) collapses the default fixed/secondary pane.
 * @param {string|null} paneCollapsed
 * @param {string|null} layout
 * @return {'start'|'end'|null}
 */
function resolveCollapsedSide(paneCollapsed, layout) {
  if (paneCollapsed == null) return null;
  if (paneCollapsed === 'start' || paneCollapsed === 'end') return paneCollapsed;
  return layout === 'list-detail' ? 'start' : 'end';
}

/**
 * Page is an adaptive layout scaffold managing single- and multi-pane
 * arrangements across Material 3 breakpoints (Compact <600px, Medium 600–839px,
 * Expanded 840–1199px, Large 1200–1599px, Extra-large 1600px+).
 *
 * Use `layout="list-detail"`, `layout="supporting-pane"`, or `layout="split"`
 * with primary content in the default slot and secondary content in `slot="two"`.
 * Add `resizable` to show an interactive drag handle in the 24px pane spacer.
 * @see https://m3.material.io/foundations/layout/scaffold/panes
 */
export default CustomElement
  .extend()
  .mixin(DelegatesFocusMixin)
  .mixin(ResizeObserverMixin)
  .observe({
    /**
     * Canonical pane layout preset:
     * - `null` / `'single'`: single pane (or legacy `paneOne`/`paneTwo` mode)
     * - `'list-detail'`: 1 pane <840px (toggle with `pane-two-active`), fixed (360/412px) + flexible >=840px
     * - `'supporting-pane'`: stacks supporting pane below <840px, flexible + fixed (360/412px) >=840px
     * - `'split'`: 1 pane <600px, 50/50 equal flexible panes >=600px
     */
    layout: {
      /** @type {null|'single'|'list-detail'|'supporting-pane'|'split'} */
      value: null,
    },
    /** Enables an interactive drag handle in the 24px pane spacer for resizing and collapsing panes. */
    resizable: 'boolean',
    /**
     * Collapses a pane when `resizable` is active:
     * - `null`: expanded (multi-pane)
     * - `'start'`: leading pane collapsed, handle docked on start edge
     * - `'end'`: trailing pane collapsed, handle docked on end edge
     * - `''` (bare attribute): collapses the default fixed/secondary pane
     */
    paneCollapsed: {
      /** @type {null|''|'start'|'end'} */
      value: null,
    },
    /** Legacy layout behavior for the first pane: 'fixed' keeps fixed pane width, 'flexible' grows. */
    paneOne: {
      value: /** @type {'fixed'|'flexible'} */ ('flexible'),
    },
    /** Legacy layout behavior for the second pane; null disables legacy multi-pane. */
    paneTwo: {
      value: /** @type {'fixed'|'flexible'|null} */ (null),
    },
    /** In single-pane collapsed views (`list-detail`, `split`, legacy), shows `slot="two"` instead of primary. */
    paneTwoActive: 'boolean',
    /** Optional custom inline-size breakpoint (px) for legacy `paneTwo` multi-pane activation. */
    paneTwoBreakpoint: 'float',
    /** Internally tracked last measured inline size (px) when custom `paneTwoBreakpoint` is used. */
    _lastComputedInlineSize: {
      type: 'float',
      nullable: false,
    },
    /** True while the user is actively dragging the pane handle. */
    _dragging: 'boolean',
    /** Current custom resized pane width in px (null uses breakpoint default). */
    _paneWidth: 'float',
    /** Current accessible percentage (0..100) reflected to the separator handle. */
    _ariaValueNow: {
      type: 'integer',
      value: 50,
    },
  })
  .set({
    /** @type {number|null} */
    _dragPointerId: null,
    _dragStartX: 0,
    _dragStartLeadingWidth: 0,
    _dragAvailableWidth: 0,
    _dragRtlSign: 1,
    _dragMoved: false,
    /** @type {null|''|'start'|'end'} */
    _dragStartedCollapsed: null,
    /** @type {number|null} */
    _preDragPaneWidth: null,
    /** @type {number|null} */
    _resizeFrame: null,
  })
  .observe({
    /** Enable ResizeObserver when a multi-pane-capable layout is configured. */
    _resizeObserverEnabled: {
      type: 'boolean',
      get({ layout, paneTwo }) {
        return Boolean((layout && layout !== 'single') || paneTwo);
      },
    },
    /** True when the page's current inline size meets its multi-pane layout breakpoint. */
    multiPane: {
      type: 'boolean',
      reflect: 'write',
      readonly: true,
      get({ _lastComputedInlineSize, layout, paneTwo, paneTwoBreakpoint }) {
        if (layout === 'split') return _lastComputedInlineSize >= 600;
        if (layout === 'list-detail' || layout === 'supporting-pane') {
          return _lastComputedInlineSize >= 840;
        }
        if (!layout && paneTwo) {
          return _lastComputedInlineSize >= (paneTwoBreakpoint ?? 840);
        }
        return false;
      },
    },
    /** Computed: true when legacy `paneTwo` multi-pane is active via custom breakpoint. */
    _isLegacyCustomMultipane({ _lastComputedInlineSize, paneTwo, paneTwoBreakpoint }) {
      return Boolean(paneTwo && paneTwoBreakpoint != null && _lastComputedInlineSize >= paneTwoBreakpoint);
    },
  })
  .observe({
    /** Computed inline CSS for legacy `pane-one`/`pane-two` mode when `layout` is not set. */
    _styles: {
      ...ELEMENT_STYLE_TYPE,
      get({ layout, paneOne, paneTwo, paneTwoBreakpoint, paneTwoActive, _isLegacyCustomMultipane }) {
        if (layout || !paneTwo) return '';
        const col1 = paneOne === 'fixed' ? 'var(--mdw-page__fixed-width)' : '1fr';
        const col2 = paneTwo === 'fixed' ? 'var(--mdw-page__fixed-width)' : '1fr';
        const multipaneCSS = `#layout{gap:0 var(--mdw-page__spacer);grid-template-columns:${col1} ${col2};`
          + 'background-color:rgb(var(--mdw-page__bg,var(--mdw-color__surface-container)))}'
          + '#slot{display:flex}'
          + '#two{position:sticky;inset-block-start:0;align-self:start;display:flex;'
          + 'overflow-y:auto;block-size:100vh;block-size:100dvh;max-block-size:100%}';
        if (paneTwoBreakpoint != null) {
          if (_isLegacyCustomMultipane) {
            return multipaneCSS;
          }
          return paneTwoActive
            ? '#layout{grid-template-columns:1fr}#slot{display:none}#two{display:flex}'
            : '#layout{grid-template-columns:1fr}#slot{display:flex}#two{display:none}';
        }
        const singlePaneCSS = paneTwoActive
          ? '@container (width < 840px){#slot{display:none}#two{display:flex}}'
          : '';
        return `${singlePaneCSS}@container (width >= 840px){${multipaneCSS}}`;
      },
    },
  })
  .methods({
    /**
     * Read current layout geometry once before a drag or keyboard resize step.
     * Always reports `leadingWidth` (width of `#slot` in reading direction).
     * @return {{ availableWidth: number, leadingWidth: number, rtlSign: number }}
     */
    _measureResizeContext() {
      const { layout, paneCollapsed, _paneWidth, refs } = this;
      const layoutStyle = getComputedStyle(refs.layout);
      const layoutRect = refs.layout.getBoundingClientRect();
      const padStart = Number.parseFloat(layoutStyle.paddingInlineStart) || 0;
      const padEnd = Number.parseFloat(layoutStyle.paddingInlineEnd) || 0;
      const handleRect = refs.handle.getBoundingClientRect();
      const spacer = handleRect.width || 24;
      const innerWidth = layoutRect.width - padStart - padEnd;
      const availableWidth = Math.max(MIN_PANE_WIDTH * 2, innerWidth - spacer);
      const rtlSign = isRtl(this) ? -1 : 1;
      const collapsedSide = resolveCollapsedSide(paneCollapsed, layout);

      let leadingWidth;
      if (collapsedSide === 'start') {
        leadingWidth = 0;
      } else if (collapsedSide === 'end') {
        leadingWidth = availableWidth;
      } else if (_paneWidth == null) {
        const measured = refs.slot.getBoundingClientRect().width;
        if (measured > 0) {
          leadingWidth = measured;
        } else if (layout === 'supporting-pane') {
          leadingWidth = Math.max(MIN_PANE_WIDTH, availableWidth - (layoutRect.width >= 1200 ? 412 : 360));
        } else if (layout === 'split') {
          leadingWidth = availableWidth / 2;
        } else {
          leadingWidth = layoutRect.width >= 1200 ? 412 : 360;
        }
      } else {
        const maxWidth = Math.max(MIN_PANE_WIDTH, availableWidth - MIN_PANE_WIDTH);
        const clampedWidth = Math.min(maxWidth, Math.max(MIN_PANE_WIDTH, _paneWidth));
        leadingWidth = layout === 'supporting-pane'
          ? Math.max(0, availableWidth - clampedWidth)
          : clampedWidth;
      }
      return { availableWidth, leadingWidth, rtlSign };
    },

    /**
     * Apply a resized width to `#layout` and sync ARIA percentage.
     * @param {number|null} width
     * @param {number} [availableWidth]
     */
    _applyPaneWidth(width, availableWidth) {
      this._paneWidth = width;
      if (width == null) {
        this.refs.layout.style.removeProperty('--mdw-page__pane-width');
      } else if (this._dragging) {
        this.refs.layout.style.setProperty('--mdw-page__pane-width', `${width}px`);
      } else {
        this.refs.layout.style.setProperty(
          '--mdw-page__pane-width',
          `clamp(${MIN_PANE_WIDTH}px, ${width}px, max(${MIN_PANE_WIDTH}px, calc(100% - var(--mdw-page__spacer) - ${MIN_PANE_WIDTH}px)))`,
        );
      }
      const collapsedSide = resolveCollapsedSide(this.paneCollapsed, this.layout);
      if (collapsedSide === 'start') {
        this._ariaValueNow = 0;
      } else if (collapsedSide === 'end') {
        this._ariaValueNow = 100;
      } else if (width != null && availableWidth > 0) {
        const leading = this.layout === 'supporting-pane' ? availableWidth - width : width;
        this._ariaValueNow = Math.max(0, Math.min(100, Math.round((leading / availableWidth) * 100)));
      }
    },

    /** Toggle collapsed state via drag-handle tap or Enter/Space. */
    _toggleCollapsed() {
      const collapsedSide = resolveCollapsedSide(this.paneCollapsed, this.layout);
      if (collapsedSide) {
        this.paneCollapsed = null;
        const { availableWidth, leadingWidth } = this._measureResizeContext();
        this._ariaValueNow = Math.max(1, Math.min(99, Math.round((leadingWidth / availableWidth) * 100)));
      } else {
        const nextSide = this.layout === 'list-detail' ? 'start' : 'end';
        this.paneCollapsed = nextSide;
        this._ariaValueNow = nextSide === 'start' ? 0 : 100;
      }
      this.dispatchEvent(new Event('change', { bubbles: true }));
    },
  })
  .on({
    disconnected() {
      this._dragPointerId = null;
      this._dragging = false;
      if (this._resizeFrame != null) {
        cancelAnimationFrame(this._resizeFrame);
        this._resizeFrame = null;
      }
    },
    layoutChanged(oldValue, newValue) {
      if (oldValue == null || oldValue === newValue) return;
      if (this._paneWidth != null) {
        this._applyPaneWidth(null);
      }
      if (newValue === 'supporting-pane' && this.paneCollapsed === 'start') {
        this.paneCollapsed = null;
      }
      if (this.paneCollapsed == null) {
        this._ariaValueNow = 50;
      }
    },
    paneCollapsedChanged(oldValue, newValue) {
      const side = resolveCollapsedSide(newValue, this.layout);
      if (side === 'start') {
        this._ariaValueNow = 0;
      } else if (side === 'end') {
        this._ariaValueNow = 100;
      }
    },
    multiPaneChanged() {
      if (this.isConnected) {
        this.dispatchEvent(new Event('multipanechange', { bubbles: true }));
      }
    },
  })
  .html`
    <div id=layout layout={layout} resizable={resizable} dragging={_dragging} pane-collapsed={paneCollapsed}>
      <slot id=slot layout={layout} resizable={resizable} dragging={_dragging} pane-collapsed={paneCollapsed} pane-two-active={paneTwoActive}></slot>
      <div id=handle role=separator tabindex=0 aria-orientation=vertical aria-label="Resize panes" aria-valuemin=0 aria-valuemax=100 aria-valuenow={_ariaValueNow} layout={layout} resizable={resizable} dragging={_dragging} pane-collapsed={paneCollapsed}></div>
      <slot id=two name=two layout={layout} resizable={resizable} dragging={_dragging} pane-collapsed={paneCollapsed} pane-two-active={paneTwoActive}></slot>
    </div>
  `
  .childEvents({
    handle: {
      pointerdown(event) {
        if (!this.resizable || event.button !== 0 || !event.isPrimary || this._dragPointerId != null) return;
        event.preventDefault();
        const { availableWidth, leadingWidth, rtlSign } = this._measureResizeContext();
        this._dragPointerId = event.pointerId;
        this._dragStartX = event.clientX;
        this._dragStartLeadingWidth = leadingWidth;
        this._dragAvailableWidth = availableWidth;
        this._dragRtlSign = rtlSign;
        this._dragMoved = false;
        this._dragStartedCollapsed = this.paneCollapsed;
        this._preDragPaneWidth = this._paneWidth;
        this._dragging = true;
        try {
          this.refs.handle.setPointerCapture?.(event.pointerId);
        } catch {
          // Synthetic pointer events have no active native pointer to capture.
        }
      },
      pointermove(event) {
        if (this._dragPointerId !== event.pointerId) return;
        const deltaX = event.clientX - this._dragStartX;
        const threshold = event.pointerType === 'touch' ? TOUCH_DRAG_THRESHOLD : DRAG_THRESHOLD;
        if (!this._dragMoved && Math.abs(deltaX) < threshold) return;
        this._dragMoved = true;

        const minLeading = this.layout === 'supporting-pane' ? MIN_PANE_WIDTH : 0;
        const rawLeading = Math.min(
          this._dragAvailableWidth,
          Math.max(minLeading, Math.round(this._dragStartLeadingWidth + (deltaX * this._dragRtlSign))),
        );

        // Keep both panes mounted during active drag so shrinking panes glide smoothly to 0px
        if (this.paneCollapsed != null) {
          this.paneCollapsed = null;
        }
        const trackWidth = this.layout === 'supporting-pane'
          ? Math.max(0, this._dragAvailableWidth - rawLeading)
          : rawLeading;
        this._applyPaneWidth(trackWidth, this._dragAvailableWidth);
      },
      pointerup(event) {
        if (this._dragPointerId !== event.pointerId) return;
        if (this.refs.handle.hasPointerCapture?.(event.pointerId)) {
          this.refs.handle.releasePointerCapture(event.pointerId);
        }
        this._dragPointerId = null;
        this._dragging = false;

        if (!this._dragMoved) {
          this._toggleCollapsed();
          return;
        }

        const deltaX = event.clientX - this._dragStartX;
        const minLeading = this.layout === 'supporting-pane' ? MIN_PANE_WIDTH : 0;
        const rawLeading = Math.min(
          this._dragAvailableWidth,
          Math.max(minLeading, this._dragStartLeadingWidth + (deltaX * this._dragRtlSign)),
        );
        const rawTrailing = this._dragAvailableWidth - rawLeading;

        if (this.layout !== 'supporting-pane' && rawLeading < COLLAPSE_THRESHOLD) {
          this._applyPaneWidth(this._preDragPaneWidth, this._dragAvailableWidth);
          this.paneCollapsed = 'start';
          this._ariaValueNow = 0;
        } else if (rawTrailing < COLLAPSE_THRESHOLD) {
          this._applyPaneWidth(this._preDragPaneWidth, this._dragAvailableWidth);
          this.paneCollapsed = 'end';
          this._ariaValueNow = 100;
        } else {
          this.paneCollapsed = null;
          const targetWidth = this.layout === 'supporting-pane' ? rawTrailing : rawLeading;
          const snapped = snapPaneWidth(targetWidth, this._dragAvailableWidth);
          this._applyPaneWidth(snapped, this._dragAvailableWidth);
        }
        this.dispatchEvent(new Event('change', { bubbles: true }));
      },
      pointercancel(event) {
        if (this._dragPointerId !== event.pointerId) return;
        this._dragPointerId = null;
        this._dragging = false;
        this._applyPaneWidth(this._preDragPaneWidth, this._dragAvailableWidth);
        if (this._dragStartedCollapsed !== this.paneCollapsed) {
          this.paneCollapsed = this._dragStartedCollapsed;
        }
      },
      lostpointercapture(event) {
        if (this._dragPointerId !== event.pointerId) return;
        this._dragPointerId = null;
        this._dragging = false;
      },
      touchmove(event) {
        if (this._dragging) {
          event.preventDefault();
        }
      },
      keydown(event) {
        if (!this.resizable) return;
        const { key, shiftKey } = event;
        if (key === 'Enter' || key === ' ') {
          event.preventDefault();
          this._toggleCollapsed();
          return;
        }
        if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Home' && key !== 'End') return;
        event.preventDefault();

        const { availableWidth, leadingWidth, rtlSign } = this._measureResizeContext();
        const maxWidth = Math.max(MIN_PANE_WIDTH, availableWidth - MIN_PANE_WIDTH);
        const collapsedSide = resolveCollapsedSide(this.paneCollapsed, this.layout);

        if (key === 'Home') {
          this.paneCollapsed = this.layout === 'supporting-pane' ? 'end' : 'start';
          this._ariaValueNow = this.paneCollapsed === 'start' ? 0 : 100;
          this.dispatchEvent(new Event('change', { bubbles: true }));
          return;
        }
        if (key === 'End') {
          this.paneCollapsed = null;
          this._applyPaneWidth(Math.min(maxWidth, Math.round(availableWidth / 2)), availableWidth);
          this.dispatchEvent(new Event('change', { bubbles: true }));
          return;
        }

        const delta = (shiftKey ? KEY_STEP * 2 : KEY_STEP) * (key === 'ArrowRight' ? 1 : -1) * rtlSign;
        if (collapsedSide === 'start') {
          if (delta <= 0) return;
          this.paneCollapsed = null;
          const initial = this._paneWidth == null ? Math.min(maxWidth, 360) : this._paneWidth;
          this._applyPaneWidth(Math.round(initial), availableWidth);
          this.dispatchEvent(new Event('change', { bubbles: true }));
          return;
        }
        if (collapsedSide === 'end') {
          if (delta >= 0) return;
          this.paneCollapsed = null;
          const initial = this._paneWidth == null
            ? Math.min(maxWidth, this.layout === 'split' ? Math.round(availableWidth / 2) : 360)
            : this._paneWidth;
          this._applyPaneWidth(Math.round(initial), availableWidth);
          this.dispatchEvent(new Event('change', { bubbles: true }));
          return;
        }

        const nextLeading = leadingWidth + delta;
        const nextTrailing = availableWidth - nextLeading;
        if (this.layout !== 'supporting-pane' && nextLeading < COLLAPSE_THRESHOLD) {
          this.paneCollapsed = 'start';
          this._ariaValueNow = 0;
        } else if (nextTrailing < COLLAPSE_THRESHOLD) {
          this.paneCollapsed = 'end';
          this._ariaValueNow = 100;
        } else {
          const target = this.layout === 'supporting-pane' ? nextTrailing : nextLeading;
          const clamped = Math.min(maxWidth, Math.max(MIN_PANE_WIDTH, Math.round(target)));
          this._applyPaneWidth(clamped, availableWidth);
        }
        this.dispatchEvent(new Event('change', { bubbles: true }));
      },
    },
  })
  .css`
    /* https://m3.material.io/foundations/layout/scaffold/panes */

    :host {
      --mdw-pane__max-width: 1040px;

      display: block;

      block-size: 100%;

      padding: 0;

      font: var(--mdw-typescale__body-large__font);
      letter-spacing: var(--mdw-typescale__body-large__letter-spacing);
      container-type: inline-size;
    }

    :host([layout="list-detail"]),
    :host([layout="supporting-pane"]),
    :host([layout="split"]),
    :host([pane-two]) {
      --mdw-pane__max-width: 100%;
    }

    #layout {
      --mdw-pane__margin-inline: 16px;
      --mdw-pane__padding-inline: max(var(--mdw-pane__margin-inline), calc((100% - var(--mdw-pane__max-width)) / 2));
      --mdw-pane__padding-block: 16px;
      --mdw-pane__padding: var(--mdw-pane__padding-block) var(--mdw-pane__padding-inline);
      --mdw-pane__shape__size: 0;
      --mdw-page__spacer: 16px;
      --mdw-page__fixed-width: 360px;

      display: grid;
      gap: 0;
      grid-template-columns: 1fr;

      box-sizing: border-box;
      block-size: 100%;
    }

    #layout[resizable]:not([dragging]) {
      transition: grid-template-columns 200ms cubic-bezier(0.2, 0, 0, 1);
    }

    #slot,
    #two {
      display: flex;
      flex-direction: column;

      min-block-size: 0;
      min-inline-size: 0;
    }

    #two::slotted(*) {
      flex-shrink: 0;
    }

    #slot[dragging],
    #two[dragging] {
      overflow: hidden;
    }

    #two,
    #handle {
      display: none;
    }

    #handle {
      position: sticky;
      inset-block-start: 0;
      align-self: start;

      align-items: center;
      justify-content: center;

      block-size: 100vh;
      block-size: 100dvh;
      min-block-size: 48px;
      max-block-size: 100%;
      inline-size: var(--mdw-page__spacer);

      cursor: col-resize;
      outline: none;
      user-select: none;

      z-index: 1;
      /* stylelint-disable-next-line plugin/no-unsupported-browser-features -- Safari supports touch-action: none */
      touch-action: none;
    }

    #handle::before {
      content: '';

      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 50%;

      block-size: 96px;
      inline-size: 48px;

      transform: translate(-50%, -50%);
    }

    #handle::after {
      content: '';

      block-size: 48px;
      inline-size: 4px;

      opacity: 0.4;

      background-color: rgb(var(--mdw-color__on-surface-variant));
      border-radius: 999px;

      transition: inline-size 150ms, block-size 150ms, opacity 150ms, background-color 150ms;
    }

    #handle:hover::after {
      opacity: 0.85;
    }

    #handle:focus-visible::after {
      outline: 3px solid rgb(var(--mdw-color__secondary));
      outline-offset: 2px;

      opacity: 1;
    }

    #handle[dragging]::after {
      block-size: 52px;
      inline-size: 12px;

      opacity: 1;

      background-color: rgb(var(--mdw-color__on-surface));
    }

    /* Supporting pane reflows vertically below primary pane at Compact & Medium */
    #layout[layout="supporting-pane"] {
      gap: var(--mdw-page__spacer) 0;
      grid-template-columns: 1fr;

      background-color: rgb(var(--mdw-page__bg, var(--mdw-color__surface-container)));
    }

    #two[layout="supporting-pane"] {
      display: flex;
    }

    /* Single-pane toggle when pane-two-active is set on collapsible layouts */
    @container (width < 600px) {
      #slot[layout="split"][pane-two-active] {
        display: none;
      }

      #two[layout="split"][pane-two-active] {
        display: flex;
      }
    }

    @container (width < 840px) {
      #slot[layout="list-detail"][pane-two-active] {
        display: none;
      }

      #two[layout="list-detail"][pane-two-active] {
        display: flex;
      }
    }

    /* Medium breakpoint (600–839dp) */
    @container (width >= 600px) {
      #layout {
        --mdw-pane__margin-inline: 24px;
        --mdw-pane__padding-block: 24px;
        --mdw-pane__shape__size: var(--mdw-shape__large);
        --mdw-page__spacer: 24px;
      }

      /* Split-pane shows 50/50 flexible panes at Medium+ */
      #layout[layout="split"] {
        gap: 0 var(--mdw-page__spacer);
        grid-template-columns: 1fr 1fr;

        background-color: rgb(var(--mdw-page__bg, var(--mdw-color__surface-container)));
      }

      #slot[layout="split"] {
        display: flex;
      }

      #two[layout="split"] {
        position: sticky;
        inset-block-start: 0;
        align-self: start;

        display: flex;
        overflow-y: auto;

        block-size: 100vh;
        block-size: 100dvh;
        max-block-size: 100%;
      }

      #two[layout="split"][pane-collapsed="start"] {
        position: static;
        align-self: stretch;

        overflow-y: visible;

        block-size: auto;
        max-block-size: none;
      }

      #layout[layout="split"][resizable] {
        gap: 0;
        grid-template-columns: var(--mdw-page__pane-width, 1fr) var(--mdw-page__spacer) 1fr;
      }

      #handle[layout="split"][resizable] {
        display: flex;
      }

      #layout[layout="split"][resizable][pane-collapsed="start"] {
        grid-template-columns: var(--mdw-page__spacer) 1fr;
      }

      #slot[layout="split"][resizable][pane-collapsed="start"] {
        display: none;
      }

      #layout[layout="split"][resizable][pane-collapsed=""],
      #layout[layout="split"][resizable][pane-collapsed="end"] {
        grid-template-columns: 1fr var(--mdw-page__spacer);
      }

      #two[layout="split"][resizable][pane-collapsed=""],
      #two[layout="split"][resizable][pane-collapsed="end"] {
        display: none;
      }
    }

    /* Expanded breakpoint (840–1199dp): fixed pane = 360dp, 24dp spacer */
    @container (width >= 840px) {
      #layout[layout="list-detail"] {
        gap: 0 var(--mdw-page__spacer);
        grid-template-columns: var(--mdw-page__fixed-width) 1fr;

        background-color: rgb(var(--mdw-page__bg, var(--mdw-color__surface-container)));
      }

      #slot[layout="list-detail"] {
        display: flex;
      }

      #two[layout="list-detail"] {
        position: sticky;
        inset-block-start: 0;
        align-self: start;

        display: flex;
        overflow-y: auto;

        block-size: 100vh;
        block-size: 100dvh;
        max-block-size: 100%;
      }

      #two[layout="list-detail"][pane-collapsed=""],
      #two[layout="list-detail"][pane-collapsed="start"] {
        position: static;
        align-self: stretch;

        overflow-y: visible;

        block-size: auto;
        max-block-size: none;
      }

      #layout[layout="list-detail"][resizable] {
        gap: 0;
        grid-template-columns: var(--mdw-page__pane-width, var(--mdw-page__fixed-width)) var(--mdw-page__spacer) 1fr;
      }

      #handle[layout="list-detail"][resizable] {
        display: flex;
      }

      #layout[layout="list-detail"][resizable][pane-collapsed=""],
      #layout[layout="list-detail"][resizable][pane-collapsed="start"] {
        grid-template-columns: var(--mdw-page__spacer) 1fr;
      }

      #slot[layout="list-detail"][resizable][pane-collapsed=""],
      #slot[layout="list-detail"][resizable][pane-collapsed="start"] {
        display: none;
      }

      #layout[layout="list-detail"][resizable][pane-collapsed="end"] {
        grid-template-columns: 1fr var(--mdw-page__spacer);
      }

      #two[layout="list-detail"][resizable][pane-collapsed="end"] {
        display: none;
      }

      #layout[layout="supporting-pane"] {
        gap: 0 var(--mdw-page__spacer);
        grid-template-columns: 1fr var(--mdw-page__fixed-width);
      }

      #slot[layout="supporting-pane"] {
        display: flex;
      }

      #two[layout="supporting-pane"] {
        position: sticky;
        inset-block-start: 0;
        align-self: start;

        display: flex;
        overflow-y: auto;

        block-size: 100vh;
        block-size: 100dvh;
        max-block-size: 100%;
      }

      #layout[layout="supporting-pane"][resizable] {
        gap: 0;
        grid-template-columns: 1fr var(--mdw-page__spacer) var(--mdw-page__pane-width, var(--mdw-page__fixed-width));
      }

      #handle[layout="supporting-pane"][resizable] {
        display: flex;
      }

      #layout[layout="supporting-pane"][resizable][pane-collapsed=""],
      #layout[layout="supporting-pane"][resizable][pane-collapsed="end"] {
        grid-template-columns: 1fr var(--mdw-page__spacer);
      }

      #two[layout="supporting-pane"][resizable][pane-collapsed=""],
      #two[layout="supporting-pane"][resizable][pane-collapsed="end"] {
        display: none;
      }
    }

    /* Large & Extra-large breakpoints (1200dp+): fixed pane = 412dp */
    @container (width >= 1200px) {
      #layout {
        --mdw-page__fixed-width: 412px;
      }
    }
  `
  .overrides({
    /** Handle resize observer entries and defer updates by a frame to avoid ResizeObserver loops. */
    onResizeObserved(entry) {
      const inlineSize = entry.borderBoxSize[0]?.inlineSize;
      if (inlineSize == null || inlineSize === this._lastComputedInlineSize) return;
      if (this._resizeFrame != null) {
        cancelAnimationFrame(this._resizeFrame);
      }
      this._resizeFrame = requestAnimationFrame(() => {
        this._resizeFrame = null;
        this._lastComputedInlineSize = inlineSize;
      });
    },
  })
  .autoRegister('mdw-page');
