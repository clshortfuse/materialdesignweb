import CustomElement from '../core/CustomElement.js';
import DelegatesFocusMixin from '../mixins/DelegatesFocusMixin.js';

/** @typedef {InstanceType<import('./Snackbar.js').default>} SnackbarElement */

/**
 * Snackbar container positions snackbars within the app window and enforces
 * Material 3 single-active FIFO queueing across slotted snackbars.
 * @see https://m3.material.io/components/snackbar/specs
 */
export default CustomElement
  .extend()
  .mixin(DelegatesFocusMixin)
  .set({
    /** @type {SnackbarElement|null} */
    _activeSnackbar: null,
    /** @type {SnackbarElement[]|null} */
    _queuedSnackbars: null,
    /** @type {Set<SnackbarElement>|null} */
    _watchedSnackbars: null,
    /** @type {EventListener|null} */
    _onSnackbarToggle: null,
    _isAdvancing: false,
  })
  .methods({
    /** @param {SnackbarElement} snackbar */
    _enqueueSnackbar(snackbar) {
      if (!this._activeSnackbar && !this._isAdvancing) {
        this._activeSnackbar = snackbar;
        return;
      }
      snackbar.open = false;
      this._queuedSnackbars ??= [];
      if (!this._queuedSnackbars.includes(snackbar)) {
        this._queuedSnackbars.push(snackbar);
      }
    },
    /** @param {boolean} [waitForTransition=true] */
    async _finishActiveSnackbar(waitForTransition = true) {
      const snackbar = this._activeSnackbar;
      if (!snackbar || this._isAdvancing) return;
      this._activeSnackbar = null;
      this._isAdvancing = true;
      if (waitForTransition && snackbar.isConnected) {
        await Promise.allSettled(snackbar.getAnimations().map((animation) => animation.finished));
      }
      this._isAdvancing = false;
      if (this.isConnected) {
        this._openNextQueuedSnackbar();
      }
    },
    _openNextQueuedSnackbar() {
      if (this._activeSnackbar || this._isAdvancing || !this._queuedSnackbars?.length) return;
      while (this._queuedSnackbars.length) {
        const snackbar = this._queuedSnackbars.shift();
        if (!snackbar.isConnected || !this._watchedSnackbars?.has(snackbar)) continue;
        this._activeSnackbar = snackbar;
        snackbar.open = true;
        return;
      }
    },
    onSlotChange() {
      const assigned = /** @type {SnackbarElement[]} */ (
        (/** @type {HTMLSlotElement} */ (this.refs.slot))
          .assignedElements()
          .filter((element) => element.localName === 'mdw-snackbar')
      );
      const assignedSet = new Set(assigned);
      this._watchedSnackbars ??= new Set();
      for (const snackbar of this._watchedSnackbars) {
        if (!assignedSet.has(snackbar)) {
          snackbar.removeEventListener('toggle', this._onSnackbarToggle);
          this._watchedSnackbars.delete(snackbar);
          if (snackbar === this._activeSnackbar) {
            this._finishActiveSnackbar(false);
          }
        }
      }
      for (const snackbar of assigned) {
        if (!this._watchedSnackbars.has(snackbar)) {
          this._watchedSnackbars.add(snackbar);
          snackbar.addEventListener('toggle', this._onSnackbarToggle);
          if (snackbar.open) {
            this._enqueueSnackbar(snackbar);
          }
        }
      }
      this._openNextQueuedSnackbar();
    },
  })
  .html`
    <slot id=slot></slot>
  `
  .childEvents({
    slot: {
      slotchange: 'onSlotChange',
    },
  })
  .on({
    constructed() {
      this._onSnackbarToggle = (event) => {
        const snackbar = /** @type {SnackbarElement} */ (event.currentTarget);
        if (snackbar === this._activeSnackbar) {
          if (!snackbar.open) {
            this._finishActiveSnackbar(true);
          }
          return;
        }
        if (snackbar.open) {
          this._enqueueSnackbar(snackbar);
        }
      };
    },
    connected() {
      if (this.refs?.slot) {
        this.onSlotChange();
      }
    },
    disconnected() {
      if (this._watchedSnackbars) {
        for (const snackbar of this._watchedSnackbars) {
          snackbar.removeEventListener('toggle', this._onSnackbarToggle);
        }
        this._watchedSnackbars.clear();
      }
      this._activeSnackbar = null;
      this._isAdvancing = false;
    },
  })
  .css`
    :host {
      display: grid;
      align-items: flex-end;
      grid-template:
        "snackbar" auto
        / minmax(auto, 60ch);
      
      justify-content: center;

      margin: 16px;

      pointer-events: none;

    }

    @media (min-width: 600px) {
      :host {
        grid-template-columns: minmax(auto, 1fr);

        margin: 24px;
      }
    }

    @media (min-width: 1200px) {
      :host {
        grid-template-columns: minmax(auto, 60ch);
        justify-content: flex-start;
      }
    }

    #slot {
      pointer-events: auto;
    }

  `
  .autoRegister('mdw-snackbar-container');
