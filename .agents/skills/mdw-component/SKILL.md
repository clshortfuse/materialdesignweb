---
name: mdw-component
description: "Use when: creating, modifying, refactoring, or reviewing MaterialDesignWeb components in components/*.js; follow committed repo style for CustomElement chains, component helpers, .define, .expressions, .methods, templates, CSS, events, recompose, and autoRegister."
argument-hint: "Component file or component name"
---

# MaterialDesignWeb Component Style

Use this skill for `components/*.js` work in this repository.

This guidance is based on committed repository examples from `HEAD`, not the current working tree: `Button.js`, `Dialog.js`, `Input.js`, `Listbox.js`, `MenuItem.js`, `NavItem.js`, `Slider.js`, `Snackbar.js`, `Table.js`, and `TextArea.js`.

## First Step: Compare Against Committed Style

Before large edits, inspect similar committed components with `git show HEAD:components/<File>.js` or `git grep ... HEAD -- components`. Do not infer repo style from currently modified files unless the task explicitly says to continue those edits.

## File Shape

1. Side-effect component imports first, when needed, e.g. `import './Button.js';`.
2. Core imports next, then mixins, then local component bases.
3. Optional module constants or private helpers may appear before the export.
4. Main export is usually a fluent chain:
   - `export default CustomElement.extend()` for standalone components.
   - `export default Box.extend()`, `List.extend()`, or `ListOption.extend()` when specializing an existing component.
5. End public custom elements with `.autoRegister('mdw-name')`.

## Typical Chain Order

The repo is fluent but not perfectly rigid. Prefer this order unless a nearby committed component does otherwise for a reason:

1. `.extend()`
2. `.mixin(...)` dependencies
3. `.set(...)` for defaults/internal fields
4. `.overrides(...)` when overriding inherited static/component definitions
5. `.observe(...)` for observed/reactive attributes/properties
6. `.define(...)` for instance properties/getters/descriptors
7. `.expressions(...)` for template-only computed values
8. `.methods(...)` for imperative callable actions
9. `.html\`...\``
10. `.recompose(...)` to rearrange generated refs/template
11. `.css\`...\``
12. `.events(...)`, `.childEvents(...)`, `.on(...)` lifecycle hooks; order can vary with readability
13. final `.autoRegister(...)`

Examples from `HEAD`: `Button.js` is compact and follows most of this order; `Input.js`, `MenuItem.js`, and `TextArea.js` split chains where complexity requires it; `NavItem.js` uses `.extend((Base) => class ...)` only for custom class behavior.

## Choosing APIs

- Use `.set(...)` for static defaults, internal state fields, and non-observed values.
- Use `.observe(...)` for public API, reflected attributes, and values that need change callbacks.
- Use `.define(...)` for property-like values, DOM-backed getters, native property forwarding, or descriptors with `get`/`set`.
  - Function shorthand in `.define` is getter-like; treat it as a property, not an action.
- Use `.expressions(...)` for values consumed by templates/attributes, especially values derived from current data.
- Use `.methods(...)` for actions, mutations, imperative public methods, and handlers that perform work.
  - Good examples: `focus()`, `open()`, `close()`, `update(text)`, selection/navigation routines, popup positioning.
  - Avoid putting pure property calculations in `.methods(...)`.

## CustomElement API Coverage

Common component calls from committed code:

- Structure/composition: `.extend(...)`, `.mixin(...)`, `.html\`...\``, `.recompose(...)`, `.css\`...\``, `.autoRegister(...)`.
- State/properties: `.set(...)`, `.observe(...)`, `.define(...)`, `.expressions(...)`, `.methods(...)`.
- Events/lifecycle: `.events(...)`, `.childEvents(...)`, `.rootEvents(...)`, `.on(...)`.
- Overrides/inheritance: `.overrides(...)` and `.undefine(...)`.

Less common but valid component calls:

- `.setStatic(...)`: used when the component class needs static fields, e.g. `ListOption.js` sets `formAssociated: true`.
- `.rootEvents(...)`: used for shadow-root-level events, e.g. `Radio.js` label-like click handling.
- `.undefine(...)`: used by specialized subclasses to remove inherited props, e.g. `Search.js` removing `headline`, `size`, `_headlineStyle`.
- `.extend((Base) => class Name extends Base { ... })`: use only when the component really needs class syntax/custom instance behavior.

Available but not normal component style in committed files:

