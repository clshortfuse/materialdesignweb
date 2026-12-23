import { ELEMENT_STYLE_TYPE } from '../core/customTypes.js';

import Box from './Box.js';

/**
 * Grid layout for arranging content into responsive columns.
 * @see https://m3.material.io/foundations/layout/grids-spacing/grids
 */
export default Box
  .extend()
  .observe({
    /** Enable CSS grid layout for children. */
    grid: 'boolean',
    /** Explicit number of columns; when set, overrides responsive breakpoints. */
    columns: 'integer',
  })
  .expressions({
    _isFlex({ block, grid }) {
      return !block && !grid;
    },
  })
  .observe({
    _styles: {
      ...ELEMENT_STYLE_TYPE,
      get({ columns }) {
        if (!columns || columns <= 0) return '';
        return `:host{--mdw-grid__columns:${columns}}`;
      },
    },
  })
  .recompose(({ refs: { slot } }) => {
    slot.setAttribute('grid', '{grid}');
    slot.setAttribute('flex', '{_isFlex}');
  })
  .css`
    /* https://m3.material.io/foundations/layout/grids-spacing/grids */

    :host {
      --mdw-grid__columns: initial;
      --mdw-grid__columns__4: initial;
      --mdw-grid__columns__8: initial;
      --mdw-grid__columns__12: initial;
      --mdw-grid__columns__custom: initial;

      display: grid;
      gap: 0 16px; /* Gutters */
      container-type: inline-size;
    }

    :host([y="start"]) { align-items: flex-start; }
    :host([y="end"]) { align-items: flex-end; }
    :host([y="center"]) { align-items: center; }
    :host([y="between"]) { align-items: space-between; }
    :host([y="around"]) { align-items: space-around; }
    :host([y="stretch"]) { align-items: stretch; }
    :host([x="start"]) { justify-content: flex-start; }
    :host([x="end"]) { justify-content: flex-end; }
    :host([x="center"]) { justify-content: center; }
    :host([x="between"]) { justify-content: space-between; }
    :host([x="stretch"]) { justify-content: stretch; }

    :host([columns="4"]) {
      --mdw-grid__columns: 4;
      --mdw-grid__columns__4: 1;
      --mdw-grid__columns__8: 0;
      --mdw-grid__columns__12: 0;
      --mdw-grid__columns__custom: 0;
    }

    :host([columns="8"]) {
      --mdw-grid__columns: 8;
      --mdw-grid__columns__4: 0;
      --mdw-grid__columns__8: 1;
      --mdw-grid__columns__12: 0;
      --mdw-grid__columns__custom: 0;
    }

    :host([columns="12"]) {
      --mdw-grid__columns: 12;
      --mdw-grid__columns__4: 0;
      --mdw-grid__columns__8: 0;
      --mdw-grid__columns__12: 1;
      --mdw-grid__columns__custom: 0;
    }

    :host([columns]:not([columns="4"]):not([columns="8"]):not([columns="12"])) {
      --mdw-grid__columns__4: 0;
      --mdw-grid__columns__8: 0;
      --mdw-grid__columns__12: 0;
      --mdw-grid__columns__custom: 1;
    }

    #slot {
      --mdw-grid__auto-columns: 4;
      --mdw-grid__auto-columns__4: 1;
      --mdw-grid__auto-columns__8: 0;
      --mdw-grid__auto-columns__12: 0;
      --mdw-grid__resolved-columns: var(--mdw-grid__columns, var(--mdw-grid__auto-columns));
      --mdw-grid__resolved-columns__4: var(--mdw-grid__columns__4, var(--mdw-grid__auto-columns__4));
      --mdw-grid__resolved-columns__8: var(--mdw-grid__columns__8, var(--mdw-grid__auto-columns__8));
      --mdw-grid__resolved-columns__12: var(--mdw-grid__columns__12, var(--mdw-grid__auto-columns__12));
      --mdw-grid__resolved-columns__custom: var(--mdw-grid__columns__custom, 0);

      display: grid;
      align-items: inherit;
      gap: inherit;
      grid-auto-flow: row;
      grid-template-columns: repeat(var(--mdw-grid__resolved-columns), 1fr);
      justify-content: inherit;
      justify-items: inherit;
    }

    @container (min-width: 600px) {
      #slot {
        --mdw-grid__auto-columns: 8;
        --mdw-grid__auto-columns__4: 0;
        --mdw-grid__auto-columns__8: 1;
        --mdw-grid__auto-columns__12: 0;
      }
    }

    @container (min-width: 1200px) {
      #slot {
        --mdw-grid__auto-columns: 12;
        --mdw-grid__auto-columns__4: 0;
        --mdw-grid__auto-columns__8: 0;
        --mdw-grid__auto-columns__12: 1;
      }
    }

    /* stylelint-disable selector-max-universal, rule-selector-property-disallowed-list -- slotted grid items carry author col-span attributes */
    ::slotted(*) {
      --mdw-grid__column-count: var(--mdw-grid__resolved-columns);
      --mdw-grid__column-count__4: var(--mdw-grid__column-count);
      --mdw-grid__column-count__8: var(--mdw-grid__column-count);
      --mdw-grid__column-count__12: var(--mdw-grid__column-count);
      grid-column: auto / span calc(
        (min(var(--mdw-grid__column-count__4), 4) * var(--mdw-grid__resolved-columns__4))
        + (min(var(--mdw-grid__column-count__8), 8) * var(--mdw-grid__resolved-columns__8))
        + (min(var(--mdw-grid__column-count__12), 12) * var(--mdw-grid__resolved-columns__12))
        + (min(var(--mdw-grid__column-count), var(--mdw-grid__resolved-columns)) * var(--mdw-grid__resolved-columns__custom))
      );
    }
    ::slotted([col-span="1"]) { --mdw-grid__column-count: 1; }
    ::slotted([col-span="2"]) { --mdw-grid__column-count: 2; }
    ::slotted([col-span="3"]) { --mdw-grid__column-count: 3; }
    ::slotted([col-span="4"]) { --mdw-grid__column-count: 4; }
    ::slotted([col-span="5"]) { --mdw-grid__column-count: 5; }
    ::slotted([col-span="6"]) { --mdw-grid__column-count: 6; }
    ::slotted([col-span="7"]) { --mdw-grid__column-count: 7; }
    ::slotted([col-span="8"]) { --mdw-grid__column-count: 8; }
    ::slotted([col-span="9"]) { --mdw-grid__column-count: 9; }
    ::slotted([col-span="10"]) { --mdw-grid__column-count: 10; }
    ::slotted([col-span="11"]) { --mdw-grid__column-count: 11; }
    ::slotted([col-span="12"]) { --mdw-grid__column-count: 12; }

    ::slotted([col-span="25%"]) { --mdw-grid__column-count: calc(var(--mdw-grid__resolved-columns) / 4); }
    ::slotted([col-span="50%"]) { --mdw-grid__column-count: calc(var(--mdw-grid__resolved-columns) / 2); }
    ::slotted([col-span="100%"]) { --mdw-grid__column-count: calc(var(--mdw-grid__resolved-columns)); }

    ::slotted([col-span-4="1"]) { --mdw-grid__column-count__4: 1; }
    ::slotted([col-span-4="2"]) { --mdw-grid__column-count__4: 2; }
    ::slotted([col-span-4="3"]) { --mdw-grid__column-count__4: 3; }
    ::slotted([col-span-4="4"]) { --mdw-grid__column-count__4: 4; }
    ::slotted([col-span-8="1"]) { --mdw-grid__column-count__8: 1; }
    ::slotted([col-span-8="2"]) { --mdw-grid__column-count__8: 2; }
    ::slotted([col-span-8="3"]) { --mdw-grid__column-count__8: 3; }
    ::slotted([col-span-8="4"]) { --mdw-grid__column-count__8: 4; }
    ::slotted([col-span-8="5"]) { --mdw-grid__column-count__8: 5; }
    ::slotted([col-span-8="6"]) { --mdw-grid__column-count__8: 6; }
    ::slotted([col-span-8="7"]) { --mdw-grid__column-count__8: 7; }
    ::slotted([col-span-8="8"]) { --mdw-grid__column-count__8: 8; }
    ::slotted([col-span-12="1"]) { --mdw-grid__column-count__12: 1; }
    ::slotted([col-span-12="2"]) { --mdw-grid__column-count__12: 2; }
    ::slotted([col-span-12="3"]) { --mdw-grid__column-count__12: 3; }
    ::slotted([col-span-12="4"]) { --mdw-grid__column-count__12: 4; }
    ::slotted([col-span-12="5"]) { --mdw-grid__column-count__12: 5; }
    ::slotted([col-span-12="6"]) { --mdw-grid__column-count__12: 6; }
    ::slotted([col-span-12="7"]) { --mdw-grid__column-count__12: 7; }
    ::slotted([col-span-12="8"]) { --mdw-grid__column-count__12: 8; }
    ::slotted([col-span-12="9"]) { --mdw-grid__column-count__12: 9; }
    ::slotted([col-span-12="10"]) { --mdw-grid__column-count__12: 10; }
    ::slotted([col-span-12="11"]) { --mdw-grid__column-count__12: 11; }
    ::slotted([col-span-12="12"]) { --mdw-grid__column-count__12: 12; }
    /* stylelint-enable selector-max-universal, rule-selector-property-disallowed-list */
  `
  .autoRegister('mdw-grid');
