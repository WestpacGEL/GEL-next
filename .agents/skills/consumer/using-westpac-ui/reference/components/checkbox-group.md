## CheckboxGroup

**Import:** `import { CheckboxGroup, CheckboxGroupCheckbox } from '@westpac/ui/checkbox-group';`

Group of checkboxes.

| Prop           | Type                                             | Default | Description                     |
| -------------- | ------------------------------------------------ | ------- | ------------------------------- |
| `size`         | `ResponsiveVariants<'medium' \| 'large'>`        | —       | Checkbox size                   |
| `orientation`  | `ResponsiveVariants<'horizontal' \| 'vertical'>` | —       | Layout direction                |
| `errorMessage` | `string \| string[]`                             | —       | Error messages                  |
| `hintMessage`  | `HintProps['children']`                          | —       | Hint text                       |
| `showAmount`   | `number`                                         | —       | Show N items then reveal button |
| `checkboxes`   | `CheckboxGroupCheckboxProps[]`                   | —       | Data-driven alternative         |

**Checkbox entry props**

Set these props on each entry in `checkboxes`, not on `CheckboxGroup`.

| Prop              | Type      | Default | Description                                                      |
| ----------------- | --------- | ------- | ---------------------------------------------------------------- |
| `isIndeterminate` | `boolean` | `false` | Displays a dash and exposes mixed state regardless of selection. |

Mixed state remains active until the consumer sets `isIndeterminate` to `false`. Clearing mixed state does not change whether the option is selected.

**Incorrect (native checkbox inputs instead of `CheckboxGroupCheckbox`)**

```tsx
<CheckboxGroup label="Options" orientation="vertical">
  <label>
    <input type="checkbox" value="a" /> Option A
  </label>
  <label>
    <input type="checkbox" value="b" /> Option B
  </label>
</CheckboxGroup>
```

**Correct**

```tsx
<CheckboxGroup
  label="Options"
  checkboxes={[
    { value: 'a', label: 'Option A', isIndeterminate: true },
    { value: 'b', label: 'Option B' },
  ]}
/>
```

Option A is initially unselected but displays a dash. Clicking or pressing Space toggles selection without clearing mixed state.

**Capabilities:** Responsive size/orientation; error/hint messages; show/reveal pattern; data-driven or compositional · Consumer-controlled indeterminate state · Built on react-aria. `ref` is a `FocusHandle` (`{ focus() }`) that focuses the first enabled checkbox. Pass `field.ref` from react-hook-form so validation errors focus the field.