- `.defineStatic(...)`: exists in `core/CustomElement.js`, but committed components/mixins do not call it.
- `.readonly(...)`, `.props(...)`, `.idl(...)`, `.prop(...)`, `.setPrototype(...)`: available aliases/helpers, but not used as fluent component style in committed component files.
- `.register(...)`: lower-level registration used by `.autoRegister(...)`; prefer `.autoRegister(...)` for public components.
- `.append(...)`: available for appending raw `Composition` parts, but committed components generally use `.html(...)`, `.css(...)`, and `.recompose(...)` instead.
- `.off(...)`, `.onPropChanged(...)`, `.onAttributeChanged(...)` and corresponding off helpers are framework-level tools; prefer `.on({ propChanged() {} })` in components.

## Top-Level Helpers and Constants

Top-level helpers are present in committed components, but they are not the default style for small property logic.

Use private top-level helpers when they are clearly justified:

- Pure reusable algorithms: `Dialog.js` has `listTabbables` and `focusOnTree`.
- DOM utility groups used by getters/methods: `Table.js` has `getByTagName`, `setByTagName`, `createByTagName`, `deleteByTagName`.
- Small shared math/parsing helpers: `Slider.js` has `parseFloat` and `valueAsFraction`.
- Module-wide singleton/constants: `Input.js` has `getSharedPopup`; `TextArea.js` has `DOMString`; `Card.js` has `SUPPORTS_INERT`.

Avoid top-level helpers when:

- The logic is only a single property getter: prefer `.define(...)`.
- The logic is only template interpolation: prefer `.expressions(...)`.
- The logic mutates instance state or DOM as an action: prefer `.methods(...)`.
- The helper would need exporting only to support one component; keep helpers private unless there is an intentional shared API.

## Template and Recompose

- Prefer declarative `.html\`...\`` with `id` values for refs.
- Use `mdw-if={...}` for optional shadow DOM when this matches nearby components.
- Use `.recompose(...)` for structural changes that cannot be expressed cleanly in `.html`, such as moving inherited refs, adding generated wrappers, or wiring ARIA attributes.
- Keep `refs` destructuring focused and readable.
- When inserting moved refs, avoid inserting a fragment before a node that is contained in the same fragment; use a stable unmoved placeholder if needed.

## Events and Lifecycle

- Use `.events(...)` for host-level DOM events.
- Use `.childEvents({ refName: { event() {} } })` for ref-specific events.
- Use `.on(...)` for component lifecycle and observed-property callbacks such as `connected`, `disconnected`, and `<prop>Changed`.
- Keep `.on(...)` low in the chain near events/childEvents, unless a committed peer puts it earlier for a specific reason.
- Event handlers can call `.methods(...)` actions, but keep pure checks local unless reused.

## CSS

- Include Material spec comments when a committed peer does.
- Prefer component-scoped selectors (`:host`, `#ref`, state attributes).
- Use CSS custom properties and existing tokens instead of hard-coded one-off design values where possible.
- Follow repo spacing: blank lines separate logical CSS groups; keep state selectors near the base selector they modify.

## Component Review Checklist

Before finishing a component edit, verify:

- [ ] **Committed peer checked**: compared against `HEAD:components/<similar>.js`, not only current modified files.
- [ ] **Chain order fits repo style**: setup/properties before template/CSS/events; `.on(...)` is low with lifecycle/event wiring.
- [ ] **API choice is correct**:
  - [ ] property-like values are `.define(...)` or `.expressions(...)`, not `.methods(...)`.
  - [ ] callable actions/mutations are `.methods(...)`.
  - [ ] inherited callable hooks are implemented with `.overrides(...)`, not `.define(...)`.
- [ ] **No accidental public surface**: avoid new public getters/methods unless authors or other components truly need them.
- [ ] **Helpers are justified**: top-level helpers are reusable algorithms/shared module state; tiny one-use checks stay inline.
- [ ] **DOM reads are scoped**: avoid broad `querySelectorAll(...)`, `Array.from(...)`, and live DOM scans in hot paths unless matching committed precedent and necessary.
- [ ] **Observers/listeners are scoped and cleaned up**: no broad `MutationObserver({ subtree: true })` or global listener without a narrow reason and cleanup.
- [ ] **Template changes are minimal**: use `.html(...)` for new structure and `.recompose(...)` only for inherited/generated refs.
- [ ] **Validation done**: lint touched component(s), check diagnostics, and browser/build-test visual or interactive changes.

## Validation

After editing a component:

1. Run ESLint for touched files.
2. Check editor diagnostics.
3. Build the affected demo or full demo bundle when component output changes.
4. Browser-check UI changes when behavior, layout, animation, or ARIA changes.
