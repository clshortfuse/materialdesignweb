# Floating action buttons

`mdw-fab` supports `fab-size="medium"` for an 80px medium FAB at default
density. It uses a 28px icon and 20px corner radius. When `extended` is present,
the icon and label have a 12px gap and the default text style is `title-large`.
An explicit `type-style` can override that text style.

The existing default, `fab-size="small"`, and `fab-size="large"` behaviors are
unchanged. In particular, the older `small` is not the 56px Expressive small
extended FAB. The medium variant and its comparison fixture do not establish
full Material 3 conformance.

See the [FAB demo](../../demo/components/buttons.html) and the
[extended FAB comparison fixture](../../demo/material3/components/extendedfab/extendedfab-overview-img-001.html).