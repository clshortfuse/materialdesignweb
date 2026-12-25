# Feedback & Overlays

Use feedback components for progress, confirmations, and transient UI.

## Components

- `mdw-dialog`
- `mdw-snackbar`
- `mdw-progress`
- `mdw-tooltip`
- `mdw-badge`
- `mdw-bottom-sheet`
- `mdw-side-sheet`
- `mdw-popup`
- `mdw-scrim`

## Example

```html
<mdw-dialog id="confirm">
  <mdw-title slot=headline>Confirm</mdw-title>
  <mdw-body>Delete this item?</mdw-body>
  <mdw-dialog-actions slot=actions>
    <mdw-button outlined>Cancel</mdw-button>
    <mdw-button filled>Delete</mdw-button>
  </mdw-dialog-actions>
</mdw-dialog>
```

## Full-screen dialogs

Add `fullscreen` to `mdw-dialog` for Material 3 full-screen dialog presentation:

- `fullscreen` (or `fullscreen="compact"`): full-screen below `600px`, automatically adapting to a centered basic dialog at `600px` and above.
- `fullscreen="always"`: full-screen at any viewport width.

In full-screen mode, `mdw-dialog` renders a pinned `64px` header with a leading close button (`×`), a `title-large` headline, and the trailing `actions` slot (hiding the default `cancel` button so `confirm` appears in the header). Scrolling the content elevates the header to `surface-container` and adds a full divider. Clicking the leading close button or pressing `Escape` dispatches a cancelable `cancel` event so applications can show an unsaved-changes confirmation dialog before closing.

## Alert dialogs & `prompt()`

Add `alert` to `mdw-dialog` for destructive or urgent confirmations (`role="alertdialog"`, disables scrim/backdrop click dismissal and non-modal `focusout` dismissal while keeping action buttons and cancelable `Escape`). Use `confirm-ink` (for example `confirm-ink="error"`) to tint the default confirm button, and call `await dialog.prompt()` to open modally and resolve with `returnValue` when closed:

```html
<mdw-dialog id="confirm-delete" alert confirm-ink="error" headline="Delete item?" confirm="Delete" cancel="Cancel">
  This action cannot be undone.
</mdw-dialog>
```

```js
const result = await document.getElementById('confirm-delete').prompt();
// result: 'confirm' | 'cancel' | ''
```

## Snackbars

`mdw-snackbar-container` enforces Material 3 single-active FIFO queueing (at most one visible `mdw-snackbar` at a time) across its direct slotted `<mdw-snackbar>` children. Additional snackbars opened via the `open` attribute or `show()` wait until the active snackbar closes and finishes its exit animation. Dismissal timing remains under application control.

## Related demos

- Dialogs: https://clshortfuse.github.io/materialdesignweb/components/dialogs.html
- Snackbar: https://clshortfuse.github.io/materialdesignweb/components/snackbar.html
- Progress: https://clshortfuse.github.io/materialdesignweb/components/progress.html
- Tooltip: https://clshortfuse.github.io/materialdesignweb/components/tooltip.html
- Badge: https://clshortfuse.github.io/materialdesignweb/components/badge.html
- Bottom sheet: https://clshortfuse.github.io/materialdesignweb/components/bottomsheet.html
