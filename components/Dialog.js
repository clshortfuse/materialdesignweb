import './Button.js';
import './Divider.js';
import './Icon.js';
import './IconButton.js';
import './DialogActions.js';

import CustomElement from '../core/CustomElement.js';
import { attemptFocus } from '../core/dom.js';
import PopupMixin from '../mixins/PopupMixin.js';
import ShapeMixin from '../mixins/ShapeMixin.js';
import ThemableMixin from '../mixins/ThemableMixin.js';

/**
 * Returns array of elements that *may* be focusable over tab
 * @param {Node} root
 * @return {Element[]}
 */
function listTabbables(root) {
  const treeWalker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
  const focusables = [];
  /** @type {HTMLElement} */
  let node;
  while ((node = /** @type {HTMLElement} */ (treeWalker.nextNode()))) {
    if (node.tagName === 'SLOT') {
      for (const el of (/** @type {HTMLSlotElement} */ (node)).assignedElements()) {
        if ((/** @type {HTMLElement} */ (el)).tabIndex >= 0 && !el.matches(':disabled')) {
          focusables.push(el);
        }
        focusables.push(...listTabbables(el));
      }
    }
    if (node.tabIndex >= 0 && !node.matches(':disabled')) {
      focusables.push(node);
    }
  }
  return focusables;
}

/**
 * Iterate through root looking for autofocusable, or first focusable element
 * Attempt focus on each and return true if successful
 * @param {Node} root
 * @param {boolean} [autofocus=true]
 * @param {boolean} [forward=true]
 * @param {Element[]} [focusables]
 * @return {boolean} focused
 */
function focusOnTree(root, autofocus, forward = true, focusables = null) {
  const isRoot = !focusables;
  const list = focusables ?? [];
  const treeWalker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
  /** @type {Element} */
  let node;
  while ((node = /** @type {Element} */ (treeWalker.nextNode()))) {
    if (autofocus && node.hasAttribute('autofocus')) {
      if (attemptFocus(node)) return true;
      continue;
    }
    if (node.tagName === 'SLOT') {
      for (const el of (/** @type {HTMLSlotElement} */ (node)).assignedElements({ flatten: true })) {
        // Fallback nodes inside this root will be visited by the tree walker in DOM order.
        if (el.getRootNode() === root.getRootNode()) continue;
        if (autofocus && el.hasAttribute('autofocus')) {
          if (attemptFocus(el)) return true;
          continue;
        }
        // @ts-ignore Valid as long tabIndex isn't negative
        if (el.tabIndex >= 0) {
          // Can focus, add to later in case we find an autofocusable
          if (autofocus || !forward) {
            list.push(el);
          } else if (attemptFocus(el)) {
            return true;
          }
        }
        if (focusOnTree(el, autofocus, forward, list)) return true;
      }
      // Step through
    }
    // @ts-ignore Valid as long tabIndex isn't negative
    if (node.tabIndex >= 0) {
      if (autofocus || !forward) {
        list.push(node);
      } else if (attemptFocus(node)) {
        return true;
      }
    }
  }
  if (!isRoot) return false;
  for (const el of forward ? list : list.reverse()) {
    if (attemptFocus(el)) return true;
  }
  return false;
}

/**
 * Dialogs provide important prompts in a user flow.
 * @see https://m3.material.io/components/dialogs/specs
 */
