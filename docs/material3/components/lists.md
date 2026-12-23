# Lists Audit

Status: **Auditing**  
Conformance: **Unknown**  
Baseline: Material sitemap `lastmod` **2026-06-24**, reviewed **2026-07-11**

Sources are listed in [`../sources.md`](../sources.md). This first slice covers
the expressive-selection and baseline standardized-height overview images plus
the multi-action list guideline image. It does not complete the Lists family audit.

The OCR and numerical image-comparison results below are historical manual
review notes. No committed tool currently reproduces them, so they are not
evidence gates and do not support a verified-conformance claim.

## Public mapping

| M3 concept | MDW mapping | Result |
| :-- | :-- | :-- |
| List container | `<mdw-list>` | Present |
| List row | `<mdw-list-item>` | Present |
| One-, two-, and three-line baseline rows | Default item, `lines="2"`, and `lines="3"` | Present |
| Leading/content/trailing composition | Public slots and shorthand properties | Present |
| Expressive highlighted selection | Per-item `selected`, `color`, and `shape-style` | Composable, no semantic variant |
| Selected row and selection indicator | `selected`, `checkbox`, and explicit `color` | Composable, incomplete contract |
| Multi-action interaction mode | Explicit List-level `multi-action`, with item `href` or `actionable`/`onaction` primary actions and direct `trailing-action` controls | Present |

## Requirements

