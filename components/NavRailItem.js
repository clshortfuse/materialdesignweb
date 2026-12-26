/* https://m3.material.io/components/navigation-rail/specs */

import NavItem from './NavItem.js';

/**
 * A navigation rail item represents a destination within a navigation rail,
 * showing an icon and optional label for vertical navigation on larger screens.
 * @see https://m3.material.io/components/navigation-rail/specs
 */
export default NavItem
  .extend()
  .observe({
    /** When true, render the horizontal M3 Expressive expanded layout. */
    expanded: 'boolean',
    /** When true in expanded mode, stretch the active indicator pill to fill the rail width instead of hugging content. */
    fullWidth: 'boolean',
  })
  .css`
    :host {
      grid-auto-rows: minmax(20px, auto);

      inline-size: 100%;
      min-block-size: 56px;
      flex: none;
      padding-inline: 4px;
    }

    :host(:not([expanded])) {
      font: var(--mdw-typescale__label-medium__font);
      letter-spacing: var(--mdw-typescale__label-medium__letter-spacing);
    }

    #slot {
      overflow-wrap: anywhere;

      word-break: break-all;
      word-break: break-word;
    }

    #badge {
      max-inline-size: 40px;
      grid-column: 1 / 2;
    }

    :host([show-label="never"]) {
      --mdw-nav-item__offset-y: 0;
    }

    :host(:not([expanded])) #slot[show-label="never"] {
      display: none;
    }

    :host([expanded]) {
      align-items: center;
      justify-content: start;
      gap: 0 8px;
      grid-template: "icon label" 56px / 24px var(--mdw-nav-rail-item__label-size, minmax(0, auto));
      justify-items: start;

      padding-inline: 16px;

      text-align: start;
    }

    :host([expanded][badge]) {
      grid-template: "icon label badge" 56px / 24px var(--mdw-nav-rail-item__label-size, minmax(0, auto)) auto;
    }

    :host([full-width]) {
      --mdw-nav-rail-item__label-size: 1fr;
    }

    :host([expanded]) #shape,
    :host([expanded]) #icon,
    :host([expanded]) #slot {
      transform: none;
    }

    :host([expanded]) #shape {
      inset-block: 0;
      inset-inline: -16px;

      inline-size: auto;
      max-inline-size: none;
      grid-column: 1 / -1;
      grid-row: 1;
    }

    :host([expanded]) #slot {
      position: relative;

      display: block;
      overflow: hidden;

      max-inline-size: 100%;
      grid-area: label;

      z-index: 3;

      text-overflow: ellipsis;
      white-space: nowrap;
    }

    :host([expanded][active]) #badge:not(:empty),
    :host([expanded]) #badge {
      position: static;

      max-inline-size: none;
      grid-area: badge;
      margin: 0;

      transform: scale(var(--mdw-badge__scale));
    }

    :host([expanded]) #badge:not([badge]) {
      display: none;
    }
  `
  .autoRegister('mdw-nav-rail-item');
