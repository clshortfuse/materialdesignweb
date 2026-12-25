import CustomElement from '../core/CustomElement.js';
import { ELEMENT_ANIMATION_TYPE, ELEMENT_STYLE_TYPE } from '../core/customTypes.js';
import AriaToolbarMixin from '../mixins/AriaToolbarMixin.js';
import DelegatesFocusMixin from '../mixins/DelegatesFocusMixin.js';
import SemiStickyMixin from '../mixins/SemiStickyMixin.js';
import ShapeMixin from '../mixins/ShapeMixin.js';
import ThemableMixin from '../mixins/ThemableMixin.js';

/** @param {HTMLElement & {refreshTabIndexes(): void}} appBar */
function refreshTabIndexesIfConnected(appBar) {
  if (appBar.isConnected) {
    appBar.refreshTabIndexes();
  }
}

/**
 * Top App Bars should have a background-color that is identical to
 * `transparent`, though an explicit value allows updating the environment's
 * to match the app bar (eg: color system bar).
 *
 * Top corners are shaped when not scrolling to allow matching with pane, but
 * removed when raised
 */

/**
 * Top app bar provides a consistent place for navigation and actions at the
 * top of the screen. It supports small, medium, and large variants.
 * @see https://m3.material.io/components/top-app-bar/specs
 */