| ID | Official source | Requirement | MDW mapping | Evidence | Status | Gap |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| `lists-baseline-size-001` | [Overview — M3 baseline](https://m3.material.io/components/lists/overview) | The tallest row content selects standardized 56dp, 72dp, or 88dp baseline heights. | Default item and public `lines` configuration | `lists-overview-img-004` fixture plus exact geometry assertions | Pass | Visual artwork and typography are approximations; geometry is directly verified. |
| `lists-layout-001` | [Overview and specs](https://m3.material.io/components/lists/specs) | Lists are normal-flow columns with stable original and expressive row cadence. | `mdw-list` inherited column layout and density | Both overview fixtures and tests | Pass | The expressive 48px cadence and one-pixel media-scale separation are composed rather than selected by a semantic variant. |
| `lists-shape-001` | [Overview — expressive update](https://m3.material.io/components/lists/overview) | Expressive selected rows add rounded highlighted containment while the original treatment uses the checkbox indicator alone. | Per-selected-item `shape-style="full"` and `color="secondary-container"` | `lists-overview-img-002` computed-radius assertions and screenshot regression | Partial | No semantic expressive-selection API coordinates selection shape and color. |
| `lists-selection-001` | [Overview — expressive update](https://m3.material.io/components/lists/overview) | Selection combines highlighted container treatment with a non-color indicator. | `selected`, `checkbox`, and `color="secondary-container"` | `lists-overview-img-002` fixture and structural assertions | Partial | Selection visuals require authors to coordinate properties; ordinary `mdw-list-item` has no complete selectable interaction contract. |
| `lists-color-001` | [Specs — color](https://m3.material.io/components/lists/specs) | Surface roles use on-surface ink; supporting and trailing content use on-surface-variant. | Public `color`/`ink` and semantic internal text roles | Both fixtures and computed component tests | Partial | Initial media fidelity remains low and dark/state matrices are pending. |
| `lists-slots-001` | [Specs — flexibility and slots](https://m3.material.io/components/lists/specs) | Leading and trailing regions remain smaller than the central content region. | Public `leading`, default, and `trailing` slots | `lists-overview-img-004` uses an avatar, leading image placeholder, icon, and trailing checkbox | Partial | Width contracts and narrow/wrapping behavior need dedicated Lists media coverage. |
| `lists-multi-action-001` | [Guidelines — multi-action](https://m3.material.io/components/lists/guidelines), [Accessibility — multi-action focus](https://m3.material.io/components/lists/accessibility), [WAI-ARIA `grid`](https://www.w3.org/TR/wai-aria-1.2/#grid), and [APG Grid Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | Each item has a majority-width primary action and one or more trailing supplementary actions. The item itself is not selectable. Material recommends one Tab stop plus four-way arrow navigation. Targets are at least 48×48dp. | `multi-action` explicitly selects the List interaction contract. A real item `href` creates a link primary action; `actionable` creates a JavaScript-command primary action backed by an internal button. Either may coexist with direct controls in `slot="trailing-action"`. MDW then exposes a WAI-ARIA layout grid with private row/cell semantics and roving focus; static, single-action, and multi-action rows may coexist. Authors never write the internal grid roles. | `lists-guidelines-img-032`, component interaction tests, cross-browser accessibility-tree assertions, computed target geometry, and keyboard tests | Partial | Composition, target sizing, roles, one Tab stop, and APG arrow/Home/End behavior are covered. Dedicated focus-ring screenshots and manual screen-reader verification remain open. |

## Official media recreation

### `lists-guidelines-img-032`

- Official asset: `miem2107-32.png`, 1352×728 pixels, presented as a 676×364
  CSS-pixel reference at 2× density.
- Content: three song rows. Each row has a primary playback/content action and
  trailing bookmark and overflow actions.
- Fixture:
  [`demo/material3/components/lists/lists-guidelines-img-032.html`](../../../demo/material3/components/lists/lists-guidelines-img-032.html)
- Test:
  [`test/material3/components/lists-guidelines-img-032.test.js`](../../../test/material3/components/lists-guidelines-img-032.test.js)
- Public composition: one `mdw-list`, three actionable `mdw-list-item` rows, MDW leading
  boxes, and six direct `mdw-icon-button`
  controls in `slot="trailing-action"`. No fixture selector targets a list item
  or accesses shadow-root internals.
- OCR evidence: Tesseract 5 reads the official and Chromium recreation as
  “Strangers / Trapezoid / Warped Speed”, “21st Century Strangers / For Now /
  NBR”, and “Decorations / Personal Voice / AMB Music”. Rendered primary text is
  vertically aligned with the official source and remains approximately 4.5px
  too far toward the inline end.
- Geometry evidence: rows are 408×84px with 2px media-scale gaps and 16px
  corners; each supplementary icon-button target is 48×84px and fills the row
  height. The primary control and each supplementary control belong to sibling
  private gridcells, so supplementary buttons are not nested inside the primary
  action in the accessibility tree.
- Official comparison: Chromium differs in 29,271 of 246,064 pixels (11.90%)
  with normalized RMSE 0.116513. Remaining gaps are custom album artwork,
  primary text inline placement, icon glyph rendering, and font rasterization.
- Status: **Reproduced and behavior tested with known gaps; automated
  official-source comparison pending**.

### `lists-overview-img-004`

- Official asset: `mi8q2xsp-04.png`, 1004×744 pixels, presented as a
  502×372 CSS-pixel reference at 2× density.
- Content: one three-line row with avatar and checkbox, one two-line row with
  an image placeholder, and one one-line row with an icon.
- Fixture:
  [`demo/material3/components/lists/lists-overview-img-004.html`](../../../demo/material3/components/lists/lists-overview-img-004.html)
- Test:
  [`test/material3/components/lists-overview-img-004.test.js`](../../../test/material3/components/lists-overview-img-004.test.js)
- Public composition: one `mdw-list` and three direct `mdw-list-item` rows
  using the public avatar, checkbox, line, supporting-text, icon, and leading
  slot APIs. The placeholder symbol substitutes the reference's artwork.
- Geometry checks measure 88px, 72px, and 56px rows and 24px gaps. The former
  three-column fixture depicted unrelated song rows and its historical image
  metrics and screenshot baselines do not apply to this corrected composition.
- Status: **Initial recreation; visual alignment and artwork remain under review.**

### `lists-overview-img-002`

- Official asset: `mi8pwbjv-02.png`, 1352×600 pixels, presented as a
  676×300 CSS-pixel reference at 2× density.
- Content: original and expressive versions of the same task list. Both select
  “Mail out invitations” and “Karaoke venue reservation”; the expressive version
  adds rounded highlighted containers while preserving checkbox indicators.
- Fixture:
  [`demo/material3/components/lists/lists-overview-img-002.html`](../../../demo/material3/components/lists/lists-overview-img-002.html)
- Test:
  [`test/material3/components/lists-overview-img-002.test.js`](../../../test/material3/components/lists/lists-overview-img-002.test.js)
- Public composition: two framed `mdw-box` surfaces, two `mdw-list` task
  containers, MDW headline/body typography, and six `mdw-list-item` rows using
  public density, color, shape, checkbox, and selected APIs. No fixture selector
  targets a list item and no shadow-root or internal-part access is used.
- OCR evidence: Tesseract 5 reads the official source as “My tasks”, “Party
  planning”, “Mail out invitations”, “Order a gluten free dessert for 12”, and
  “Karaoke venue reservation” in both variants. OCR of the corrected Chromium
  recreation reads the same full sequence in the expressive variant and the
  same intentionally frame-clipped sequence in the original variant. Primary
  OCR word bounds agree within 0.5px on the original variant and vertically on
  the expressive variant; expressive task text remains 4px too far right.
- Geometry evidence: original rows are 56px; expressive rows are 48px with a
  one-pixel cadence at 50% media scale; the first and third tasks are selected;
  expressive selected rows use a 24px radius and secondary-container fill.
- Official comparison: Chromium differs in 33,127 of 202,800 pixels (16.33%)
  with normalized RMSE 0.124538, improved from the invalid fixture's 73.19%
  absolute-error result. Remaining gaps include the expressive 4px text offset,
  checkbox rendering, frame antialiasing, and font rasterization.
- Status: **Reproduced with known gaps; automated official-source comparison pending**.

## Current implementation findings

The List-specific evidence supports retaining these active corrections:

- `mdw-list` remains a column flex container so its inherited public `gap` API
  works.
- The inherited observed `color` property remains observable instead of being
  replaced by a plain prototype value.
- Baseline one-line rows remain 56px; the row's 48px accessibility minimum uses
  border-box sizing and does not inflate the component to 64px.
- Valid semantic RGB color declarations and surface/on-surface mappings are
  needed by both official fixtures.
- Rounded row clipping and `shape-style` are exercised by the segmented fixture.
- Multi-action rows expose separate primary link/button controls and direct
  trailing action controls without invalid nested-interactive semantics.
- A row may expose both at once: its real `href` remains the primary navigation
  action while every `trailing-action` control remains an independent secondary
  action and focus target.
- A non-navigational primary JavaScript command uses `actionable`; the internal
  button is an implementation detail. `onaction` provides the same declarative
  action-handler API as Card. Trailing controls alone do not make otherwise
  static row content interactive.
- `multi-action` is an explicit List-level opt-in. Direct child action topology
  never changes the List role. Static, single-action, trailing-action-only, and
  multi-action rows may coexist in this mode.
- WAI-ARIA role semantics take precedence over Material keyboard guidance.
  `list` and `listitem` are structural roles, so ordinary lists do not use a
  roving Tab stop or intercept arrow keys. In `multi-action` mode, the List is
  exposed internally as a WAI-ARIA layout-grid composite: items become rows,
  every action receives a private gridcell, one action participates in page Tab
  order, and arrow/Home/End keys move focus without replacing native link or
  button activation. Explicit authored roles such as `list`, `tree`, or
  inherited `listbox` semantics take precedence over `multi-action`.
- Multi-action lists need an accessible name (`aria-label` or
  `aria-labelledby`), and icon-only actions need their own accessible names.
  These are content requirements rather than mode-selection APIs.
- Supplementary action targets dynamically fill 56px, 72px, 84px, or 88px rows.
- Three-line supporting strings preserve authored line breaks.

The evidence does **not** justify claiming a complete expressive implementation.
A semantic expressive-selection API, coordinated selected behavior,
full slot sizing, states, adaptive layouts, and accessibility media remain open.

## Next Lists media

- [x] Overview original versus expressive highlighted selection.
- [x] Overview baseline standardized heights.
- [ ] Guidelines hero and usage alignment examples.
- [x] Guidelines multi-action song list with trailing icon buttons.
- [ ] Guidelines leading media, icons, trailing text, and selection controls.
- [ ] Guidelines segmented gaps versus baseline dividers.
- [ ] Specs anatomy, color, states, and measurements.
- [ ] Accessibility selection, hover, focus, keyboard, and labeling examples.
- [ ] Adaptive, non-interactive, and expansion media.
