# Theming

Three simple options:

- Prebuilt CSS: generate a `theme.css` at build time and include it.
  ```html
  <link rel="stylesheet" href="/theme.css">
  ```

- JS via URL params (loader/CDN): append `?color=6750A4` (and `custom`, `lightness`, `resetCSS`) to the module URL.
  ```html
  <script src="https://cdn.jsdelivr.net/npm/@shortfuse/materialdesignweb?color=6750A4"></script>
  <!-- Add resetCSS=false to disable native-element resets -->
  ```

- JS on demand (`setupTheme`): call the helper to inject CSS variables at runtime.
  ```js
  import { setupTheme } from './services/theme.js';
  setupTheme({ color: '#6750A4', custom: [['alias','aqua']], lightness: 'auto' });
  ```

Notes

- Default primary color is `#6750A4`.
- `custom` entries are `['name','#hex']` pairs; URL `custom` uses `name:hex` syntax.
- `lightness` can be `auto`, `light`, or `dark`.

## Native-element reset

The theme loader and generated CSS include a reset by default. It applies theme
background and ink to `html`, body-large typography to `html` and `body`, and
zeroes their margin and padding. Headings and paragraphs receive the following
type-scale defaults while retaining browser-defined margins, which collapse
normally. Browser heading margins may change in computed size because their
`em` values use the heading's font size:

| Element | Type scale |
| --- | --- |
| `h1` | headline-large |
| `h2` | headline-small |
| `h3` | title-large |
| `h4` | title-medium |
| `h5` | title-small |
| `h6` | label-small |
| `p` | body-large |

These low-specificity native-element styles are defaults, not a required
semantic mapping. Override them with normal CSS or use MDW typography components
for specific roles. The reset affects existing native headings and paragraphs;
set `resetCSS=false` to omit it when generating CSS or using the theme loader.
`setupTheme()` injects theme variables but does not add the reset.

## Applying theme colors

Use `color` to set the surface/background token. `ink` is optional and only
needed to override the default `on-${color}` ink token.

```html
<mdw-button color="primary">Primary</mdw-button>
<mdw-button color="secondary">Secondary</mdw-button>

<!-- Override ink when you want a different on-color than the default -->
<mdw-button color="primary" ink="on-surface">Primary + on-surface</mdw-button>
<mdw-card color="primary-container">
  <mdw-title>Card</mdw-title>
</mdw-card>
```

Use CSS variables for custom styling:

```css
.custom {
  background: rgb(var(--mdw-color__primary));
  color: rgb(var(--mdw-color__on-primary));
  border-radius: var(--mdw-shape__medium);
}
```
