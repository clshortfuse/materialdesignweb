# Navigation

Navigation components organize app structure and flows. Use `mdw-root` slots for
app bars and side navigation.

## Navigation components

- App bars: `mdw-top-app-bar`, `mdw-bottom-app-bar`
- Navigation: `mdw-nav-bar`, `mdw-nav-drawer`, `mdw-nav-rail`
- Drawer organization: `mdw-nav-drawer`, `mdw-nav-drawer-section`
- Tabs: `mdw-tab`, `mdw-tab-list`, `mdw-tab-panel`, `mdw-tab-content`
- Menus & lists: `mdw-menu`, `mdw-list`, `mdw-list-tree`,
  `mdw-list-tree-item`, `mdw-listbox`

## Adaptive breakpoints

Shell and floating container defaults follow Material 3 window-size classes:

- **Compact (`< 600px`):** `mdw-nav-bar` open (`auto-close="600"`),
  `mdw-fab-container` visible (`hide-breakpoint="600"`, `16px` margin),
  `mdw-snackbar-container` centered (`16px` margin).
- **Medium / Expanded (`600–1199px`):** `mdw-nav-rail` fixed, open, and
  collapsed (`96px`; `auto-open="600"`, `auto-expand="1200"`, `auto-close="-1"`,
  `fixed-breakpoint="600"`), `mdw-fab-container` hidden,
  `mdw-snackbar-container` uses `24px` margin.
- **Large+ (`1200px+`):** `mdw-nav-rail` auto-expands (`220px–360px`),
  `mdw-snackbar-container` start-aligned (`60ch`). For legacy `mdw-nav-drawer`
  shells (`auto-open="1200"`, `fixed-breakpoint="1200"`), set
  `auto-close="1200"` (and `auto-expand="-1"` if desired) on `mdw-nav-rail`.

## Expandable navigation rail (M3 Expressive)

`mdw-nav-rail` defaults to the M3 Expressive `96px` collapsed width and expands
to `220px–360px` (customizable via `--mdw-nav-rail__expanded-width`) when
`expanded` is set. Direct `mdw-nav-rail-item` children, items inside
`mdw-nav-drawer-section`, and `<mdw-fab slot="start">` sync automatically to
`expanded` / `extended`.

- Toggle buttons are author-slotted in `slot="start"`.
- Expanded item active indicators hug their icon, label, and optional badge
  with `16px` inner padding and `20px` rail margins per Material 3 Expressive
  while keeping full-width interactive hit targets. Add `full-width` to
  `mdw-nav-rail` or individual `mdw-nav-rail-item` elements for drawer-style
  full-width indicators.
- Add `modal` to overlay content with a scrim, `surface-container` surface, and
  `16px` trailing-edge corner radius while keeping the host at `96px` in flow.
  Clicking the scrim or pressing `Escape` collapses `expanded` while keeping
  `open`.
- `auto-expand` defaults to `1200` (expanding at `1200px+` and collapsing below
  `1200px`); pass `auto-expand="-1"` to disable automatic expansion.

```html
<mdw-nav-rail id="rail" modal>
  <mdw-icon-button slot="start" icon="menu" aria-label="Toggle navigation"
    onclick="rail.expanded = !rail.expanded"></mdw-icon-button>
  <mdw-fab slot="start" icon="edit" elevation="0">Compose</mdw-fab>
  <mdw-nav-rail-item icon="inbox" active badge="24">Inbox</mdw-nav-rail-item>
  <mdw-nav-rail-item icon="send">Outbox</mdw-nav-rail-item>
</mdw-nav-rail>
```

> **Note:** `mdw-nav-drawer` remains supported for legacy layouts, but Material 3
> Expressive deprecates navigation drawers in favor of expandable
> `mdw-nav-rail`.

## List trees

Use `mdw-list-tree` with direct `mdw-list-tree-item` children. Nested branches
use another `mdw-list-tree` assigned to the parent item's `expansion` slot. The
first direct expansion tree is an owned `group`. A ListTree outside that
expansion topology is an independent tree owner. The component types provide
fixed ARIA semantics: ordinary `mdw-list-item` elements are not tree items. Only
a tree item with an owned expansion tree is exposed and activated as a
collapsible branch; other expansion content does not acquire tree disclosure
semantics.

```html
<mdw-list-tree>
  <mdw-list-tree-item expanded>
    Parent
    <mdw-list-tree slot="expansion">
      <mdw-list-tree-item>Child</mdw-list-tree-item>
    </mdw-list-tree>
  </mdw-list-tree-item>
</mdw-list-tree>
```

Use `mdw-list` for a non-hierarchical list. Use `mdw-list-tree` when disclosure
keyboard behavior and hierarchical ownership are required.

## Navigation drawer sections

Use `headline` or `slot="headline"` to label the drawer. Use drawer sections to
group related destinations. Add `divider` to render the recommended divider
before a section, and use `label` or `slot="label"` for visible group labels.

```html
<mdw-nav-drawer headline="Mail">
  <mdw-nav-drawer-section>
    <mdw-nav-drawer-item icon="inbox" active badge="24">Inbox</mdw-nav-drawer-item>
    <mdw-nav-drawer-item icon="send">Outbox</mdw-nav-drawer-item>
  </mdw-nav-drawer-section>
  <mdw-nav-drawer-section divider label="Labels">
    <mdw-nav-drawer-item icon="folder">Label</mdw-nav-drawer-item>
  </mdw-nav-drawer-section>
</mdw-nav-drawer>
```

## Example

```html
<mdw-root>
  <mdw-page>
    <mdw-pane>
      <mdw-top-app-bar headline="App"></mdw-top-app-bar>
      <mdw-box padding=pane gap=16>
        <mdw-tab-list tab-content-id="tabs">
          <mdw-tab href="#overview">Overview</mdw-tab>
          <mdw-tab href="#activity">Activity</mdw-tab>
        </mdw-tab-list>
        <mdw-tab-content id="tabs">
          <mdw-tab-panel id="overview">Overview content</mdw-tab-panel>
          <mdw-tab-panel id="activity">Activity content</mdw-tab-panel>
        </mdw-tab-content>
      </mdw-box>
    </mdw-pane>
  </mdw-page>
</mdw-root>
```

## Related demos

- App bars: https://clshortfuse.github.io/materialdesignweb/components/topappbar.html
- Nav bar: https://clshortfuse.github.io/materialdesignweb/components/navbar.html
- Nav drawer: https://clshortfuse.github.io/materialdesignweb/components/navdrawer.html
- Nav rail: https://clshortfuse.github.io/materialdesignweb/components/navrail.html
- Tabs: https://clshortfuse.github.io/materialdesignweb/components/tabs.html
- Menus: https://clshortfuse.github.io/materialdesignweb/components/menus.html
- Lists: https://clshortfuse.github.io/materialdesignweb/components/list.html
