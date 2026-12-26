/**
 * @template K
 * @typedef {K extends keyof ARIAMixin ? ARIAMixin[K] extends string ? K : never : never} StringKeyOfARIAMixin
 */

/**
 * Reflects ARIA-like properties to ElementInternals.
 * @param {typeof import('../core/CustomElement.js').default} Base
 */
export default function AriaReflectorMixin(Base) {
  return Base
    .observe({
      /** Role string mirrored to ARIA `role` property/attribute. */
      _ariaRole: 'string',

      /** Reads authored role changes for components that enforce fixed roles. */
      _ariaRoleAttribute: { attr: 'role', reflect: 'read' },
    })
    .set({
      /** Role attribute captured by components that enforce fixed roles. */
      _authoredAriaRole: null,

      /** Prevents internal role reflection from being treated as authored. */
      _updatingAriaRole: false,
    })
    .methods({
      /**
       * @param {keyof HTMLElement & keyof ElementInternals} name
       */
      readAriaProperty(name) {
        /** @type {string} */
        let attrName = name;
        if (attrName.startsWith('aria')) {
          attrName = `aria-${attrName.slice(4).toLowerCase()}`;
        }
        return this.getAttribute(attrName)
          ?? this[name]
          ?? this.elementInternals?.[name]
          ?? null;
      },
      /**
       * @template {StringKeyOfARIAMixin<keyof ARIAMixin>} K
       * @param {K} name
       * @param {ARIAMixin[K]} value
       */
      updateAriaProperty(name, value) {
        this.elementInternals[name] = value;
      },
    })
    .on({
      _ariaRoleChanged(oldValue, newValue) {
        this.updateAriaProperty('role', newValue);
      },
      constructed() {
        this.updateAriaProperty('role', this._ariaRole);
      },
    });
}
