---
name: mdw-mixin
description: "Use when: creating, modifying, refactoring, or reviewing MaterialDesignWeb mixins in mixins/*.js; follow committed repo style for mixin factories, Base fluent chains, dependencies, observers, .define, .expressions, .methods, templates, CSS, events, lifecycle, and helper placement."
argument-hint: "Mixin file or mixin name"
---

# MaterialDesignWeb Mixin Style

Use this skill for `mixins/*.js` work in this repository.

This guidance is based on committed repository examples from `HEAD`, not the current working tree: `ControlMixin.js`, `FormAssociatedMixin.js`, `HyperlinkMixin.js`, `InputMixin.js`, `PopupMixin.js`, `RippleMixin.js`, plus top-level helper usage observed in `KeyboardNavMixin.js`, `ResizeObserverMixin.js`, `ScrollListenerMixin.js`, `ThemableMixin.js`, and `TypographyMixin.js`.

## First Step: Compare Against Committed Style

Before large edits, inspect similar committed mixins with `git show HEAD:mixins/<File>.js` or `git grep ... HEAD -- mixins`. Do not infer repo style from currently modified files unless the task explicitly says to continue those edits.

## File Shape

1. Import core utilities first.
2. Import dependent mixins and side-effect components next.
3. Define module constants, typedefs, WeakSets/WeakMaps, or private helper functions only when justified.
4. Export a default mixin factory:
   - `export default function SomeMixin(Base) { return Base ... }`
5. Mixins do not call `.autoRegister(...)`.

## Mixin Factory Pattern

Typical form:

- `export default function XMixin(Base) { return Base ... }`
- Chain may start with dependency mixins, e.g. `InputMixin` uses `.mixin(ControlMixin)`, `PopupMixin` uses `.mixin(DelegatesFocusMixin)` and `.mixin(ResizeObserverMixin)`, `HyperlinkMixin` uses `.mixin(NavigationListenerMixin)`.
- Return the chained class directly; avoid side effects outside the mixin unless module-level listeners/singletons are part of the design.

## Typical Chain Order

The committed mixins vary by complexity. Prefer this shape:

1. `.mixin(...)` dependencies
2. `.set(...)` internal defaults/state fields
3. `.observe(...)` public attributes/properties and computed observers
4. `.define(...)` property-like getters/descriptors
5. `.expressions(...)` template-only computed values
6. `.methods(...)` imperative behavior/actions
7. `.html\`...\`` when the mixin contributes shadow DOM
8. `.recompose(...)` when wiring/moving generated refs
9. `.css\`...\`` when the mixin contributes styling
10. `.events(...)`, `.childEvents(...)`, `.on(...)` for host/ref/lifecycle behavior

Examples:

- `HyperlinkMixin.js`: dependency mixin, observed URL properties, `.define(...)` URL descriptors, anchor template, `toString()` method.
- `RippleMixin.js`: internal defaults, ref getter in `.define(...)`, imperative ripple methods, template, host events, lifecycle hooks, CSS.
- `PopupMixin.js`: dependencies, public state observers, internal `.set(...)`, `_dialog` getter, template expression, large action methods, template/CSS/ref events.
- `InputMixin.js` and `ControlMixin.js`: multiple observe/method blocks are acceptable when grouping related behavior.

## Choosing APIs

- Use `.set(...)` for non-observed private fields, caches, flags, and default settings.
- Use `.observe(...)` for public API, reflected attrs, and values requiring parser/changed callbacks.
- Use `.define(...)` for property-like getters/descriptors and native element forwarding.
  - Function shorthand in `.define(...)` is getter-like; it should read like a property.
- Use `.expressions(...)` only for template-bound computed values.
- Use `.methods(...)` for actions/mutations/imperative APIs.
  - Good examples: `updatePopupPosition`, `showModal`, `close`, `triggerRipple`, form callbacks, state synchronization methods.
  - Avoid pure predicate/getter helpers in `.methods(...)` unless the repo already models that exact API as callable behavior.

## CustomElement API Coverage

Common mixin calls from committed code:

- Composition/dependencies: `.mixin(...)`, `.html\`...\``, `.recompose(...)`, `.css\`...\``.
- State/properties: `.set(...)`, `.observe(...)`, `.define(...)`, `.expressions(...)`, `.methods(...)`.
- Events/lifecycle: `.events(...)`, `.childEvents(...)`, `.rootEvents(...)`, `.on(...)`.
- Inheritance hooks: `.overrides(...)` when a mixin supplies default methods expected to be overridden.

Less common but valid mixin calls:

- `.setStatic(...)`: used when a mixin must set class-level flags, e.g. `FormAssociatedMixin.js` sets `formAssociated: true`.
- `.rootEvents(...)`: used for shadow-root-level event delegation, e.g. `NavigationListenerMixin.js`, `ControlMixin.js`, and `InputMixin.js`.
- Multiple `.observe(...)`, `.methods(...)`, or `.define(...)` blocks are acceptable when grouping native-platform behavior.

Available but not normal mixin style in committed files:

