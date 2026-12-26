import SideSheet from './SideSheet.js';

const SideSheetProto = /** @type {any} */ (SideSheet.prototype);

/**
 * Navigation rails provide access to app destinations and destinations-level
 * navigation in a vertical rail, suited for larger screens and desktop layouts.
 * @see https://m3.material.io/components/navigation-rail/specs
 */
export default SideSheet
  .extend()
  .observe({
    /** Horizontal alignment for rail content: 'start', 'center', or 'end'. */
    align: { value: /** @type {'start'|'center'|'end'} */ (null) },
    /** When true, expand the rail horizontally to the wide layout (220px–360px). */
    expanded: 'boolean',
    /** When true in expanded mode, stretch item active indicators to full rail width instead of hugging content. */
    fullWidth: 'boolean',
    /** When true, expanding a fixed rail overlays content with a scrim instead of pushing it. */
    modal: 'boolean',
    /** Viewport width (pixels) threshold at or above which the rail will auto-open. */
    autoOpen: {
      type: 'float',
      empty: 600,
    },
    /** Viewport width (pixels) threshold at or above which the rail will auto-expand. Default: 1200; -1 disables. */
    autoExpand: {
      type: 'float',
      empty: 1200,
    },
    /** Viewport width (pixels) at which the rail becomes fixed (non-collapsible). */
    fixedBreakpoint: {
      type: 'float',
      empty: 600,
    },
  })
  .set({
    /** @type {EventListener|null} */
    _onModalKeydown: null,
  })
  .recompose(({ html, refs: { slot } }) => {
    slot.before(html`<div id=panel expanded={expanded} modal={modal}><slot id=start name=start expanded={expanded}></slot></div>`);
    slot.setAttribute('align', '{align}');
    slot.previousElementSibling.append(slot);
  })
  .methods({
    _syncExpandedChildren() {
      const { expanded } = this;
      const slot = /** @type {HTMLSlotElement} */ (this.refs.slot);
      const start = /** @type {HTMLSlotElement} */ (this.refs.start);
      for (const el of slot.assignedElements()) {
        for (const item of el.localName === 'mdw-nav-drawer-section' ? el.children : [el]) {
          if (item.localName === 'mdw-nav-rail-item') {
            item.toggleAttribute('expanded', expanded);
          }
        }
      }
      for (const el of start.assignedElements()) {
        if (el.localName === 'mdw-fab') {
          el.toggleAttribute('extended', expanded);
        }
      }
    },
    _syncModalEscape() {
      window.removeEventListener('keydown', this._onModalKeydown);
      if (this.isConnected && this.open && this.modal && this.expanded) {
        window.addEventListener('keydown', this._onModalKeydown);
      }
    },
  })
  .overrides({
    _needsScrim() {
      return this.open && (!this.fixed || (this.modal && this.expanded));
    },
    _onScrimClick() {
      if (this.fixed && this.modal && this.expanded) {
        this.expanded = false;
        return;
      }
      SideSheetProto._onScrimClick.call(this);
    },
    checkForScrim(animate = false) {
      SideSheetProto.checkForScrim.call(this, animate);
      this._syncModalEscape();
    },
    onWindowResize() {
      SideSheetProto.onWindowResize.call(this);
      if (this.autoExpand >= 0) {
        this.expanded = this.open && window.innerWidth >= this.autoExpand;
      }
    },
  })
  .childEvents({
    slot: {
      slotchange: '_syncExpandedChildren',
    },
    start: {
      slotchange: '_syncExpandedChildren',
    },
  })
  .on({
    constructed() {
      this._onModalKeydown = (/** @type {KeyboardEvent} */ event) => {
        if (event.key === 'Escape' && this.open && this.modal && this.expanded) {
          event.preventDefault();
          this.expanded = false;
        }
      };
    },
    connected() {
      this._syncExpandedChildren();
    },
    disconnected() {
      this._syncModalEscape();
    },
    expandedChanged() {
      this._syncExpandedChildren();
      this.checkForScrim(true);
    },
    modalChanged() {
      this.checkForScrim(false);
    },
    autoExpandChanged() {
      if (this._isConnectedReady) {
        this.onWindowResize();
      }
    },
  })
  .css`
    /* https://m3.material.io/components/navigation-rail/specs */

    :host {
      align-self: flex-start;

      min-block-size: 0;
      inline-size: 96px;

      text-align: center;
    }

    :host([expanded]:not([modal])),
    #panel[modal][expanded] {
      min-inline-size: 220px;
      max-inline-size: min(360px, calc(100vw - 56px));
      inline-size: var(--mdw-nav-rail__expanded-width, max-content);
    }

    :host([fixed][modal][expanded]) {
      overflow: visible;

      z-index: 24;
    }

    #panel {
      display: grid;
      align-content: flex-start;
      grid-template-rows: auto minmax(auto, 1fr);
      grid-template-columns: 100%;

      box-sizing: border-box;
      block-size: 100%;
      inline-size: 100%;
    }

    #panel[expanded] {
      padding-inline: 20px;
    }

    :host([full-width]) {
      --mdw-nav-rail-item__label-size: 1fr;
    }

    #panel[modal][expanded] {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;

      overflow-y: auto;

      border-start-end-radius: 16px;
      border-end-end-radius: 16px;

      background-color: rgb(var(--mdw-color__surface-container));
      box-shadow: var(--mdw-elevation__box-shadow__2);
    }

    :host([inline-end]) #panel[modal][expanded] {
      inset-inline: auto 0;

      border-start-start-radius: 16px;
      border-start-end-radius: 0;
      border-end-start-radius: 16px;
      border-end-end-radius: 0;
    }

    #start {
      display: flex;
      align-items: center;
      flex-direction: column;
      gap: 12px;
      justify-content: center;
    }

    #start[expanded] {
      align-items: flex-start;
    }

    #slot {
      align-self: center;

      display: flex;
      align-items: center;
      flex-direction: column;
      gap: 4px;

      box-sizing: border-box;
      max-block-size: 100%;
      inline-size: 100%;
    }

    #slot[align="start"] {
      align-self: flex-start;
    }

    #slot[align="end"] {
      align-self: flex-end;
    }
  `
  .autoRegister('mdw-nav-rail');
