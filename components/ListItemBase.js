// https://www.w3.org/WAI/ARIA/apg/patterns/listbox/

import './Box.js';
import './CheckboxIcon.js';
import './RadioIcon.js';
import './Divider.js';
import './Icon.js';

import CustomElement from '../core/CustomElement.js';
import AriaReflectorMixin from '../mixins/AriaReflectorMixin.js';
import HyperlinkMixin from '../mixins/HyperlinkMixin.js';
import RippleMixin from '../mixins/RippleMixin.js';
import StateMixin from '../mixins/StateMixin.js';
import ThemableMixin from '../mixins/ThemableMixin.js';

/**
 * Shared non-expandable row implementation for list items and list options.
 * Concrete components extend this class and register their own element names.
 */
export default CustomElement
  .extend()
  .mixin(ThemableMixin)
  .mixin(StateMixin)
  .mixin(RippleMixin)
  .mixin(AriaReflectorMixin)
  .mixin(HyperlinkMixin)
  .set({
    /** ARIA role applied to the host element (default: 'listitem'). */
    _ariaRole: 'listitem',

    /** When true, draw the Material state layer for interactive feedback. */
    stateLayer: true,
  })
  .observe({
    /** Leading slot content or shorthand string. */
    leading: 'string',

    /** Avatar label or shorthand content for a leading avatar. */
    avatar: 'string',

    /** Color token used for the avatar container (default: primary-container). */
    avatarColor: { value: 'primary-container' },

    /** Image source for the avatar. */
    avatarSrc: 'string',

    /** Image source URL for a leading image in the list item. */
    src: 'string',

    /** Alt text for the leading image. */
    alt: 'string',

    /** Icon name for a leading icon. */
    icon: 'string',

    /** Ink/color token used for the leading icon. */
    iconInk: 'string',

    /** External image/SVG source for the leading icon. */
    iconSrc: 'string',

    /** Icon variation (e.g., 'filled'). */
    iconVariation: 'string',

    /** Checkbox shorthand name or placement class for a selectable leading checkbox. */
    checkbox: 'string',

    /** Radio shorthand name or placement class for a selectable leading radio. */
    radio: 'string',

    /** Selection color token used when item is selected (default: primary). */
    selectionColor: { value: 'primary' },

    /** Selection state for the item. */
    selected: 'boolean',

    /** Supporting text (secondary line) for the list item. */
    supporting: 'string',

    /** Trailing text slot or shorthand. */
    trailing: 'string',

    /** Trailing icon name. */
    trailingIcon: 'string',

    /** Ink/color token for the trailing icon. */
    trailingIconInk: 'string',

    /** External image/SVG source for the trailing icon. */
    trailingIconSrc: 'string',

    /** Divider style identifier (e.g., 'inset'). */
    divider: 'string',

    /** If true, indicates the list item contains video content and adjusts layout. */
    video: 'boolean',

    /** Number of text lines the item should reserve for content (integer). */
    lines: 'integer',

    /** Internal flag set when supporting content is provided via slot. */
    _supportingSlotted: 'boolean',
  })
  .observe({
    // Alias since not form-associated
    disabledState({ disabled }) {
      return disabled;
    },
  })
  .expressions({
    _anchorHref({ disabledState, href }) {
      return disabledState ? null : href;
    },
    isInteractive({ href }) {
      return href != null;
    },
    _showStateLayer({ _ariaRole, href, stateLayer }) {
      return stateLayer && (_ariaRole === 'none' || href != null);
    },
    _showRippleContainer({ _ariaRole, disabledState, href }) {
      return !disabledState && (_ariaRole === 'none' || href != null);
    },
    hasSupporting() {
      return Boolean(this.supporting || this._supportingSlotted);
    },
    checkboxClass() {
      return this.checkbox || 'leading';
    },
    radioClass() {
      return this.radio || 'leading';
    },
    computedIconVariation({ iconVariation }) {
      return iconVariation ?? 'filled';
    },
  })
  .html`
    <div id=row>
      <mdw-checkbox-icon id=checkbox mdw-if={checkbox} aria-hidden=true class={checkboxClass} color={selectionColor} disabled={disabledState} icon=check selected={selected}></mdw-checkbox-icon>
      <mdw-radio-icon id=radio mdw-if={radio} aria-hidden=true class={radioClass} disabled={disabledState} ink={selectionColor} selected={selected}></mdw-radio-icon>
      <mdw-box mdw-if={avatar} id=avatar color={avatarColor} x=center y=center type-style=title-medium src={avatarSrc}
        aria-hidden=true>{avatar}</mdw-box>
      <mdw-icon mdw-if={icon} id=icon ink={iconInk} src={iconSrc} aria-hidden=true icon={icon} variation={computedIconVariation}></mdw-icon>
      <img id=img mdw-if={src} src={src} alt={alt} video={video} />
      <slot name=leading>{leading}</slot>
      <div id=content has-supporting={hasSupporting} lines={lines}>
        <slot id=slot></slot>
        <slot id=supporting name=supporting class=text lines={lines}>{supporting}</slot>
      </div>
      <mdw-icon mdw-if={trailingIcon} id=trailing-icon ink={trailingIconInk} src={trailingIconSrc} aria-hidden=true icon={trailingIcon}></mdw-icon>
      <slot id=trailing name=trailing role=note>{trailing}</slot>
    </div>
    <mdw-divider mdw-if={divider} id=divider divider={divider}></mdw-divider>
  `
  .recompose(({
    refs: {
      anchor,
      rippleContainer,
      row,
      state,
    },
  }) => {
    anchor.setAttribute('mdw-if', '{href}');
    anchor.setAttribute('href', '{_anchorHref}');
    anchor.setAttribute('aria-labelledby', 'content');
    row.append(
      state,
      rippleContainer,
    );
    state.setAttribute('mdw-if', '{_showStateLayer}');
    state.setAttribute('state-disabled', 'focus hover');
    rippleContainer.setAttribute('mdw-if', '{_showRippleContainer}');
  })
  .css`
    /* https://m3.material.io/components/lists/specs */

    :host {
      --mdw-shape__size: 0px;
      /* Grid does not auto collapse columns, leaving gaps */

      display: grid;
      grid-template-rows: minmax(0, min-content);

      border: none;

      cursor: auto;

      outline: none;

      color: inherit;

      text-decoration: none;
    }

    #row {
      position: relative;

      grid-area: 1 / 1;

      display: flex;
      align-items: center;
      gap: 16px;

      box-sizing: border-box;
      min-block-size: 48px;
      overflow: hidden;

      padding-block: 8px;
      padding-inline: 16px;

      border-radius: inherit;
    }

    :host(:where([color])) {
      background-color: rgb(var(--mdw-bg));
      color: rgb(var(--mdw-ink));
    }

    :host(:is([color="none"],[color="transparent"])) {
      background-color: transparent;
      color: inherit;
    }

    :host([ink]) {
      color: rgb(var(--mdw-ink));
    }

    :host([href]) {
      cursor: pointer;
    }

    #anchor {
      position: relative;

      grid-area: 1 / 1;

      z-index: 1;

      outline: none;

      color: inherit;
    }

    :host([video]) #row {
      padding-inline-start: 0;
    }

    :host([lines="3"]) #row {
      align-items: flex-start;

      padding-block: calc(12px + (var(--mdw-density, 0) * 2px));
    }

    #content {
      display: inline-flex;
      align-items: flex-start;
      flex-direction: column;
      justify-content: center;

      flex: 1;

      box-sizing: border-box;
      min-block-size: calc(40px + (var(--mdw-density, 0) * 4px));
      min-inline-size: 0;

      padding-block: calc(8px + (var(--mdw-density, 0) * 2px));
    }

    #content:is([has-supporting], [lines="2"]) {
      min-block-size: calc(56px + var(--mdw-density, 0) * 2px);
      padding-block: calc(4px + var(--mdw-density, 0) * 2px);
    }

    #content:is([lines="3"]) {
      min-block-size: calc(56px + var(--mdw-density, 0) * 2px);
      padding-block: calc(var(--mdw-density, 0) * 2px);
    }

    #icon,
    #trailing-icon {
      font-size: 24px;
    }

    #divider {
      position: absolute;
      inset-block-end: 0;
      inset-inline: 0;

      display: block;

      color: rgb(var(--mdw-color__surface-container-highest));
    }

    #divider[divider="inset"] {
      padding-inline: 16px 24px;
    }

    #slot {
      max-block-size: var(--mdw-typescale__body-large__line-height) * 2;

      /* background-color: rgba(255,0,0,0.10); */

      color: rgb(var(--mdw-ink, var(--mdw-color__on-surface)));

      font: var(--mdw-typescale__body-large__font);
      letter-spacing: var(--mdw-typescale__body-large__letter-spacing);
    }

    #supporting {
      max-block-size: calc(var(--mdw-typescale__body-medium__line-height) * 2);

      /* background-color: rgba(0,255,0,0.10); */

      color: rgb(var(--mdw-color__on-surface-variant));

      font: var(--mdw-typescale__body-medium__font);
      letter-spacing: var(--mdw-typescale__body-medium__letter-spacing);
    }

    #trailing {
      color: rgb(var(--mdw-color__on-surface-variant));

      font: var(--mdw-typescale__label-small__font);
      letter-spacing: var(--mdw-typescale__label-small__letter-spacing);
    }

    #slot, #supporting {
      display: block;
      overflow-x: hidden;
      overflow-y: hidden;

      text-align: start;
      text-overflow: ellipsis;
      text-transform: none;
      white-space: normal;
      word-break: break-word;
    }

    #supporting[lines="2"] {
      min-block-size: var(--mdw-typescale__body-medium__line-height);
      max-block-size: var(--mdw-typescale__body-medium__line-height);
    }

    #supporting[lines="3"] {
      min-block-size: calc(var(--mdw-typescale__body-medium__line-height) * 2);
      max-block-size: calc(var(--mdw-typescale__body-medium__line-height) * 2);

      white-space: pre-line;
    }

    @supports(width: 1lh) {
      #slot {
        max-block-size: 1lh;
      }

      #supporting {
        max-block-size: 2lh;
      }

      #supporting[lines="2"] {
        min-block-size: 1lh;
        max-block-size: 1lh;
      }

      #supporting[lines="3"] {
        min-block-size: 2lh;
        max-block-size: 2lh;
      }
    }

    @supports(-webkit-line-clamp:1) {
      #slot {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 1;
      }

      #supporting {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }

      #supporting[lines="2"] {
        -webkit-line-clamp: 1;
      }
    }

    #avatar {
      block-size: 40px;
      inline-size: 40px;

      border-radius: 50%;
    }

    #img {
      block-size: 56px;
      max-block-size: 56px;
      inline-size: 56px;
      max-inline-size: 56px;

      object-fit: cover;
      object-position: center center;
    }

    #img[video] {
      block-size: 64px;
      max-block-size: 64px;
      inline-size: 114px;
      max-inline-size: 114px;
    }

    #checkbox {
      /* stylelint-disable-next-line declaration-property-value-disallowed-list */
      margin: 3px;
    }

    #radio {
      /* stylelint-disable-next-line declaration-property-value-disallowed-list */
      margin: 2px;
    }

    .trailing {
      order: 1;
    }

    :host([disabled]) {
      opacity: 0.38;

      color: rgb(var(--mdw-color__on-surface));
    }
  `
  .childEvents({
    supporting: {
      /** @param {Event & {currentTarget: HTMLSlotElement}} event */
      slotchange({ currentTarget }) {
        this._supportingSlotted = currentTarget.assignedNodes().length !== 0;
      },
    },
  })
  .on({
    disabledStateChanged(oldValue, newValue) {
      this.updateAriaProperty('ariaDisabled', newValue ? 'true' : 'false');
    },
  });
