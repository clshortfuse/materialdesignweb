# Controls & Inputs

Controls are HTML-first. Drop tags in markup and use attributes for variants.
Use `gap` and `padding` from layout components for spacing.

## Common controls

- Buttons: `mdw-button`, `mdw-icon-button`, `mdw-fab`, `mdw-segmented-button`
- Selection: `mdw-checkbox`, `mdw-radio`, `mdw-switch`
- Inputs: `mdw-input`, `mdw-textarea`, `mdw-select`
- Chips: `mdw-chip`, `mdw-filter-chip`, `mdw-input-chip`
- Sliders: `mdw-slider`

## Example

```html
<mdw-box gap=12>
  <mdw-input label="Email" required></mdw-input>
  <mdw-textarea label="Message"></mdw-textarea>
  <mdw-box row x=end gap=8>
    <mdw-button outlined>Cancel</mdw-button>
    <mdw-button filled>Send</mdw-button>
  </mdw-box>
</mdw-box>
```

## Text field validation, supporting text, and counter

`mdw-input`, `mdw-textarea`, and `mdw-select` share `TextFieldMixin`:

- `supporting` (attribute) or `slot="supporting"`: helper text shown beneath the field (linked via `aria-describedby="supporting"`).
- `error`: explicit error message that immediately displays the error outline, ink, message, and `aria-invalid="true"`.
- Native constraint validation (`required`, `minlength`, `maxlength`, `pattern`, `setCustomValidity()`): error styling and `validationMessage` appear after `blur` or `reportValidity()`, update live on input, and clear on form reset.
- `counter`: opt-in boolean attribute that displays the current character count in the supporting row (`length/maxlength` when `maxlength` is set, or `length` otherwise).

```html
<mdw-input
  outlined
  label="VIN"
  minlength="17"
  maxlength="17"
  supporting="17-character vehicle ID"
  counter
  required
></mdw-input>
```

## Related demos

- Buttons: https://clshortfuse.github.io/materialdesignweb/components/buttons.html
- Inputs: https://clshortfuse.github.io/materialdesignweb/components/textinput.html
- Text Area: https://clshortfuse.github.io/materialdesignweb/components/textarea.html
- Select: https://clshortfuse.github.io/materialdesignweb/components/select.html
- Switches: https://clshortfuse.github.io/materialdesignweb/components/switches.html
- Sliders: https://clshortfuse.github.io/materialdesignweb/components/sliders.html
- Chips: https://clshortfuse.github.io/materialdesignweb/components/chips.html