export default CustomElement
  .extend()
  .mixin(ThemableMixin)
  .mixin(ShapeMixin)
  .mixin(AriaToolbarMixin)
  .mixin(SemiStickyMixin)
  .mixin(DelegatesFocusMixin)
  .observe({
    /** Whether the bar is currently raised/elevated (scrolled). */
    _raised: 'boolean',
    /** Headline opacity used when companion region is visible (0..1). */
    _headlineOpacity: { type: 'float', default: 0 },
    /** Headline text displayed in the center area. */
    headline: 'string',
    /** Size variant: 'small' | 'medium' | 'large' or `null` to auto-select. */
    size: { value: /** @type {'small'|'medium'|'large'|null} */ (null) },
    /** Color token name used for ink/background. */
    color: 'string',
    /** Color token to use when the bar is raised. */
    raisedColor: 'string',
  })
  .observe({
    /** Computed style tokens injected for raised-background when `raisedColor` is set. */
    _styles: {
      ...ELEMENT_STYLE_TYPE,
      get({ raisedColor }) {
        if (raisedColor) {
          return '#raised-background:where([raised])'
         + `{background-color:rgb(var(--mdw-color__${raisedColor}))`
         + '}';
        }
        return null;
      },
    },
    /** Animation config for the headline element when companion is visible. */
    _headlineStyle: {
      ...ELEMENT_ANIMATION_TYPE,
      get({ size, _headlineOpacity }) {
        if (size !== 'medium' && size !== 'large') return null;
        return {
          target: 'headline',
          styles: {
            opacity: _headlineOpacity ?? 0,
          },
          timing: {
            duration: 200,
          },
        };
      },
    },
  })
  .expressions({
    /** True when the companion region should be rendered (medium/large). */
    _companionIf({ size }) {
      return size === 'medium' || size === 'large';
    },
  })
  .html`
    <div id=raised-background raised={_raised}></div>
    <slot id=leading name=leading></slot>
    <div id=headline ink={ink} color={color} type-style={typeStyle}>
      {headline}
      <slot id=headline-slot></slot>
    </div>
    <slot id=trailing name=trailing></slot>
    <div mdw-if={_companionIf} id=companion aria-hidden=true size={size} color={color} raised={_raised}>
      <slot id=companion-slot name=companion size={size}>{headline}</slot>
    </div>
  `
  .childEvents({
    leading: {
      slotchange() { refreshTabIndexesIfConnected(this); },
    },
    headline: {
      slotchange() { refreshTabIndexesIfConnected(this); },
    },
    trailing: {
      slotchange() { refreshTabIndexesIfConnected(this); },
    },
    companionSlot: {
      slotchange() { refreshTabIndexesIfConnected(this); },
    },
  })
  .on({
    _scrollListenerPositionYChanged(oldValue, newValue) {
      this._raised = (newValue > this._semiStickyOffsetY);
      if (this.size === 'medium' || this.size === 'large') {
        const max = this.refs.companion.scrollHeight;
        const min = (0.5 * max);
        this._headlineOpacity = Math.max(0, Math.min(1, (newValue - min) / (max - min)));
      }
    },
    _scrollListenerLastIdleChanged() {
      if (this._headlineOpacity > 0) {
        // Fill in opacity on idle
        this._headlineOpacity = 1;
      }
    },
    _semiStickyTranslateYChanged(oldValue, newValue) {
      if (newValue === 0) {
        this._headlineOpacity = 1;
      }
    },
  })
  .css`
    /* https://m3.material.io/components/bottom-app-bar/specs */
    :host {
      --mdw-bg: var(--mdw-color__surface);
      --mdw-ink: var(--mdw-color__on-surface);

      position: sticky;
      inset-block-start: 0;

      display: grid;

      align-items: center;
      gap: 12px;

      grid-auto-flow: row;
      grid-template-rows: minmax(64px,min-content);
      grid-template-columns: minmax(auto,1fr) minmax(0,auto) minmax(auto,1fr);
      overflow-x: clip; /* Clip oversized touch targets to avoid scroll-bars */
      overflow-y: visible;

      box-sizing: border-box;

      /* 16px from icon */
      /* inset = (button.width / 2) - (icon.width / 2) */
      /* paddingInline = 16px - inset */
      /* paddingInlineStart = 16px - ((48px / 2) - (24px / 2)) */
      /* paddingInlineEnd = 16px - ((48px / 2) - (30px / 2)) */

      padding-inline: var(--mdw-pane__padding-inline, 16px);

      pointer-events: auto;

      transform: translateY(0);
      z-index: 5;

      background-color: rgb(var(--mdw-bg));
      color: rgb(var(--mdw-ink));

      transition: grid-template-columns 100ms;
      will-change: transform;
    }

    #raised-background {
      position: absolute;
      inset: 0;

      z-index: -1;

      background-color: transparent;

      transition: background-color 200ms;
    }

    #raised-background:where([raised]) {
      background-color: rgb(var(--mdw-color__surface-container));
    }

    #leading {
      justify-self: flex-start;

      display: flex;
      align-items: center;

      grid-column: 1;
      grid-row: 1;
    }

    #headline {
      display: inline-block;

      overflow: clip hidden;

      max-inline-size: 100%;

      grid-column: 2;
      grid-row: 1;

      font: var(--mdw-typescale__title-large__font);
      letter-spacing: var(--mdw-typescale__title-large__letter-spacing);

      text-overflow: ellipsis;
      text-transform: none;
      white-space: nowrap;
      word-break: break-word;

      transition-duration: 200ms;
      transition-property: transform, opacity, color, background-color;
    }

    #trailing {
      justify-self: flex-end;

      display: flex;
      align-items: center;
      gap: 8px;
      justify-content: flex-end;

      grid-column: 3;
      grid-row: 1;

      color: rgb(var(--mdw-color__on-surface-variant));
    }

    /* Medium */
    #companion {
      position: relative;

      display: flex;
      align-items: flex-end;

      /**
       * Total Height = 112px
       * Bar = 12 + 40 + 12 (64)
       * Companion = 112px - 64
       * Companion Bottom = 20px
       * Companion = 28px
       * Shift up = 1lh - 28px
       */
      /* stylelint-disable-next-line declaration-property-value-disallowed-list */
      margin-block-start: calc(28px - var(--mdw-typescale__headline-small__line-height));
      padding-block-end: 20px;
      padding-inline: 16px;

      background-color: rgb(var(--mdw-bg));

      box-shadow: none;

      font: var(--mdw-typescale__headline-small__font);
      letter-spacing: var(--mdw-typescale__headline-small__letter-spacing);
      white-space: nowrap;
    }

    #companion[size="large"] {
      /**
       * Total Height = 152px
       * Bar = 12 + 40 + 12 (64)
       * Companion = 152px - 64
       * Companion Bottom = 20px
       * Companion = 68px
       * Shift up = 2lh - 68px
       */

      min-block-size: calc(2 * var(--mdw-typescale__headline-medium__line-height));
      /* stylelint-disable-next-line declaration-property-value-disallowed-list */
      margin-block-start: calc(68px - (2 * var(--mdw-typescale__headline-medium__line-height)));

      font: var(--mdw-typescale__headline-medium__font);
      letter-spacing: var(--mdw-typescale__headline-medium__letter-spacing);
      white-space: normal;
    }

    @supports(width: 1lh) {
      #companion {
        /* stylelint-disable-next-line declaration-property-value-disallowed-list */
        margin-block-start: calc(28px - 1lh);
      }

      #companion[size="large"] {
        min-block-size: 2lh;
        /* stylelint-disable-next-line declaration-property-value-disallowed-list */
        margin-block-start: calc(68px - 2lh);
      }
    }

    #companion-slot {
      display: block;
      overflow-x: clip;
      overflow-y: hidden;

      text-overflow: ellipsis;
      text-transform: none;
      word-break: break-word;
    }

    #companion-slot[size="large"] {
      max-block-size: calc(2 * var(--mdw-typescale__headline-medium__line-height));
    }

    @supports(-webkit-line-clamp: 2) {
      #companion-slot[size="large"] {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;

        max-block-size: none;
      }
    }

    :host([size="small"]) {
      gap: 4px;
      grid-template-columns: auto minmax(0, 1fr) auto;
    }

    :host(:is([size="medium"],[size="large"])) #headline {
      opacity: 0;

      will-change: opacity;
    }

    :host(:where([color="none"], [color="transparent"])),
    #companion:where([color="none"], [color="transparent"]) {
      background-color: transparent;
    }

    #companion[raised]:where([color="surface"],[color="none"],[color="transparent"]) {
      background-color: rgb(var(--mdw-color__surface-container));
    }
  `
  .autoRegister('mdw-top-app-bar');