- `.defineStatic(...)`: exists in `core/CustomElement.js`, but committed mixins/components do not call it; use `.setStatic(...)` for simple class flags.
- `.readonly(...)`, `.props(...)`, `.idl(...)`, `.prop(...)`, `.setPrototype(...)`: available framework APIs, but not used as fluent mixin style in committed mixin files.
- `.register(...)` / `.autoRegister(...)`: mixins should not register elements.
- `.append(...)`: available for raw `Composition` parts; prefer `.html(...)`, `.css(...)`, or `.recompose(...)` unless matching an existing committed pattern.
- `.off(...)`, `.onPropChanged(...)`, `.onAttributeChanged(...)` and corresponding off helpers are framework-level tools; prefer `.on({ propChanged() {} })` or observer `changedCallback` patterns inside mixins.

## Top-Level Helpers and Constants

Top-level helpers/constants are common in mixins when they represent shared module state or reusable algorithms. They are more common in mixins than in simple components.

Use private module-level definitions for:

- Descriptor factories: `HyperlinkMixin.js` uses `buildHyperlinkDefinition(name)` for repeated `.define(...)` URL properties.
- Global/shared state: `PopupMixin.js` uses `OPEN_POPUPS`; `InputMixin.js` uses WeakSets for redispatched/root click events.
- Browser capability constants: `PopupMixin.js` uses `supportsHTMLDialogElement`.
- Shared observer/event helpers: `PopupMixin.js` has `onWindowResize`, `onNavMouseDown`, `onPopState`, `onBeforeUnload`.
- Shared observer option objects: `InputMixin.js`, `FormAssociatedMixin.js`, and `TextArea.js` use `DOMString`-style constants.

Avoid top-level helpers when:

- The behavior is only used once and is clearer inline.
- The value is instance-specific and property-like: prefer `.define(...)`.
- The code mutates the component and is intended as public/overrideable behavior: prefer `.methods(...)`.
- Exporting a helper would create an accidental API. Keep helpers private unless there is an explicit cross-file contract.

## Dependencies and Extension Points

- A mixin can require a stronger `Base` type in JSDoc when it depends on another mixin, e.g. `InputMixin` documents `ReturnType<...StateMixin...>`.
- Provide extension points as `.define(...)` properties or `.methods(...)` actions based on how they should be consumed.
- Use underscore-prefixed names for internal properties/ref getters when committed peers do (`_dialog`, `_anchor`, `_source`, `_rippleState`).
- Be conservative with public API names; mixins are inherited by many components.

## Templates, Recompose, and Refs

- If a mixin adds DOM, provide refs with stable `id`s and wire them via `.html\`...\`` or `.recompose(...)`.
- Use `.recompose(...)` when integrating with refs created by another mixin/component.
- Keep mixins composable: do not assume a concrete component file unless the JSDoc/base dependency makes that requirement explicit.

## Events and Lifecycle

- Use `.events(...)` for host events the mixin owns.
- Use `.childEvents(...)` for mixin refs or inherited refs.
- Use `.on(...)` for lifecycle (`connected`, `disconnected`, `constructed`) and observer callbacks.
- Keep `.on(...)` low in the chain near events/childEvents, unless a committed peer puts it earlier for a specific reason.
- Clean up global listeners, observers, and timers in `disconnected` or corresponding close paths.

## Mixin Review Checklist

Before finishing a mixin edit, verify:

- [ ] **Committed peer checked**: compared against `HEAD:mixins/<similar>.js`, not only current modified files.
- [ ] **Factory shape is correct**: `export default function XMixin(Base) { return Base ... }`; no `.autoRegister(...)`.
- [ ] **Chain order fits repo style**: dependencies/defaults/properties before template/CSS/events; `.on(...)` is low with lifecycle/event wiring.
- [ ] **API choice is correct**:
  - [ ] property-like state is `.set(...)`, `.observe(...)`, `.define(...)`, or `.expressions(...)`.
  - [ ] actions/mutations/imperative APIs are `.methods(...)`.
  - [ ] default callable extension hooks are introduced by the mixin before consumers can `.overrides(...)` them.
  - [ ] consuming components/mixins use `.overrides(...)` for inherited callable hooks, not `.define(...)`.
- [ ] **Public surface is minimal**: expose only author APIs and true extension hooks; keep DOM collection/details internal.
- [ ] **Helpers are justified**: top-level helpers are shared algorithms, descriptor factories, capability constants, or module state.
- [ ] **DOM reads are scoped**: avoid broad `querySelectorAll(...)`, `Array.from(...)`, and live DOM scans in hot paths unless matching committed precedent and necessary.
- [ ] **Observers/listeners are narrow**: no broad `MutationObserver({ subtree: true })` or global listener unless required; always disconnect/remove.
- [ ] **Mixin remains composable**: do not assume one concrete component unless JSDoc/base dependency states it.
- [ ] **Validation done**: lint the mixin and representative consumers, check diagnostics, and browser/build-test visual or interactive behavior.

## Validation

After editing a mixin:

1. Lint the mixin and at least one representative consuming component.
2. Check diagnostics on the mixin and consumers.
3. Build demos if the mixin affects templates, CSS, attributes, events, animation, form behavior, or ARIA.
4. Browser-test at least one consuming component when behavior is visual or interactive.