export default CustomElement
  .extend()
  .mixin(ThemableMixin)
  .mixin(ShapeMixin)
  .mixin(PopupMixin)
  .define({
    /** Return the `returnValue` from the internal dialog element. */
    returnValue() {
      return /** @type {HTMLDialogElement} */ (this.refs.dialog).returnValue;
    },
  })
  .observe({
    /** Divider style for the dialog: 'full', 'inset', or empty. */
    dividers: {
      /** @type {'full'|''|'inset'} */
      value: null,
    },
    /** Headline text displayed in the dialog header. */
    headline: 'string',
    /** Optional icon name shown in the dialog header. */
    icon: 'string',
    /** Default action (value) for the dialog when submitting. */
    default: { value: 'confirm' },
    /** Label for the cancel action button. */
    cancel: { value: 'Cancel' },
    /** Label for the confirm action button. */
    confirm: { value: 'Confirm' },
    /** Ink token for the default confirm button (e.g. 'error' for destructive actions). */
    confirmInk: 'string',
    /** When true, uses role="alertdialog" and disables scrim/backdrop dismissal. */
    alert: 'boolean',
    /**
     * Full-screen dialog mode:
     * - `null`: basic centered dialog (default)
     * - `''` / `'compact'`: full-screen below 600px, basic dialog at 600px+
     * - `'always'`: full-screen at any viewport width
     */
    fullscreen: {
      /** @type {null|''|'compact'|'always'} */
      value: null,
    },
    /** Internal: true when full-screen presentation is currently active. */
    _fullscreenActive: 'boolean',
    /** Internal: true when full-screen content has scrolled past the top edge. */
    _scrolled: 'boolean',
  })
  .define({
    /** Whether full-screen layout should be active for the current viewport. */
    _shouldFullscreen() {
      const { fullscreen } = this;
      if (fullscreen == null) return false;
      return fullscreen === 'always' || window.innerWidth < 600;
    },
    /** Whether clicking the scrim or backdrop dismisses the dialog. */
    _dismissOnScrim() { return !this.alert; },
    /** Dialogs are not anchored to source */
    _anchor: {
      get() { return null; },
      set() { /* noop */ },
    },
  })
  .set({
    flow: 'center',
    _useScrim: true,
  })
  .methods({
    /**
     * @param {Event & {currentTarget: HTMLSlotElement}} event
     * @return {void}
     */
    onSlotChange({ currentTarget }) {
      const nodes = currentTarget.assignedNodes();
      const hasContent = nodes.some((node) => (node.nodeType === node.ELEMENT_NODE)
      || (node.nodeType === node.TEXT_NODE && node.nodeValue.trim().length));
      currentTarget.toggleAttribute('slotted', hasContent);
    },
    /** Focus the first autofocusable or focusable element inside the dialog. */
    focus() {
      focusOnTree(this.refs.dialog, true, true);
    },
    /**
     * Open the dialog modally and resolve with its `returnValue` on close.
     * @param {MouseEvent|PointerEvent|HTMLElement|Event} [source]
     * @param {boolean} [focus]
     * @param {string} [flow]
     * @return {Promise<string>}
     */
    prompt(source, focus, flow) {
      return new Promise((resolve) => {
        this.addEventListener('close', () => resolve(this.returnValue), { once: true });
        if (!this.open) {
          this.showModal(source, focus, flow);
        }
      });
    },
  })
  .expressions({
    cancelAutoFocus({ default: d, _fullscreenActive }) { return !_fullscreenActive && d === 'cancel'; },
    confirmAutoFocus({ default: d, _fullscreenActive }) { return !_fullscreenActive && d === 'confirm'; },
    _showIcon({ icon, _fullscreenActive }) { return Boolean(icon && !_fullscreenActive); },
    _closeLabel({ cancel }) { return cancel || 'Close'; },
    _dialogRole({ alert }) { return alert ? 'alertdialog' : 'dialog'; },
    _topDividerSize({ dividers, _fullscreenActive, _scrolled }) {
      return (_fullscreenActive && _scrolled) ? (dividers || 'full') : dividers;
    },
  })
  .html`
    <div id=dialog-inner>
      <div mdw-if={_fullscreenActive} id=header-bg scrolled={_scrolled} aria-hidden=true></div>
      <mdw-icon-button mdw-if={_fullscreenActive} id=close icon=close>{_closeLabel}</mdw-icon-button>
      <mdw-icon mdw-if={_showIcon} id=icon class=content ink=secondary aria-hidden=true icon={icon}></mdw-icon>
      <slot id=headline name=headline on-slotchange={onSlotChange} role=header fullscreen-active={_fullscreenActive}>{headline}</slot>
      <slot id=fixed name=fixed class=content on-slotchange={onSlotChange} fullscreen-active={_fullscreenActive}></slot>
      <mdw-divider id=divider-top size={_topDividerSize} fullscreen-active={_fullscreenActive}></mdw-divider>
      <slot id=content name=content fullscreen-active={_fullscreenActive}></slot>
      <mdw-divider id=divider-bottom size={dividers} fullscreen-active={_fullscreenActive}></mdw-divider>
      <slot id=actions name=actions fullscreen-active={_fullscreenActive}>
        <form method=dialog role=none>
          <mdw-button id=cancel type=submit value=cancel autofocus={cancelAutoFocus} formnovalidate fullscreen-active={_fullscreenActive}>{cancel}</mdw-button>
          <mdw-button id=confirm type=submit value=confirm ink={confirmInk} autofocus={confirmAutoFocus}>{confirm}</mdw-button>
        </form>
      </slot>
    </div>
  `
  .recompose(({ refs: { dialog, dialogInner, content, slot } }) => {
    dialog.setAttribute('aria-labelledby', 'headline');
    dialog.setAttribute('aria-describedby', 'slot');
    dialog.setAttribute('role', '{_dialogRole}');
    dialog.setAttribute('fullscreen-active', '{_fullscreenActive}');
    slot.setAttribute('fullscreen-active', '{_fullscreenActive}');

    // Use content slot as content
    // Use default slot as padded content
    slot.classList.add('content');
    content.append(slot);

    dialog.prepend(...dialogInner.childNodes);
    dialogInner.remove();
  })
  .css`
    /* https://m3.material.io/components/dialogs/specs */

    :host {
      --mdw-bg: var(--mdw-color__surface-container-high);
      --mdw-ink: var(--mdw-color__on-surface);
      position: fixed;

      display: flex;
      align-items: flex-start;
      flex-direction: column;
      justify-content: center;
      overflow: visible;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior: none;
      overscroll-behavior: contain;

      max-block-size: calc(100% - 40px);
      min-inline-size: 280px;
      max-inline-size: min(560px, calc(100% - 40px));
      padding-block-start: 8px;

      transform: translateY(-40px) scaleY(0);
      transform-origin: top center !important;

      background-color: rgb(var(--mdw-bg));
      color: rgb(var(--mdw-ink));

    }

    #dialog:modal {
      overflow: visible;
    }

    :host([icon]) {
      align-items: center;
    }

    #icon {
      padding-block-start: 16px;

      font-size: 24px;
    }

    #headline {
      display: block;

      padding-block-start: 16px;
      padding-inline: 24px;

      font: var(--mdw-typescale__headline-small__font);
      letter-spacing: var(--mdw-typescale__headline-small__letter-spacing);
    }

    #headline:not([slotted]):empty {
      display: none;
    }

    #body {
      padding-block: 16px;
    }

    .content {
      padding-inline: 24px;
    }

    #divider-top {
      padding-block-start: 16px;
    }

    mdw-divider:not([size]) {
      color: transparent;
    }

    mdw-divider[size="inset"] {
      padding-inline: 24px;
    }

    #fixed {
      display:block;
      align-self: stretch;

      box-sizing: border-box;
      padding-block-start: 16px;

      color: rgb(var(--mdw-color__on-surface-variant));

      font: var(--mdw-typescale__body-medium__font);
      letter-spacing: var(--mdw-typescale__body-medium__letter-spacing);
    }

    #fixed:not([slotted]) {
      display: none;
    }

    #slot {
      display:block;
      align-self: stretch;
      overflow-y: auto;

      box-sizing: border-box;

      color: rgb(var(--mdw-color__on-surface-variant));

      font: var(--mdw-typescale__body-medium__font);
      letter-spacing: var(--mdw-typescale__body-medium__letter-spacing);
    }

    #scroller {
      display: block;
      overflow-y: auto;
    }

    #form {
      display: contents;
    }

    #actions {
      display: flex;
      align-self: flex-end;

      margin-block: 24px;
      padding-inline: 24px;
    }

    /* Full-screen dialog */
    :host([fullscreen="always"]),
    #dialog[fullscreen-active]:modal {
      --mdw-bg: var(--mdw-color__surface);
      --mdw-shape__size: 0px;

      inset: 0;

      display: grid;
      align-items: stretch;
      grid-template-columns: auto minmax(0, 1fr) auto;
      grid-template-rows: minmax(64px, auto) auto auto minmax(0, 1fr);
      justify-content: stretch;

      block-size: 100%;
      min-block-size: 100%;
      max-block-size: none;
      inline-size: 100%;
      min-inline-size: 0;
      max-inline-size: none;
      padding: 0;

      border-radius: 0;
    }

    :host([fullscreen="always"]:not([open])) {
      transform: translateY(48px);
      transform-origin: center !important;
    }

    @media (width < 600px) {
      :host([fullscreen=""]),
      :host([fullscreen="compact"]) {
        --mdw-bg: var(--mdw-color__surface);
        --mdw-shape__size: 0px;

        inset: 0;

        display: grid;
        align-items: stretch;
        grid-template-columns: auto minmax(0, 1fr) auto;
        grid-template-rows: minmax(64px, auto) auto auto minmax(0, 1fr);
        justify-content: stretch;

        block-size: 100%;
        min-block-size: 100%;
        max-block-size: none;
        inline-size: 100%;
        min-inline-size: 0;
        max-inline-size: none;
        padding: 0;

        border-radius: 0;
      }

      :host([fullscreen=""]:not([open])),
      :host([fullscreen="compact"]:not([open])) {
        transform: translateY(48px);
        transform-origin: center !important;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      :host([fullscreen="always"]) {
        transform: none;

        transition-duration: 0s;
      }

      @media (width < 600px) {
        :host([fullscreen=""]),
        :host([fullscreen="compact"]) {
          transform: none;

          transition-duration: 0s;
        }
      }
    }

    #header-bg {
      grid-column: 1 / -1;
      grid-row: 1;

      background-color: rgb(var(--mdw-color__surface));

      transition: background-color 150ms;
    }

    #header-bg[scrolled] {
      background-color: rgb(var(--mdw-color__surface-container));
    }

    #close {
      align-self: center;
      grid-column: 1;
      grid-row: 1;

      margin-inline-start: 8px;

      z-index: 1;
    }

    #headline[fullscreen-active] {
      align-self: center;
      grid-column: 2;
      grid-row: 1;

      min-inline-size: 0;
      padding-block: 14px;
      padding-inline: 8px;

      z-index: 1;

      font: var(--mdw-typescale__title-large__font);
      letter-spacing: var(--mdw-typescale__title-large__letter-spacing);
    }

    #actions[fullscreen-active] {
      align-self: center;
      grid-column: 3;
      grid-row: 1;

      margin-block: 0;
      padding-inline: 0 12px;

      z-index: 1;
    }

    #cancel[fullscreen-active] {
      display: none;
    }

    #fixed[fullscreen-active] {
      grid-column: 1 / -1;
      grid-row: 2;
    }

    #divider-top[fullscreen-active] {
      grid-column: 1 / -1;
      grid-row: 3;

      padding-block-start: 0;
    }

    #content[fullscreen-active] {
      display: flex;
      flex-direction: column;
      grid-column: 1 / -1;
      grid-row: 4;
      overflow-y: auto;

      min-block-size: 0;
    }

    #slot[fullscreen-active] {
      flex: 1 0 auto;
      overflow-y: visible;

      padding-block: 16px 24px;
    }

    #divider-bottom[fullscreen-active] {
      display: none;
    }
  `
  .events({
    keydown(event) {
      if (event.key === 'Tab') {
        if (!this.native) {
          // Tab trap
          event.preventDefault();
          const tabbables = listTabbables(this.refs.dialog);
          if (event.shiftKey) {
            tabbables.reverse();
          }
          let focusNext = false;
          let focused = false;
          // Find and mark next
          for (const el of tabbables) {
            if (focusNext) {
              if (attemptFocus(el)) {
                focused = true;
                break;
              }
            } else {
              focusNext = el.matches(':focus');
            }
          }
          // Loop
          if (!focused) {
            for (const el of tabbables) {
              if (attemptFocus(el)) {
                return;
              }
            }
          }
        }
        return;
      }

      if (event.key === 'Escape' || event.key === 'Esc') {
        event.preventDefault();
        event.stopPropagation();
        const cancelEvent = new Event('cancel', { cancelable: true });
        if (this.dispatchEvent(cancelEvent)) {
          this.close();
        }
      }
    },
    focusout(event) {
      if (!this.open) return;
      if (this._closing) return;
      if (this.modal || this._fullscreenActive || this.alert) return;
      if (event.relatedTarget === this.refs.scrim) return;

      // Wait until end of event loop cycle to see if focus really is lost
      queueMicrotask(() => {
        if (this.matches(':focus-within')) return;
        const activeElement = document.activeElement;
        if (activeElement && this.contains(activeElement)) {
          return;
        }
        // Focus has left dialog (programmatic?)
        // Invoke cancel without returning focus
        this.close(undefined, false);
      });
    },
    submit(event) {
      if (event.defaultPrevented) return;
      const form = event.target;
      if (form instanceof HTMLFormElement === false) return;
      if (form.method !== 'dialog') return;
      const submitter = /** @type {HTMLInputElement|HTMLButtonElement} */ (event.submitter);
      const returnValue = submitter?.value;
      this.close(returnValue);
    },
  })
  .on({
    fullscreenChanged() {
      this._fullscreenActive = this._shouldFullscreen;
      if (this.open) {
        this.updatePopupPosition();
      }
    },
    openChanged(oldValue, open) {
      if (open) {
        this._dialog.returnValue = '';
      } else {
        this._scrolled = false;
        if (this.refs.content) {
          this.refs.content.scrollTop = 0;
        }
      }
    },
  })
  .childEvents({
    close: {
      '~click'() {
        const cancelEvent = new Event('cancel', { cancelable: true });
        if (this.dispatchEvent(cancelEvent)) {
          this.close('cancel');
        }
      },
    },
    content: {
      '~scroll'(event) {
        if (this._fullscreenActive) {
          this._scrolled = event.currentTarget.scrollTop > 0;
        }
      },
    },
    dialog: {
      cancel(event) {
        event.stopPropagation();
        const cancelEvent = new Event('cancel', { cancelable: true });
        if (!this.dispatchEvent(cancelEvent)) {
          event.preventDefault();
        }
      },
      close(event) {
        event.stopPropagation();
        this.close(this.returnValue);
      },
      '~click'(event) {
        // Track if click on backdrop
        if (event.target !== event.currentTarget) return;
        if (!this.native) return;
        if (!this._dismissOnScrim) return;
        if (event.offsetX >= 0 && event.offsetX < event.currentTarget.offsetWidth
        && event.offsetY >= 0 && event.offsetY < event.currentTarget.offsetHeight) return;
        const cancelEvent = new Event('cancel', { cancelable: true });
        if (!this.dispatchEvent(cancelEvent)) return;
        this.close();
      },
    },
  })
  .extend((Base) => class Dialog extends Base {
    /** @type {InstanceType<ReturnType<PopupMixin>>['updatePopupPosition']} */
    updatePopupPosition(anchor) {
      const wasFullscreen = this._fullscreenActive;
      const active = this._shouldFullscreen;
      const wasFocused = this.open
        && (this.matches(':focus-within') || document.activeElement === this);
      this._fullscreenActive = active;
      if (active) {
        Object.assign(this.style, {
          top: '',
          left: '',
          right: '',
          bottom: '',
          width: '',
          height: '',
          maxWidth: '',
          maxHeight: '',
          transformOrigin: '',
        });
        Object.assign(this._dialog.style, {
          width: '',
          height: '',
        });
      } else {
        super.updatePopupPosition(anchor);
      }
      if (wasFullscreen !== active && wasFocused && !this.matches(':focus-within')) {
        this.focus();
      }
    }

    /** @type {InstanceType<ReturnType<PopupMixin>>['close']} */
    close(returnValue, returnFocus) {
      if (returnValue !== undefined) {
        this._dialog.returnValue = returnValue;
      }
      return super.close(returnValue, returnFocus);
    }
  })
  .autoRegister('mdw-dialog');
