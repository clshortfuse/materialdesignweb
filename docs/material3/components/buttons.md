# Buttons Audit

Status: **Auditing**  
Conformance: **Unknown**  
Baseline: Material sitemap `lastmod` **2026-06-24**, reviewed **2026-07-10**

Sources are listed in [`../sources.md`](../sources.md). This first slice covers
three overview images, the guidelines hero, and the first guidelines usage
do/don't pair; it is not a full Buttons-family audit.

The numerical image-comparison results below are historical manual review
notes. No committed tool currently reproduces them, so they are not evidence
gates and do not support a verified-conformance claim.

## Public mapping

| M3 concept | MDW mapping | Result |
| :-- | :-- | :-- |
| Elevated | `<mdw-button elevated>` | Present |
| Filled | `<mdw-button filled>` | Present |
| Filled tonal | `<mdw-button filled="tonal">` | Present |
| Outlined | `<mdw-button outlined>` | Present |
| Text | `<mdw-button>` | Present |

## Requirements

| ID | Official source | Requirement | MDW mapping | Evidence | Status | Gap |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| `buttons-color-001` | [Overview sample](https://m3.material.io/components/buttons/overview) | The five elevated, filled, filled-tonal, outlined, and text styles can appear together with the correct emphasis order. | Public variant attributes listed above | `buttons-overview-img-001` and `buttons-overview-img-002` fixtures and tests | Fail | Current generated baseline roles and rendering still differ from the 2026 reference. |
| `buttons-size-001` | [Overview sample](https://m3.material.io/components/buttons/overview) | Default M3 buttons are 40dp tall. | Default host padding and label line height | Geometry assertion in `buttons.test.js` | Pass | None in this sample. |
| `buttons-shape-001` | [Overview sample](https://m3.material.io/components/buttons/overview) | Default buttons have fully rounded corners. | Default `ShapeMixin` full shape | Fixture screenshot | Fail | Outline/elevation edge rendering differs; expressive pressed and selected morphs are outside this slice. |
| `buttons-padding-001` | [Buttons specs](https://m3.material.io/components/buttons/specs) | Small buttons support the current 16dp horizontal padding recommendation. | No dedicated public button padding/size configuration | Fixture uses a documented host-level `padding-inline: 16px` compensation | Fail | `Button` hardcodes 24dp container padding for elevated, filled, tonal, and outlined styles. |
| `buttons-size-002` | [Expressive update](https://m3.material.io/components/buttons/overview) | Buttons support extra-small, small, medium, large, and extra-large recommendations, including their coordinated container, type, and shape geometry. | No semantic visual-size API | `buttons-overview-img-003` uses measured host-level composition CSS | Fail | The inherited input-oriented `size` property does not configure visual button size. |
| `buttons-toggle-001` | [Expressive update](https://m3.material.io/components/buttons/overview) | Buttons support default and toggle variants, selected state, and selected shape morphing. | No public text-button toggle contract | Static selected/unselected examples in `buttons-overview-img-003` | Fail | `Button` only accepts button, submit, reset, and file control types and has no checked/selected state. |
| `buttons-shape-002` | [Expressive update](https://m3.material.io/components/buttons/overview) | Buttons support round and square shapes, with size-appropriate corners and pressed/selected morphs. | Generic `shape-style` plus fixture compensation | Round/square examples in `buttons-overview-img-003` | Fail | No semantic round/square mapping by size and no state-driven shape morph. |
| `buttons-variety-001` | [Guidelines hero](https://m3.material.io/components/buttons/guidelines) | Button and icon-button styles can be composed at many sizes with round and square shapes. | Public button variants, `mdw-icon-button`, generic shape tokens, and host composition | `buttons-guidelines-img-001` fixture and test | Fail | Variant elements exist, but expressive size and semantic shape APIs are absent. |
| `buttons-icon-001` | [Guidelines hero](https://m3.material.io/components/buttons/guidelines) | Icon-only and icon-containing controls share the button family palette and shape language. | `mdw-icon-button` and public `svg-path`/`view-box` inputs | Edit icons, labels, and icon-plus-label composition in `buttons-guidelines-img-001` | Partial | Icon sizing, palette, typography, and shape fidelity require further visual review. |
| `buttons-usage-001` | [Guidelines usage examples](https://m3.material.io/components/buttons/guidelines) | Use a button for a discrete action without cluttering the interface with too many competing button actions. | Public `mdw-list`, `mdw-list-item`, `mdw-box`, `mdw-body`, and filled `mdw-button` elements | Paired `buttons-guidelines-img-002` and `buttons-guidelines-img-003` fixtures and tests | Pass | The guidance is expressible through public controls; choosing action hierarchy remains an application responsibility. |

## Official media recreation

### `buttons-guidelines-img-002` and `buttons-guidelines-img-003`

- Official assets: two 1352×840-pixel images, each presented as a 676×420
  CSS-pixel reference at 2× density.
- Content: a paired usage example contrasting one prominent discrete action
  with three adjacent actions competing for emphasis.
- Fixtures:
  [`buttons-guidelines-img-002.html`](../../../demo/material3/components/buttons/buttons-guidelines-img-002.html)
  and
  [`buttons-guidelines-img-003.html`](../../../demo/material3/components/buttons/buttons-guidelines-img-003.html).
- Catalog: [`demo/material3/index.html`](../../../demo/material3/index.html)
- Review UI: both pages provide side-by-side, adjustable official-reference
  overlay, and recreation-only modes at 75% preview scale.
- Test:
  [`test/material3/components/buttons-guidelines-usage.test.js`](../../../test/material3/components/buttons-guidelines-usage.test.js)
- Public elements: `mdw-box` provides the canvas, rails, custom quantity region,
  summary, headline-small total, and action layout; `mdw-list` provides density
  and gap while three direct `mdw-list-item` children provide the order rows,
  surface-container color, semantic ink, and full shape. Eleven `mdw-body`
  elements provide item and summary typography; one filled `mdw-button` appears
  in the do example and three in the don't example. There is no shadow-root or
  internal-part access.
- Composition CSS: a normal-flow MDW row divides the side rails, edge strips,
  and content pane; the content pane uses a column-flow list, summary, and
  action group. Fixture CSS supplies the source canvas framing and the width of
  the composed quantity box, but does not target list-item hosts or primary and
  trailing text. Row height, spacing, color, ink, and shape come from public MDW
  attributes. Source dimensions and action bounds are applied without
  absolute/fixed positioning, transforms, or translated hosts.
- Browser regression baselines: Chromium, Firefox, and WebKit at 676×420 for
  both states.
- Official comparison: the do recreation differs in 22,627 of 283,920 pixels
  (7.97%) with normalized RMSE 0.0860428. The don't recreation differs in
  26,274 pixels (9.25%) with normalized RMSE 0.0966094.
- Review result: the examples visibly demonstrate action hierarchy using only
  public controls. The exact order copy and button labels now match the source;
  fine typography rendering remains unverified.
- Status: **Reproduced with known gaps; automated official-source comparison pending**.

### `buttons-guidelines-img-001`

- Official asset: 2048×600 pixels, presented as a 1024×300 CSS-pixel reference
  at 2× density.
- Content: an edge-to-edge collage of buttons and icon buttons using filled,
  tonal, outlined, round, and square treatments at many sizes.
- Fixture: [`demo/material3/components/buttons/buttons-guidelines-img-001.html`](../../../demo/material3/components/buttons/buttons-guidelines-img-001.html)
- Catalog: [`demo/material3/index.html`](../../../demo/material3/index.html)
- Review UI: side-by-side, adjustable official-reference overlay, and
  recreation-only modes are available at 50% preview scale.
- Test: [`test/material3/components/buttons-guidelines-img-001.test.js`](../../../test/material3/components/buttons-guidelines-img-001.test.js)
- Public elements: eleven `mdw-button` and twelve `mdw-icon-button` instances;
  no shadow-root or internal-part access.
- Composition: positioned layout wrappers and canvas palette; controls use public fill,
  outline, `shape-style`, and `type-style` attributes, deterministic SVG paths,
  and ordinary inline padding, icon font sizes, and border radii.
- Browser regression baselines: existing Chromium, Firefox, and WebKit images
  predate the corrected fixture and need review before rebaselining.
- Official comparison: the earlier plus-icon-only fixture's measurements are
  obsolete; use the current comparison report for updated diagnostics.
- Review result: deterministic edit artwork and text-only and icon-plus-label
  examples replace the previous plus icons. Wrapper centers approximate the
  reference; icon sizing, source corner profiles, and expressive size semantics
  remain gaps. Typography uses existing public type styles, not expressive sizes.
- Status: **Reproduced with known gaps; automated official-source comparison pending**.

### `buttons-overview-img-002`

- Official asset: 2048×600 pixels, presented as a 1024×300 CSS-pixel reference
  at 2× density.
- Content: elevated, filled, filled-tonal, outlined, and text buttons in one
  row, with numbered callouts matching the legend on the source page.
- Fixture: [`demo/material3/components/buttons/buttons-overview-img-002.html`](../../../demo/material3/components/buttons/buttons-overview-img-002.html)
- Catalog: [`demo/material3/index.html`](../../../demo/material3/index.html)
- Review UI: side-by-side, adjustable official-reference overlay, and
  recreation-only modes are available at 50% preview scale.
- Test: [`test/material3/components/buttons-overview-img-002.test.js`](../../../test/material3/components/buttons-overview-img-002.test.js)
- Public elements: five `mdw-button` instances; no shadow-root or internal-part
  access.
- Composition CSS: fixed reference canvas, measured centers, official color
  roles, numbered callouts, and variant-specific padding compensation.
- Browser regression baselines: Chromium, Firefox, and WebKit at 1024×300.
- Official comparison: the official 2048×600 source was reduced to its
  1024×300 CSS-pixel size and compared with the Chromium capture. The result
  was 13,965 absolute-error pixels out of 307,200 (4.55%) and normalized RMSE
  0.026813.
- Review result: variant order, 40dp heights, callout size, palette, and
  placement are close; typography, container widths, outline, and elevation
  still require work.
- Status: **Reproduced with known gaps; automated official-source comparison pending**.

### `buttons-overview-img-003`

- Official asset: 1352×1444 pixels, presented as a 676×722 CSS-pixel
  reference at 2× density.
- Content: four numbered examples showing five sizes, toggle selection, round
  and square shapes, and 24dp versus 16dp small padding.
- Fixture: [`demo/material3/components/buttons/buttons-overview-img-003.html`](../../../demo/material3/components/buttons/buttons-overview-img-003.html)
- Catalog: [`demo/material3/index.html`](../../../demo/material3/index.html)
- Review UI: side-by-side, adjustable official-reference overlay, and
  recreation-only modes are available at 75% preview scale.
- Test: [`test/material3/components/buttons-overview-img-003.test.js`](../../../test/material3/components/buttons-overview-img-003.test.js)
- Public elements: eleven `mdw-button` instances; no shadow-root or
  internal-part access.
- Composition CSS: measured container positions and dimensions, official
  palette, compensated typography and corner geometry, and four callouts.
- Browser regression baselines: Chromium, Firefox, and WebKit at 676×722.
- Official comparison: the official 1352×1444 source was reduced to its
  676×722 CSS-pixel size and compared with the Chromium capture. The result was
  199,037 absolute-error pixels out of 488,072 (40.78%) and normalized RMSE
  0.0561362.
- Review result: the major geometry and palette are reproduced. Semantic size,
  toggle, and shape-morph APIs are absent; typography and the source's
  subpixel dot grid differ. CSS-mask and subpixel radial-grid approximations
  were rejected because they crashed WebKit capture.
- Status: **Reproduced with substantial known gaps; automated official-source
  comparison pending**.

### `buttons-overview-img-001`

- Official asset: 1004×600 pixels, presented as a 502×300 CSS-pixel reference
  at 2× density.
- Content: the five button color styles arranged as three buttons in the first
  row and two in the second.
- Fixture: [`demo/material3/components/buttons/buttons-overview-img-001.html`](../../../demo/material3/components/buttons/buttons-overview-img-001.html)
- Catalog: [`demo/material3/index.html`](../../../demo/material3/index.html)
- Review UI: side-by-side, adjustable official-reference overlay, and
  recreation-only modes are available on the fixture page.
- Test: [`test/material3/components/buttons.test.js`](../../../test/material3/components/buttons.test.js)
- Public elements: five `mdw-button` instances; no shadow-root or internal-part
  access.
- Composition CSS: fixed reference canvas, absolute centers, current official
  color roles, and the 16dp padding compensation identified above.
- Browser regression baselines: Chromium, Firefox, and WebKit at 502×300.
- Official comparison: the official 1004×600 source was reduced to its 502×300
  CSS-pixel size and compared with the Chromium capture. The result was 7,782
  absolute-error pixels out of 150,600 (5.17%) and normalized RMSE 0.0335851.
- Review result: placement and 40dp heights are close; typography, container
  widths, outline, elevation, and exact current color rendering still require
  work.
- Status: **Reproduced with known gaps; automated official-source comparison pending**.

## Next Buttons media

- [x] Main overview image: five numbered color styles. The surrounding prose,
  rather than the image itself, specifies toggles, five sizes, and two
  shapes; those requirements are tracked by the expressive audit rows.
- [x] Expressive update image: sizes, toggles, shapes, and small padding widths.
- [x] Guidelines hero.
- [ ] Guidelines usage and do/don't examples. The first discrete-action pair
  is complete; remaining examples are pending.
- [ ] Specs anatomy, state, color, shape-morph, target, corner, and measurement
      diagrams.
- [ ] Accessibility images and videos.