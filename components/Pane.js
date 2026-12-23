import ShapeMixin from '../mixins/ShapeMixin.js';

import Box from './Box.js';

/**
 * Pane is a layout surface used within `mdw-page` to present primary,
 * detail, or supporting content. By default it uses explicit surface
 * containment; set `implicit` to blend into the surrounding background.
 * @see https://m3.material.io/foundations/layout/scaffold/panes
 */
export default Box
  .extend()
  .mixin(ShapeMixin)
  .observe({
    /** When true, omits explicit pane surface background and shape (implicit containment). */
    implicit: 'boolean',
  })
  .css`
    :host {
      --mdw-shape__size: var(--mdw-pane__shape__size, 0);
      --mdw-bg: var(--mdw-color__surface);
      --mdw-ink: var(--mdw-color__on-surface);

      min-block-size: 0;
      min-inline-size: 0;

      background-color: rgb(var(--mdw-bg));
      color: rgb(var(--mdw-ink));
    }

    :host([implicit]) {
      --mdw-shape__size: 0;
      background-color: transparent;
    }
  `
  .autoRegister('mdw-pane');
