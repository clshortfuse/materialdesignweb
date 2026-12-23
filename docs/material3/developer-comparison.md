# Material 3 developer comparison pilot

`npm run material3:check` generates a self-contained interactive report at
`.test/material3-check/index.html`. Open it locally or publish it as a CI
artifact. It captures twenty-eight indexed Material fixtures: three Lists scenarios,
six Buttons scenarios, and initial Cards, Switch, Checkbox, Radio, Badges,
Divider, IconButton, Slider, Progress, FAB, extended FAB, Chips, TextField,
NavBar, NavRail, Snackbar, and Tooltip overviews. FAB and extended FAB use the
same MDW component. The newer fixtures are initial approximations; consult the
per-scenario notes for unsupported variants and missing context.
This does not cover the full Material component catalog. Pinned Playwright
Chromium, Firefox, and WebKit run sequentially. Scenario-specific geometry
checks use a ±0.5px tolerance. WebKit is not Safari; real Safari testing remains
separate.

The standalone report embeds the MDW `Box` and `TopAppBar` components; no local
server or separate component bundle is required when opening the report.
Badge navigation configurations and the drawer trailing count are indexed
comparison scenarios with the same reference verification, browser captures,
slider, overlay, and diagnostic diff as other scenarios. Their fixtures are
initial approximations; the drawer uses trailing count text, not an icon badge.

The overview displays the reference and all three browser captures together for
each scenario. Select a preview to open its detailed comparison; unavailable
or unrequested engines are marked instead of disappearing. The detail view
compares the selected capture with the indexed Material image or another browser,
using a draggable comparison slider, opacity overlay, and RGB difference views. This is a small
subset of the Material component catalog. The catalog definitions live in
`scripts/material3-catalog.js`; `npm run test:material3-catalog` verifies unique
IDs, reference dimensions and fingerprints, and fixture availability. To add a
scenario, first index the official source and fingerprint in `media-index.md`,
create a public-API fixture and focused tests, and then add its metadata,
component imports, and evidence-backed geometry checks to the catalog. Empty
scenario-specific checks mean only fixture dimensions are checked, not that
the design conforms. The overview offers component links and text filtering.
`npm run test:material3-fixtures` runs focused Card and selection-state fixture
tests with the pinned Playwright browsers; use the documented Docker fallback
on hosts without browser dependencies. Each indexed reference is explicitly
scaled from its documented 2× density; unexpected dimensions are rejected. The exact-RGB mismatch
percentage is diagnostic, not a conformance threshold. Artwork is substituted,
and typography, antialiasing, and color rendering can differ. See the Lists
and Buttons audits for requirements and known gaps; these checks do not prove accessibility,
behavior, or overall Material conformance.

The report also compares pixels using the repository's Pixelmatch implementation
at threshold 0.1 with antialiased pixels excluded and shows its diff in the
heatmap. Exact RGB differences remain available separately. Neither percentage
is a pass/fail threshold. Reference images are resampled to fixture dimensions
using the browser canvas before comparison; no automatic alignment or masking
is performed. Background, colors, typography, and unmasked artwork all affect the score.
Optional `masks` entries in `scripts/material3-catalog.js` exclude explicitly
identified regions from both OCR and pixel comparisons. Each region has integer
CSS-pixel `x`, `y`, and `width`/`height` (or `right`/`bottom`, exclusive), plus
a reason. Coordinates refer to the fixture canvas, not the 2× source image.
The same areas are blanked on both OCR inputs and excluded from both pixel
counts and the denominator, including overlaps only once. Numbered, translucent
outlines show the exclusion bounds over either original image in every view;
toggle them off to inspect the image underneath. The heatmap also shows excluded
pixels in gray; slider and overlay retain the original images.
Pixelmatch's antialias detection near mask edges may be influenced by blanking.
Masks can conceal layout and content defects; compare the unmasked images too.
The FAB, snackbar, switch, and checkbox fixtures use an 8px grid approximation
based on sampled backgrounds. Flat backgrounds were also corrected for the
extended FAB, chips, text field, navigation bar, radio, and tooltip examples.
Other fixtures still need individual background review.

Tesseract.js recognizes English text in each verified official image and each
capture; captures are enlarged to the indexed reference dimensions for OCR.
The bundled English language data allows OCR without a language-data download.
The detail view compares recognized words and shows both raw transcripts.
OCR is approximate, may invent or miss text, and its word comparison is
diagnostic rather than a conformance or accessibility check. OCR failures make
the runner fail and are shown in the report.

Browser Back and Forward navigate between overview and detail. Detail links
encode the scenario and selected browser in the URL fragment and can be
reloaded or shared alongside the generated report. The app-bar back action
returns to the overview, including when a detail link was opened directly.
After generating the report, `npm run test:material3-report` exercises this
navigation in all three Playwright engines.

The detail view also shows the `#fixture` HTML from the fixture file,
not the browser-upgraded DOM, formatted for readability. Mixed text and element
content remains inline to avoid changing its meaning. The source path is shown alongside it; consult
that file for imports and fixture-specific CSS needed to reproduce the example.

The overview includes an isolated, live native-element comparison of browser
defaults and the current `generateResetCSS()` output. Both render the same
markup and theme tokens in the browser viewing the report; they are not
Playwright cross-browser captures. The mapping and reset opt-out are documented
in `docs/theming/README.md`.

The runner fetches the official image, verifies its indexed SHA-256, and embeds
it in the generated report. Do not commit the generated report or the official
asset without verifying redistribution rights. For offline or proxy-restricted
hosts, select a single scenario using `--scenario lists-overview-img-004` and
provide its exact indexed image using `--reference /path/to/image.png`.
Use `--component lists` or `--component buttons` to select a component.
Use `--browsers chromium,firefox,webkit` to select engines and `--output PATH`
to change the report path, e.g. `npm run material3:check -- --browsers chromium`.
Missing browsers and failed geometry checks yield a nonzero exit status while
still producing a report with the available results. Reference download or hash
errors are reported per scenario and also cause a nonzero exit. Install the pinned Playwright browsers or
use the Docker fallback in `docs/local-browser-testing.md` if necessary.

The runner imports current source components instead of the generated demo
bundle. It uses the locally generated `demo/theme.css` and fixture styles;
run `npm run build:demo:css` when the theme is absent or needs regeneration.
The fixed environment is a 1600×1000 viewport, device scale 1, light color
scheme, reduced motion, and the locally installed Roboto 400 font. Font use by
the fixture and host OS can affect text rasterization. The output records
browser versions and generation time.