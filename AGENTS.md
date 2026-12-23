# MaterialDesignWeb Change Guardrails

These rules apply to all repository work. Preserve web-platform semantics, a small public surface, runtime performance, package size, and author usability.

## Before Editing Components or Mixins

1. Read the applicable repository skill:
   - Components: `.agents/skills/mdw-component/SKILL.md`
   - Mixins: `.agents/skills/mdw-mixin/SKILL.md`
2. Compare with a similar committed file using `git show HEAD:<path>`. Do not infer conventions only from a dirty working tree.
3. State the public contract and DOM ownership boundary before implementing behavior.

## Non-Negotiable Design Rules

- Prefer platform behavior and existing fluent `CustomElement` APIs over new abstractions or dependencies.
- Keep public attributes, properties, methods, events, slots, parts, and exports minimal and documented.
- Scope DOM work to owned nodes. Prefer `children`, assigned slot elements, `:scope > ...`, or explicit component-topology recursion.
- Do not add broad descendant scans, `querySelectorAll('*')`, repeated array materialization, or linear membership scans to pointer, keyboard, input, animation, resize, or scroll paths.
- Cache topology and lookup state at the consumer. Invalidate it only when the owned topology changes; do not rebuild on every interaction.
- Do not add `MutationObserver({ subtree: true })` unless the ownership contract requires arbitrary descendants and the reason is documented in code and tests.
- Batch layout reads before writes. Throttle or schedule scroll, resize, pointer-move, and positioning work.
- Every observer, timer, and global listener must have symmetric cleanup. Repeated connect/open/start calls must not duplicate registrations.
- Avoid source or bundle growth unrelated to the requested behavior. Reuse existing mixins, helpers, tokens, and native collections where appropriate.
- Do not claim Material 3 conformance without visual and behavioral evidence.

## Required Evidence

Behavior changes need focused tests for the affected contract. Include dynamic, nested, disabled, form, keyboard, ARIA, or cleanup cases when relevant. Visual changes need a demo and screenshot/reference evidence when practical. Public API changes must update author-facing docs and generated API/type validation.

## Validation

Run the narrowest relevant checks first, then the repository gates:

- `npm run verify:static`
- focused browser tests via `npm run test:path -- <test files>`
- `npm run verify:public-api` for public API changes
- `npm run verify:full` before release or broad integration

On hosts where the pinned Playwright browsers cannot run natively, follow `docs/local-browser-testing.md` for local Docker testing. GitHub Actions continues to run browsers natively.

Do not weaken bundle budgets merely to make a check pass. Budget increases require an explicit rationale in the change description.
