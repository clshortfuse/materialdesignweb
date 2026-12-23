# Material 3 Coverage Plan

This document tracks whether MaterialDesignWeb (MDW) can reproduce current
Material 3 interfaces faithfully, not merely whether a similarly named source
file exists.

The initial inventory was recorded on **2026-07-10** at MDW commit `cc689f06`
against the current [Material 3 site](https://m3.material.io/), which includes
Material 3 Expressive. Material guidance changes independently of this
repository, so a completed audit always records its source URLs, fingerprints,
and dates.

## Goal

For every applicable Material 3 style, foundation, component, and canonical
layout:

1. Extract the requirements from the official overview, guidelines, specs, and
   media examples.
2. Map each requirement to a public MDW primitive or identify a gap.
3. Recreate every applicable official preview, sample image, and motion example
      as a live MDW fixture.
4. Verify visuals, behavior, accessibility, adaptation, and composition.
5. Preserve the result with documentation and automated evidence.

The web library listed by Material is in maintenance mode, but the design
guidance remains the target. Platform library behavior is supporting evidence,
not the source of truth for MDW's web API.

## Scope

### In scope

- Current Material 3 and Material 3 Expressive guidance.
- Web-app behavior for keyboard, pointer, touch, forms, navigation, and
  overlays.
- Compact, medium, expanded, large, and extra-large layouts where applicable.
- Light, dark, custom-color, density, direction, text-scale, contrast, and
  reduced-motion conditions.
- Both isolated component fidelity and complete-page composition.
- Applicable UI examples shown in official previews, sample images, diagrams,
  do/don't comparisons, and videos.
- Public API, custom-element manifest, types, docs, demos, and tests.

### Tracked separately

- Native-like MDW primitives with no official M3 family, such as `Details`,
  `Popup`, `Root`, `Page`, and `Pane`.
- Legacy components, such as `Table`, which must not count toward current M3
  coverage.
- XR guidance. It remains in the source ledger, but web-only items may be
  marked **Not applicable** only with a written platform rationale.

## Coverage model

Use separate implementation and verification states. A source file does not
prove conformance.

### Implementation state

| State | Meaning |
| :-- | :-- |
| **Missing** | No suitable public primitive exists. |
| **Composable** | Existing primitives can approximate the result, but MDW lacks the required reusable API or behavior. |
| **Partial** | A dedicated implementation exists, but known variants, behavior, or adaptive forms are absent. |
| **Present** | A dedicated implementation exists, but its completeness and public surface are unassessed. |
| **Not applicable** | Outside the web target; a rationale is required and an alternative is recorded when applicable. |

### Audit state

| State | Meaning |
| :-- | :-- |
| **Unreviewed** | Inventory only; no conformance claim. |
| **Auditing** | Official requirements have been captured and are being checked. |
| **Audited** | Every source requirement has a disposition and evidence or a recorded gap. |
| **Stale** | Material changed after verification; affected requirements must be reopened. |

### Conformance state

| State | Meaning |
| :-- | :-- |
| **Unknown** | The audit is not complete. |
| **Gaps** | The audit is complete, but one or more applicable requirements fail. |
| **Verified** | The audit is complete and every applicable evidence gate passes against the recorded baseline. |
| **Not applicable** | No web implementation is required; the ledger contains the rationale. |

All initial audit assessments in this document are **Unreviewed** with
**Unknown** conformance.

## Evidence gates

A master checklist item remains unchecked until every applicable gate passes.
Each ledger has an applicability matrix that marks every gate **Required** or
**N/A with rationale**. Components, styles, foundations, and pages use the
domain-specific completion rules after the shared gates.

### 1. Official source coverage

- [ ] Record the overview, guidelines, specs, token, and accessibility URLs.
- [ ] Record the audit date and each page's sitemap `lastmod` value.
- [ ] Inventory every anatomy diagram, variant, state, behavior, do/don't, and
      media example.
- [ ] Give each extracted requirement a stable local ID.
- [ ] Mark platform-specific requirements explicitly instead of silently
      omitting them.

### 2. Public implementation

- [ ] Required anatomy maps to public elements, attributes, properties, slots,
      parts, events, and tokens.
- [ ] All variants, sizes, states, and selection modes are expressible.
- [ ] Dynamic content and property changes remain correct after connection.
- [ ] The root export, subpath export, types, custom-elements manifest, and
      editor data agree.
- [ ] Internal implementation details are not required by an application.

### 3. Visual and token fidelity

- [ ] Geometry, spacing, icon sizes, strokes, and touch targets match specs.
- [ ] Color roles work in light, dark, custom-seed, and applicable contrast
      schemes.
- [ ] Typography, shape, elevation, state layers, and disabled treatment use
      the correct roles.
- [ ] Motion uses the correct choreography, duration/easing or spring behavior,
      interruption behavior, and reduced-motion alternative.
- [ ] Reference baselines identify their Material source, reviewer, review date,
      viewport, font, device scale, browser, and rendering environment.
- [ ] Reviewed overlays and measurable spec assertions establish fidelity;
      matching an existing MDW screenshot alone is insufficient.
- [ ] Visual comparisons pass in Chromium, Firefox, and WebKit with explicit
      tolerances and deliberate, reviewable baseline updates.

### 4. Official preview and sample recreation

- [ ] Every official image and video has a stable media ID and a recorded
      source page, URL, caption, type, dimensions/aspect ratio, and fingerprint.
- [ ] Every media item is classified as UI reference, anatomy/spec diagram,
      do/don't example, motion/interaction sequence, decorative/duplicate, or
      platform-specific.
- [ ] Every applicable UI reference has a live, deterministic MDW fixture that
      recreates the shown hierarchy, components, layout, state, theme, and
      viewport.
- [ ] Every applicable do/don't comparison recreates both states and links each
      difference to the requirement it demonstrates.
- [ ] Every applicable video has a scripted interaction or timeline fixture
      covering its significant states, transitions, gestures, and final result.
- [ ] Anatomy and spec diagrams are verified against a live component with
      measurable geometry or an annotation overlay; redrawing the diagram is
      not sufficient by itself.
- [ ] Decorative, duplicate, non-UI, or non-web media remains in the index with
      a written N/A rationale rather than disappearing from coverage.
- [ ] Reproductions use only public MDW APIs. Any custom CSS is listed and
      reviewed as content-specific or recorded as an MDW capability gap.
- [ ] Official photography, illustrations, logos, and other copyrighted assets
      are not copied into the repository unless their license permits it.
      Neutral local assets may replace content while preserving layout,
      cropping, emphasis, and color relationships.
- [ ] Each reproduction has side-by-side and overlay review evidence plus
      component/layout measurements; different substitute content must not make
      raw whole-image pixel similarity the sole pass criterion.
- [ ] Each live fixture exposes a review view with side-by-side, adjustable
      overlay, and recreation-only modes so differences can be inspected without
      external tooling.

### 5. Interaction and platform behavior

- [ ] Pointer, touch, keyboard, and programmatic activation are equivalent.
- [ ] Focus entry, traversal, restoration, trapping, and dismissal are correct.
- [ ] Forms support labels, submission, reset, validation, restoration, and
      disabled/read-only behavior where applicable.
- [ ] Popups handle anchoring, collision, scroll, resize, outside activation,
      and Escape.
- [ ] Drag, swipe, scroll, snap, and nested interactions match the guidance.

### 6. Accessibility and international use

- [ ] Role, name, value, state, relationships, and live announcements are
      correct in the accessibility tree.
- [ ] The documented keyboard pattern is fully tested.
- [ ] Content remains usable at 200% text size and 400% zoom/reflow where
      applicable.
- [ ] Forced colors/high contrast, reduced motion, and non-pointer operation
      remain usable.
- [ ] RTL layout, navigation keys, gestures, icons, and mixed-direction content
      are correct.
- [ ] Automated checks are supplemented by the required manual screen-reader
      and touch checks.
- [ ] The ledger records applicable assistive-technology coverage, including
      NVDA with Firefox/Chromium, VoiceOver with Safari, and TalkBack with
      Chrome for touch interactions.

### 7. Adaptation and composition

- [ ] Isolated anatomy and all variants appear in a component demo.
- [ ] Compact, medium, expanded, large, and extra-large behavior is demonstrated
      where specified.
- [ ] At least one representative page uses the feature with other components.
- [ ] Common M3 layouts need no component-internal CSS overrides.
- [ ] Any app CSS is content-specific; repeated M3 geometry becomes an MDW
      primitive or documented public token.

### 8. Maintenance evidence

- [ ] Focused behavior tests cover the public contract and regressions.
- [ ] Accessibility-tree assertions cover semantics and state changes.
- [ ] Visual tests cover required states, themes, directions, and viewports.
- [ ] Docs explain anatomy, API, composition, accessibility, and known limits.
- [ ] The source, demo, docs, tests, types, and generated API remain consistent.

### Domain-specific completion

- **Component:** all eight evidence-gate sections are required unless an
      individual gate has a documented N/A rationale.
- **Style:** requires source coverage, public tokens/customization, measurable
      visual references, application across representative components/pages,
      accessibility conditions, tests, and docs. An isolated component demo is not
      required.
- **Foundation:** requires every official recommendation to map to a library
      guarantee, application responsibility, test/demo, or reasoned N/A. It does
      not require a dedicated custom element.
- **Page/pattern:** requires public-API and applicable official-media
      reproductions, the page acceptance
      matrix, interaction/accessibility evidence, and an explicit list of any app
      CSS. Component export gates are evaluated by the component ledgers instead.

## Audit workflow

### Phase 0: Freeze and index the baseline

- [ ] Save a normalized list of non-blog Material 3 sitemap routes.
- [ ] Group routes by styles, foundations, components, layouts, and XR.
- [ ] Record `lastmod` values so upstream changes can invalidate an audit.
- [ ] Store a normalized content fingerprint in addition to `lastmod`; map each
      changed source section to the requirement IDs it can invalidate.
- [ ] Extract every sitemap/page image and video into a media index, including
      captions and publication dates where available.
- [ ] Create one requirement ledger per audited family.
- [ ] Inspect the media itself for requirements conveyed visually; captions are
      metadata, not a substitute for reviewing the example.

Recommended future structure:

```text
docs/material3/
  sources.md
      media-index.md
  components/<family>.md
  foundations/<topic>.md
  styles/<topic>.md
  patterns/<pattern>.md
demo/material3/
      index.html
      <area>/<family>/<media-id>.html
test/material3/
      <area>/<family>.test.js
```

Each ledger should use this minimum schema:

| ID | Official source | Requirement | MDW mapping | Evidence | Status | Gap |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| `family-area-001` | URL and section/media | Testable statement | Public API or `Missing` | Demo/test/reference | Pass/Fail/N/A | Issue or note |

The media index should use this minimum schema:

| Media ID | Source page | Official media | Caption | Classification | Requirement IDs | Fixture | Status | Review |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| `component-page-img-001` | URL and section | URL + fingerprint | Official caption | UI reference | Linked IDs | Live demo route | Indexed/Reproduced/Verified/N/A/Stale | Evidence or rationale |

### Phase 1: Establish cross-cutting test matrices

- [ ] Make missing screenshot references fail verification instead of silently
      becoming new baselines.
- [ ] Define deterministic fonts, viewport sizes, device scale, theme seeds,
      and browser versions.
- [ ] Add reusable light/dark, RTL, density, text-scale, reduced-motion, and
      forced-colors fixtures.
- [ ] Add accessibility-rule scanning while retaining targeted accessibility
      tree assertions.
- [ ] Add full-page screenshot and accessibility fixtures alongside isolated
      component fixtures.
- [ ] Add a deterministic Material-reference fixture shell that can set exact
      viewport, theme, direction, density, font scale, motion mode, and initial
      state from the route or test configuration.
- [ ] Support still captures, scripted pointer/keyboard/touch sequences, and
      timestamped motion captures from the same fixture.
- [ ] Generate review sheets containing the official reference link, MDW
      capture, transparent overlay, key measurements, and known deviations.

### Phase 2: Recreate official reference media

- [ ] Pilot one still image, one responsive example, one do/don't pair, and one
      motion example to validate the fixture and review process.
- [ ] Process media by family and official page order: overview, guidelines,
      specs, accessibility, then token/foundation examples.
- [ ] Recreate the UI shown in every applicable preview/sample instead of only
      reproducing the component in isolation.
- [ ] For videos, identify key states and interaction events before building the
      fixture; verify both state frames and transition behavior.
- [ ] Link each reproduction to all requirements it demonstrates and link each
      discovered mismatch to a gap.
- [ ] Do not mark a family verified while any of its applicable media remains
      only **Indexed** or **Reproduced** rather than **Verified**.

### Phase 3: Audit present implementations

- [ ] Start with components that already have source, demos, behavior tests,
      and screenshots: buttons, icon buttons, cards, checkbox, badges, and
      sliders.
- [ ] Convert one family end-to-end first to validate the ledger and evidence
      gates.
- [ ] Then audit present implementations with thin evidence before creating new
      families.

### Phase 4: Close partial implementations

- [ ] Prioritize search, sheets, chips, tooltips, navigation, tabs, progress,
      snackbar, radio, switch, FAB, and segmented buttons.
- [ ] Distinguish a missing variant from a missing reusable behavior.
- [ ] Prefer shared mixins/primitives only when multiple families actually share
      the same contract.

### Phase 5: Add missing current families

- [ ] Implement missing traditional families needed by page patterns.
- [ ] Add Material 3 Expressive families and expressive variants against their
      recorded current specs.
- [ ] Implement foundational token or motion capabilities before duplicating
      them in individual components.

### Phase 6: Prove complete-page reproduction

- [ ] Build representative pages from the canonical-layout checklist below.
- [ ] Exercise every audited component in at least one realistic composition.
- [ ] Record where a page requires custom M3 geometry, behavior, or tokens.
- [ ] Promote repeated workarounds into stable public primitives.

### Phase 7: Keep coverage current

- [ ] Recheck the sitemap before releases and at least monthly during active
      development.
- [ ] Mark verified ledgers **Stale** when a source URL is added or `lastmod`
      changes.
- [ ] Mark affected ledgers **Stale** when a source fingerprint changes even if
      `lastmod` does not.
- [ ] Review changed media examples, not only changed prose.
- [ ] Mark a media reproduction **Stale** when its source media, caption,
      surrounding requirement, or linked token changes.
- [ ] Publish coverage changes with the component or foundation change that
      satisfies them.

## Master official media checklist

The generated media index is the detailed source of truth. These checks track
whether each major Material documentation surface has been processed.

### Index coverage

- [ ] Component landing-page previews are indexed.
- [ ] Every component overview image and video is indexed.
- [ ] Every component guidelines image and video is indexed.
- [ ] Every component specs/anatomy image and video is indexed.
- [ ] Every component accessibility example is indexed, including examples
      embedded in guidelines rather than a separate route.
- [ ] Color, elevation, icon, motion, shape, and typography media is indexed.
- [ ] Accessibility, content, customization, token, interaction, state, layout,
      bidirectionality, usability, and building-for-all media is indexed.
- [ ] Canonical-layout and adaptive-layout media is indexed.
- [ ] XR media is indexed before individual items receive web N/A rationales.

### Recreation coverage

- [ ] Every applicable isolated component preview has a live recreation.
- [ ] Every applicable sample screen or complete-page image has a live
      recreation, not just independently matching components.
- [ ] Every applicable responsive sequence has fixtures for all shown window
      sizes and the transition between them.
- [ ] Every applicable state, anatomy, do/don't, accessibility, and gesture
      image has a corresponding fixture or measurable annotation.
- [ ] Every applicable motion sample has a deterministic scripted recreation
      with significant frames and event timing recorded.
- [ ] Substitute imagery and text preserve the reference's information density,
      hierarchy, aspect ratio, wrapping, and visual balance.
- [ ] Each fixture can be opened manually from the demo and run headlessly by
      the tests.
- [ ] Each fixture is listed once in the standalone `demo/material3/`
      comparison catalog rather than embedded into individual component demos.

### Verification coverage

- [ ] Each still recreation has side-by-side, overlay, and measurement review.
- [ ] Each motion recreation has key-frame, timing, easing/spring, interruption,
      and reduced-motion review.
- [ ] Responsive examples verify both endpoint layouts and live reflow.
- [ ] Interaction examples verify focus, accessibility tree, keyboard, pointer,
      and touch behavior where shown or implied.
- [ ] Intentional content substitutions and web-specific deviations are listed.
- [ ] Source media used temporarily for comparison remains in an ignored review
      cache unless its license explicitly permits redistribution.
- [ ] All failures produce visible ledger gaps; no media item is omitted to make
      a family appear complete.

## Master component checklist

The implementation column is an inventory hypothesis, not a conformance result.
Checking a row means its audit is **Audited**, its conformance is **Verified**
or reasoned **Not applicable**, and all required evidence is linked.

| Done | Current M3 family | Mapping role | MDW mapping | Implementation | Audit | Conformance |
| :-: | :-- | :-- | :-- | :-- | :-- | :-- |
| [ ] | [App bars](https://m3.material.io/components/app-bars) | Direct | `TopAppBar`, `BottomAppBar` | Present | Unreviewed | Unknown |
| [ ] | [Badges](https://m3.material.io/components/badges) | Direct | `Badge` | Present | Unreviewed | Unknown |
| [ ] | [Bottom sheets](https://m3.material.io/components/bottom-sheets) | Direct + support | `BottomSheet`; `Scrim` supports modality | Partial | Unreviewed | Unknown |
| [ ] | [Button groups](https://m3.material.io/components/button-groups) | None | No general expressive button-group primitive | Missing | Unreviewed | Unknown |
| [ ] | [Buttons](https://m3.material.io/components/buttons) | Direct | `Button`; [active ledger](material3/components/buttons.md) | Partial | Auditing | Unknown |
| [ ] | [Cards](https://m3.material.io/components/cards) | Direct | `Card` | Present | Unreviewed | Unknown |
| [ ] | [Carousel](https://m3.material.io/components/carousel) | None | No reusable carousel | Missing | Unreviewed | Unknown |
| [ ] | [Checkbox](https://m3.material.io/components/checkbox) | Direct | `Checkbox` | Present | Unreviewed | Unknown |
| [ ] | [Chips](https://m3.material.io/components/chips) | Direct variants | `Chip`, `FilterChip`, `InputChip` | Partial | Unreviewed | Unknown |
| [ ] | [Date pickers](https://m3.material.io/components/date-pickers) | None | No implementation; demo catalog says work in progress | Missing | Unreviewed | Unknown |
| [ ] | [Dialogs](https://m3.material.io/components/dialogs) | Direct + support | `Dialog`, `DialogActions`; `Scrim` supports modality | Present | Unreviewed | Unknown |
| [ ] | [Divider](https://m3.material.io/components/divider) | Direct | `Divider` | Present | Unreviewed | Unknown |
| [ ] | [Extended FABs](https://m3.material.io/components/extended-fab) | Variant | `Fab[extended]` | Present | Unreviewed | Unknown |
| [ ] | [FAB menu](https://m3.material.io/components/fab-menu) | None | `FabContainer` does not provide FAB-menu behavior | Missing | Unreviewed | Unknown |
| [ ] | [Floating action buttons](https://m3.material.io/components/floating-action-button) | Direct + layout support | `Fab`; `FabContainer` supports placement | Present | Unreviewed | Unknown |
| [ ] | [Icon buttons](https://m3.material.io/components/icon-buttons) | Direct | `IconButton` | Present | Unreviewed | Unknown |
| [ ] | [Lists](https://m3.material.io/components/lists) | Direct | `List`, `ListItem` | Present | Auditing | Unknown |
| [ ] | [Loading indicator](https://m3.material.io/components/loading-indicator) | None | `Progress` is not the expressive loading-indicator family | Missing | Unreviewed | Unknown |
| [ ] | [Menus](https://m3.material.io/components/menus) | Direct + support | `Menu`, `MenuItem`; `Popup` supports positioning | Present | Unreviewed | Unknown |
| [ ] | [Navigation bar](https://m3.material.io/components/navigation-bar) | Direct | `NavBar`, `NavBarItem` | Present | Unreviewed | Unknown |
| [ ] | [Navigation drawer](https://m3.material.io/components/navigation-drawer) | Direct | `NavDrawer`, `NavDrawerItem`, `NavDrawerSection` | Present | Unreviewed | Unknown |
| [ ] | [Navigation rail](https://m3.material.io/components/navigation-rail) | Direct | `NavRail`, `NavRailItem` | Present | Unreviewed | Unknown |
| [ ] | [Progress indicators](https://m3.material.io/components/progress-indicators) | Direct | `Progress` | Partial | Unreviewed | Unknown |
| [ ] | [Radio button](https://m3.material.io/components/radio-button) | Direct | `Radio` | Present | Unreviewed | Unknown |
| [ ] | [Search](https://m3.material.io/components/search) | Direct | `Search`; full search-view behavior is unclear | Partial | Unreviewed | Unknown |
| [ ] | [Segmented buttons](https://m3.material.io/components/segmented-buttons) | Direct | `SegmentedButton`, `SegmentedButtonGroup` | Present | Unreviewed | Unknown |
| [ ] | [Side sheets](https://m3.material.io/components/side-sheets) | Direct + support | `SideSheet`; `Scrim` supports modality | Partial | Unreviewed | Unknown |
| [ ] | [Sliders](https://m3.material.io/components/sliders) | Direct | `Slider`; range and current expressive variants require review | Partial | Unreviewed | Unknown |
| [ ] | [Snackbar](https://m3.material.io/components/snackbar) | Direct + orchestration | `Snackbar`, `SnackbarContainer` | Present | Unreviewed | Unknown |
| [ ] | [Split button](https://m3.material.io/components/split-button) | Composition only | Buttons and menus can approximate it, but no reusable contract exists | Composable | Unreviewed | Unknown |
| [ ] | [Switch](https://m3.material.io/components/switch) | Direct | `Switch` | Present | Unreviewed | Unknown |
| [ ] | [Tabs](https://m3.material.io/components/tabs) | Direct | `Tab`, `TabList`, `TabPanel`, `TabContent` | Present | Unreviewed | Unknown |
| [ ] | [Text fields](https://m3.material.io/components/text-fields) | Direct + related selection controls | `Input`, `TextArea`; `Select` and `Listbox` support exposed selection patterns | Partial | Unreviewed | Unknown |
| [ ] | [Time pickers](https://m3.material.io/components/time-pickers) | None | No implementation | Missing | Unreviewed | Unknown |
| [ ] | [Toolbars](https://m3.material.io/components/toolbars) | Composition only | `AriaToolbarMixin` and buttons do not form a public M3 toolbar contract | Composable | Unreviewed | Unknown |
| [ ] | [Tooltips](https://m3.material.io/components/tooltips) | Direct + trigger support | `Tooltip`, `TooltipTriggerMixin`; rich variant requires review | Partial | Unreviewed | Unknown |

## Master styles checklist

| Done | Style | Current MDW basis | First audit questions | Audit | Conformance |
| :-: | :-- | :-- | :-- | :-- | :-- |
| [ ] | [Color](https://m3.material.io/styles/color/overview) | `services/theme.js`, material-color utilities, palette/theme loaders | Current schemes, roles, contrast levels, dynamic variants, light/dark/custom colors | Unreviewed | Unknown |
| [ ] | [Elevation](https://m3.material.io/styles/elevation/overview) | `ElevationMixin`, surface roles | Levels, tonal elevation, shadows, state changes, overlap rules | Unreviewed | Unknown |
| [ ] | [Icons](https://m3.material.io/styles/icons/overview) | `Icon`, SVG aliases | Optical sizing, fill/weight/grade, RTL mirroring, labels, custom icons | Unreviewed | Unknown |
| [ ] | [Motion](https://m3.material.io/styles/motion/overview) | Component-local transitions and CSS variables | Standard/expressive schemes, springs, transitions, interruption, reduced motion | Unreviewed | Unknown |
| [ ] | [Shape](https://m3.material.io/styles/shape/overview-principles) | Shape constants and mixins, `Shape` | Current shape library, shape families, morphing, component shape roles | Unreviewed | Unknown |
| [ ] | [Typography](https://m3.material.io/styles/typography/overview) | Typography constants/mixin and text elements | Current scale, variable fonts, expressive emphasis, fallback, localization, text scaling | Unreviewed | Unknown |

## Master foundations checklist

The Material site may move or split foundation routes. Phase 0 must replace or
extend these topic rows with the normalized sitemap inventory.

| Done | Foundation topic | MDW responsibility | Audit | Conformance |
| :-: | :-- | :-- | :-- | :-- |
| [ ] | [Accessible design](https://m3.material.io/foundations/accessible-design/overview) | Semantics, names, keyboard, focus, announcements, targets, reflow, contrast, motion | Unreviewed | Unknown |
| [ ] | [Content design](https://m3.material.io/foundations/content-design/overview) | Slots and layouts support clear hierarchy, labels, errors, actions, and localization | Unreviewed | Unknown |
| [ ] | [Customizing Material](https://m3.material.io/foundations/customization) | Public color, type, shape, motion, and component-token customization without internals | Unreviewed | Unknown |
| [ ] | [Design tokens](https://m3.material.io/foundations/design-tokens/overview) | Stable role tokens, documented fallback/override rules, generated theme parity | Unreviewed | Unknown |
| [ ] | [Interaction](https://m3.material.io/foundations/interaction/inputs) | Touch, pointer, keyboard, gestures, inputs, selection, drag, and scroll | Unreviewed | Unknown |
| [ ] | [Interaction states](https://m3.material.io/foundations/interaction/states/overview) | Enabled, hovered, focused, pressed, dragged, selected, error, and disabled states | Unreviewed | Unknown |
| [ ] | [Layout](https://m3.material.io/foundations/layout/layout-overview/overview) | Breakpoints, spacing, grids, density, panes, scaffolds, reflow, orientation, fold posture | Unreviewed | Unknown |
| [ ] | [Bidirectionality](https://m3.material.io/foundations/layout/bidirectionality-rtl) | Logical layout, mirrored navigation/gestures/icons, mixed-direction text | Unreviewed | Unknown |
| [ ] | [Usability](https://m3.material.io/foundations/usability/overview) | Feedback, interruption, discoverability, consistency, and controllable expressive motion | Unreviewed | Unknown |
| [ ] | [Building for all](https://m3.material.io/foundations/building-for-all/user-needs) | Inclusive defaults and an auditable design/development review process | Unreviewed | Unknown |
| [ ] | [XR design foundations](https://m3.material.io/foundations/xr/design/overview) | Record accessibility, interaction, layout, and spatial-design routes; use reasoned N/A per requirement | Unreviewed | Unknown |
| [ ] | [XR components](https://m3.material.io/foundations/xr/components/overview) | Audit spatial app bars, dialogs, navigation, and toolbars separately from their 2D families | Unreviewed | Unknown |
| [ ] | [Material A-Z/glossary](https://m3.material.io/foundations/glossary) | Use terminology consistently; no implementation deliverable unless linked to a requirement | Unreviewed | Unknown |

### Layout subtopics that must not be collapsed into one check

- [ ] Compact, medium, expanded, large, and extra-large breakpoints.
- [ ] Window size, orientation, posture, safe areas, and display cutouts.
- [ ] Margins, gutters, spacing, alignment, and responsive grids.
- [ ] Default, compact, comfortable/cozy, and user-selected density.
- [ ] Bars, rails, panes, sheets, and body scaffold regions.
- [ ] Fixed, fluid, reflowing, overlay, and resizable panes.
- [ ] Complete all official canonical-layout ledgers below.
- [ ] Navigation-component substitution across window sizes.
- [ ] Focus and reading order when regions move or appear.

## Page and pattern checklist

These pages prove MDW's composition model. Each must be reproducible with public
components and layout APIs. A page is not complete because a static screenshot
matches; its adaptive and interaction flows must also pass.

### Official canonical layouts

| Done | Canonical layout | Required proof | Audit | Conformance |
| :-: | :-- | :-- | :-- | :-- |
| [ ] | [List-detail](https://m3.material.io/foundations/layout/canonical-examples/list-detail) | Single-pane compact navigation; dual-pane expanded selection; back, focus, and empty-detail behavior | Unreviewed | Unknown |
| [ ] | [Feed](https://m3.material.io/foundations/layout/canonical-examples/feed) | Responsive columns/cards or lists, scrolling regions, loading, refresh, and item expansion | Unreviewed | Unknown |
| [ ] | [Supporting pane](https://m3.material.io/foundations/layout/canonical-examples/supporting-pane) | Reflow between side, bottom, overlay, and hidden supporting content without losing state or focus | Unreviewed | Unknown |

### Adaptive composition rules

- [ ] Responsive app shell substitutes navigation bar, rail, and drawer without
      losing destination, state, focus, or reading order.
- [ ] Bars, navigation, search, tabs, FABs, and toolbars respond correctly to
      scrolling and available space.
- [ ] Bottom sheets, side sheets, dialogs, and panes substitute presentation
      without changing the task's semantics.
- [ ] Content reflows or changes representation without hiding required actions
      or information.
- [ ] Shared-element/container transitions preserve continuity and provide a
      reduced-motion alternative.

### Representative application scenarios

These are project integration tests, not additional official canonical layouts.

| Done | Scenario | Required proof |
| :-: | :-- | :-- |
| [ ] | Settings/preferences | Lists, sections, switches, radio/checkbox controls, dialogs, density, and immediate theme changes |
| [ ] | Form/data entry | Text fields, selects, validation, supporting/error text, pickers, keyboard flow, save/cancel, and snackbar feedback |
| [ ] | Search/results | Docked/full-screen search adaptation, suggestions, filtering chips, results, clear/back, and scroll behavior |
| [ ] | Browse/detail media | Carousel/feed/list to card or full-screen detail with shared transition and reduced-motion alternative |
| [ ] | Messaging/email | Drawer/rail, list-detail, selection mode, toolbar, FAB/FAB menu, compose form, attachments, and snackbar |
| [ ] | Dashboard/data-dense | Responsive grid, cards, progress, filters, tables or lists, density switching, and keyboard order |
| [ ] | Modal task flow | Dialog, bottom sheet, or side sheet selected by viewport; focus trap/restoration and back/Escape behavior |
| [ ] | Destructive/confirming flow | Clear hierarchy, confirmation, progress, error recovery, and non-timed actionable feedback |

### Page acceptance matrix

Run every applicable page through all of these conditions:

- [ ] Compact portrait and landscape.
- [ ] Medium/foldable posture.
- [ ] Expanded desktop/tablet.
- [ ] Large and extra-large widths.
- [ ] Light and dark schemes.
- [ ] At least one non-default seed color.
- [ ] LTR and RTL.
- [ ] Default and compact density where allowed.
- [ ] Keyboard-only and pointer/touch operation.
- [ ] 200% text size and 400% zoom/reflow.
- [ ] Reduced motion.
- [ ] Forced colors/high contrast.
- [ ] Chromium, Firefox, and WebKit.

## Initial repository evidence inventory

This is a revision-pinned snapshot for commit `cc689f06` and is useful for
prioritization only. It is not a manually maintained coverage total; rerun the
inventory and regenerate ledgers when the repository revision changes.

- 70 component source files and 27 mixins exist.
- 35 component demo pages exist.
- 19 focused component/spec test files exist.
- 10 component screenshot suites exist.
- Browser-specific visual references exist for Chromium, Firefox, and WebKit,
  but missing references can currently be created automatically unless tests run
  in verification mode.
- Behavior evidence is strongest for `Button`, `IconButton`, `Card`,
  `Checkbox`, `Slider`, inputs, list/tree behavior, and the expansion system.
- Broad automated RTL, forced-colors, text-scale, reduced-motion, and composed
  page coverage does not yet exist.
- Date picker, time picker, carousel, button groups, FAB menu, loading
  indicator, and dedicated split-button behavior are current obvious gaps.
- Search, sheets, chips, progress, tooltips, text fields, and expressive
  variants require a careful partial-coverage audit.
- Existing component documentation and demo metadata contain some drift and
  cannot serve as the coverage ledger by themselves.

## Audit completion rules

1. Never check a family because its source file, demo, or screenshot exists.
2. Never use a composed sample to hide a missing reusable component behavior.
3. Never use component-internal selectors from an application reproduction.
4. Record every intentional deviation and why it is more appropriate on the
   web.
5. A failed or unsupported requirement stays visible as a gap; it is not
   removed from the ledger.
6. A Material source update makes affected verified requirements stale until
   reviewed.
7. Keep implementation diffs focused: update the ledger and evidence with the
   relevant feature, without unrelated formatting churn.