# @westpac/ui

## 1.22.3

### Patch Changes

- 5000d61: Fixed grouped Autocomplete option rendering and restored the no-results message when a selected value is replaced with an unmatched search.
- a0a11df: Fix FilterButtons crashing when the number of filter buttons decreases.
- 1a72edf: Fix pagination link navigation, accessible link semantics and incorrect Next page destinations.
- 72ef6d8: Fix published type declarations so responsive props retain their types in consumer projects.
- f51c676: Add useClient directive to various subcomponents that use hooks to revent crashes

## 1.22.2

### Patch Changes

- 08d2d0e: Fix keyboard focus escaping Modal, Flyout and BottomSheet when multiple React Aria copies are installed, preserving Escape dismissal and focus restoration.

## 1.22.1

### Patch Changes

- 2186ef9: Remove React warnings by preventing state props from being forwarded to the DOM

## 1.22.0

### Minor Changes

- dc5a8b8: Added status variation of the progress rope component
- 4ac1d15: Add indeterminate state to checkboxes

## 1.21.0

### Minor Changes

- 11fc34d: Added paperclip icon

### Patch Changes

- 0caba0c: Disabled months in the DatePicker dropdown that are out of range

## 1.20.3

### Patch Changes

- 9db7ede: Removed the manual focus from the popover component, which was causing a screen-reader double-read issue.

## 1.20.2

### Patch Changes

- f0f9647: Adjusted screenreader behaviour in the popover component

## 1.20.1

### Patch Changes

- d761c80: Pass through the min/max date values to the date-picker.
  Fixed props leaking to the DOM

## 1.20.0

### Minor Changes

- 79f4109: Add optional display text value to the multiselect component
- c91cc6f: Added polymorphic rendering to the breadcrumb component. Note that adding href on an item without a link tag will generate a type error - specify the tag to fix.
  Link now applied RouterProvider's useHref to the rendered href of native anchors.

### Patch Changes

- 9938a84: Prevents Compacta from adding focus ring when input is clicked. Prevents Compacta from focusing upon initial page load.
- 0387979: Fixed MultiSelect dropdown not following its trigger when surrounding content shifts the layout while the dropdown is open.

## 1.19.0

### Minor Changes

- 20f0934: Forward refs on composite form fields so form libraries such as react-hook-form can focus them on validation errors (`field.ref` → `focus()`):
  - Single controls forward a DOM ref to their focusable element, like `Input` and `Button` already do: `Switch` → the switch `<input>`, `DatePicker` → the first editable date segment, `MultiSelect` → the trigger button.
  - Groups (`RadioGroup`, `CheckboxGroup`, `Selector` with `radio`/`checkbox`/`button` types, `ButtonGroup`) forward a `FocusHandle` (`{ focus() }`, exported from `@westpac/ui`). `focus()` uses react-aria's focus manager to focus the group's first tabbable option at call time, so it follows the selected radio (roving tabindex), skips disabled options, and works when options render after mount.

  `RadioGroupRadio` and `CheckboxGroupCheckbox` refs now point at the `<input>` instead of the wrapping `<label>`, in line with react-hook-form's guidance that a field ref should be the focusable input.

  Fixed: the "Show N more items" button in `RadioGroup`/`CheckboxGroup` now moves focus to the first revealed option (it previously called `focus()` on a non-focusable label).

  Adds `@react-aria/focus` as a direct dependency.

### Patch Changes

- 20f0934: `DatePicker`: the date field no longer wraps its year segment onto a second line when the page font is wider than the design system's default. The per-size width is now a minimum (`min-w-*`) and segments are kept on one line (`whitespace-nowrap`), so the field grows to fit its content instead of overflowing.
- e419df1: `DatePicker`: no longer throws `ReferenceError: document is not defined` when rendered on the server (for example during Next.js prerendering). The default portal container lookup is now skipped outside the browser, matching the other portalled components.
- 20f0934: `MultiSelect`: fixed keyboard users being unable to select options. The dropdown is a non-modal react-aria popover, which react-aria dismisses on any page scroll; because focus moves into the dropdown (filter input, "Select all", options) the browser could scroll the page while arrowing through options and the dropdown closed mid-navigation. The popover no longer closes on scroll (all dismissal is handled by the component: blur, Escape, Tab, dismiss button), and focus moves inside the dropdown with react-aria's `focusWithoutScrolling` so the page does not jump. Also removed the incorrect `aria-modal="true"` from the non-modal popover.

## 1.18.0

### Minor Changes

- 6fb2b1c: Added configurable primary and secondary button props to ModalFooter.
- 998ef2e: Polymorphic rendering capabilities added to the Link component

## 1.17.0

### Minor Changes

- d935603: Added polymorphic rendering support for button component

### Patch Changes

- 4ea3692: Declare react-dom as a peer dependency.

## 1.16.0

### Minor Changes

- b05394a: export PassCodeRef type from PassCode component

## 1.15.2

### Patch Changes

- b8a2199: Update internationalized/date package
- eefe4eb: Add paste handling for mobile

## 1.15.1

### Patch Changes

- d946e26: InputGroup - merge child className instead of overwriting it

## 1.15.0

### Minor Changes

- 55d5f0d: Added new flyout component

## 1.14.0

### Minor Changes

- 450398a: Update the pass-code index on text paste

## 1.13.1

### Patch Changes

- bfcda6f: Allow for pass-code string to be pasted in mobile browser

## 1.13.0

### Minor Changes

- a885e5a: - Prevent button text from clipping vertically
  - Add dropdown subpath export

## 1.12.0

### Minor Changes

- 6d3c3b0: Added map pin, notification and tablet pictograms, updated mobile device pictogram, and updated phone and tablet icons.
- aa3e2c1: add panel icons

## 1.11.0

### Minor Changes

- c819708: forward ref to heading tag

## 1.10.0

### Minor Changes

- 6866a0c: Select component edited so when caret icon clicked the dropdown does open

## 1.9.1

### Patch Changes

- fe5dc2c: Fix Alert text wrapping below the `xsl` breakpoint

  The Alert `base` slot only applied `flex` at the `xsl` breakpoint and above, so
  on smaller viewports the icon and body were not laid out as flex items and the
  text wrapped incorrectly. The `flex` layout is now applied at all breakpoints.

  No consumer action is required. The fix is applied automatically on upgrade.

## 1.9.0

### Minor Changes

- 8cf1528: add id to passcode inputs

## 1.8.0

### Minor Changes

- 987c581: add passport icons
- eeb1ec4: Add oneTimeCode prop to enable autocomplete for passcode

## 1.7.0

### Minor Changes

- b174067: remove id from field prop spread

## 1.6.0

### Minor Changes

- 5619187: Add errorTitle change to InputGroup component

## 1.5.0

### Minor Changes

- da43fc5: Add errorTitle prop to ErrorMessage and Field component. Additionally, new flag icon
- c275be2: Add controlled mode support to `SelectorButtonGroup`. Passing an `onChange` callback opts the component into controlled mode, where the `value` prop drives selection. Pass an empty string to `value` to clear the selection. Uncontrolled behaviour (internal `useState`) is preserved when `onChange` is omitted.

## 1.4.0

### Minor Changes

- 8d68001: added bed, bath and passkey icons

## 1.3.2

### Patch Changes

- 7e97f6b: - export usePagination hook from component library
  - updated components that were using a portalContainer to look for data-brand instead of data-theme

## 1.3.1

### Patch Changes

- 6bf4357: - updated padding on the panel of the popover component

## 1.3.0

### Minor Changes

- d699475: - added sort icon
  - updated backdrop overlays for modal type components to have less opacity

## 1.2.1

### Patch Changes

- 11f023c: fixed style issue with autocomplete dropdown

## 1.2.0

### Minor Changes

- ba74b1e: - added hideFilter prop to MultiSelect to hide the filter in dropdown
  - added hideSelectAll prop to MultiSelect to hide the Select All option in dropdown
  - added width prop to MultiSelect for fixed widths similar to the Input component

### Patch Changes

- 5aa6631: - fix security issues in style-config
  - fix deprecated prop usage in autocomplete after package updates

## 1.1.2

### Patch Changes

- a55faea: set a default portalContainer for MultiSelect so styles render correctly in more situations without providing portalContainer

## 1.1.1

### Patch Changes

- 2eebb35: - fix issue with font import in style config
  - fix security issues

## 1.1.0

### Minor Changes

- bd3422f: add onPasteComplete handler to passcode

## 1.0.0

### 📦 Major Changes — @westpac/ui & @westpac/style-config

We are introducing a new architecture separating UI (@westpac/ui) components from style configuration (@westpac/style-config):

- @westpac/style-config now provides:
  - Tailwind tokens
  - Light/dark theming
  - CSS + W3C design tokens

---

### 🚨 Migration Steps

1. Remove your existing tailwind.config.js and Follow the update instruction at [Tailwind CSS Upgrade Guide.](https://tailwindcss.com/docs/upgrade-guide). If the update command they provide doesn't work scroll down to the manual update instructions and follow those.

2. Install the updated dependencies:

```bash
npm i @westpac/ui @westpac/style-config tailwindcss@4 postcss tailwind-variants@~3.1.1
```

3. Import global styles in your main CSS file:

```css
@import 'tailwindcss';
/* Tailwind setup */
@import '@westpac/style-config/tailwind';
/* Register GEL components source for Tailwind */
@source "<relative_path>/node_modules/@westpac/ui/src";

/* For brand theming, import the required brand stylesheets: */
@import '@westpac/style-config/themes/wbc';
@import '@westpac/style-config/themes/stg';
@import '@westpac/style-config/themes/bom';
@import '@westpac/style-config/themes/bsa';

/* Also the fonts required for each theme: */
/* WBC fonts */
@font-face {
  src:
    url('/fonts/Westpac-Bold-v2.007.woff2') format('woff2'),
    url('/fonts/Westpac-Bold-v2.007.woff') format('woff');
  font-family: 'Westpac';
  font-weight: 100 900;
  font-style: normal;
}

/* STG fonts */
@font-face {
  src:
    url('/fonts/dragonbold-bold-webfont.woff2') format('woff2'),
    url('/fonts/dragonbold-bold-webfont.woff') format('woff');
  font-family: 'Dragon Bold';
  font-weight: 100 900;
  font-style: normal;
}
```

4. After including the css file to enable brand + theme switching, ensure your root HTML element includes:

NOTE: Be sure to pass the brand with data-brand as previously it was data-theme

#### NOTE: Dark Mode has been disabled for this release and switching to dark mode will not do anything.

```html
<html data-brand="wbc" data-theme="dark|light">
  <!-- Your app content -->
</html>
or
<div data-brand="wbc" data-theme="dark|light">
  <!-- Your app content -->
</div>
```

5. Update your `eslint.config.mjs` file

```mjs
import eslintConfig from '@westpac/eslint-config/nextjs';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  ...eslintConfig,
  {
    settings: {
      'better-tailwindcss': {
        // tailwindcss 4: the path to the entry file of the css based tailwind config (eg: `src/global.css`)
        entryPoint: 'src/globals.css',
      },
    },
  },
]);
```

### ✅ Token Updates

We introduced new token names to support a multi-brand + dual-theme system.

##### Before

```tsx
<div className="bg-white">
  <div className="bg-primary rounded-full">
    <AccountIcon color="white" />
  </div>
  <h2 className="text-text">
    My title
    <BankIcon color="link" className="ml-2" />
  </h2>
  <p className="text-text">Lorem ipsum dolor sit amet</p>
</div>
```

##### After

```tsx
<div className="bg-background-white">
  <div className="bg-surface-primary rounded-full">
    <AccountIcon color="mono" />
  </div>
  <h2 className="text-text-body">
    My title
    <BankIcon color="primary" className="ml-2" />
  </h2>
  <p className="text-text-body">Lorem ipsum dolor sit amet</p>
</div>
```

To support migration, a codemod is available to automate this transition.

NOTE: For the path to your files you may not be able to do glob patterns based on system and may have to use something different than what is noted below

```bash
npx jscodeshift --parser=tsx -t node_modules/@westpac/ui/scripts/codemods/gel-tokens-tailwind-v1.cjs <path>/**/*.tsx
```

NOTE: The parser parameter might be different based on your project, if you see a lot of errors, try another parser (babel, flow, ts, tsx)

This will apply the codemod to all specified files in your project. You may have to run this script more than once depending on your project structure and the files you store styles in.

For classes we are unable to replace with the equivalent token the code will inject a `[REPLACE_TOKEN]` string where it will require working with your project designer to manually update it to the correct color token.

If you want to test the upgrade while waiting for your designers we recommened replacing with a token that is close or the hex value i.e. text-black = text-[#000].

To see all the new tokens you can check storybook [Storybook](https://gel-next-storybook-git-westpacgel.vercel.app/?path=/docs/foundation-colours--docs) or the [GEL website](https://gel.westpacgroup.com.au/design-system/wbc/foundation/tokens/colour-tokens)

You can also find the codemod script [here](https://github.com/WestpacGEL/GEL-next/blob/develop/packages/ui/scripts/codemods/gel-tokens-tailwind-v1.cjs)

---

### 🆕 Additional Improvements

#### Style Constants

The constants `BREAKPOINTS` and `SPACING_UNIT` have been moved to `@westpac/style-config/constants`

#### Before

```js
import { BREAKPOINTS, SPACING_UNIT } from '@westpac/ui/theme-constants';
```

#### After

```js
import { BREAKPOINTS, SPACING_UNIT } from '@westpac/style-config/constants';
```

#### Component Updates

- Full support for TailwindCSS v4 and its [latest features](https://tailwindcss.com/blog/tailwindcss-v4)
- Dark mode supported for BOM and BankSA logos

#### Compacta usability update

#### Before

```tsx
() => {
  const [inputs, setInputs] = useState<Record<string, string>>({
    'primary-1234': 'test',
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInputs(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
      <Compacta
        initialCompactas={[
          {
            id: '1234',
            title: { primary: inputs[`primary-1234`] },
          },
          {},
        ]}
        onAdd={() => console.log('add')}
        onRemove={() => console.log('remove')}
      >
        {({ id, setPrimaryTitle, setSecondaryTitle, setTertiaryTitle }) => (
          <Form>
            <FormGroup>
              <Label htmlFor={`primary-${id}`}>Primary</Label>
              <Hint id={`primary-hint-${id}`}>Primary title text</Hint>
              <Input
                aria-describedby={`primary-hint-${id}`}
                name={`primary-${id}`}
                id={`primary-${id}`}
                value={inputs[`primary-${id}`] || ''}
                onChange={e => {
                  handleChange(e);
                  setPrimaryTitle(e.target.value);
                }}
              />
            </FormGroup>
            <FormGroup>
              <Label htmlFor={`secondary-${id}`}>Secondary</Label>
              <Hint id={`secondary-hint-${id}`}>Secondary title text</Hint>
              <Input
                aria-describedby={`secondary-hint-${id}`}
                name={`secondary-${id}`}
                id={`secondary-${id}`}
                value={inputs[`secondary-${id}`] || ''}
                onChange={e => {
                  handleChange(e);
                  setSecondaryTitle(e.target.value);
                }}
              />
            </FormGroup>
            <FormGroup>
              <Label htmlFor={`tertiary-${id}`}>Tertiary</Label>
              <Hint id={`tertiary-hint-${id}`}>Tertiary title text</Hint>
              <Input
                aria-describedby={`tertiary-hint-${id}`}
                name={`tertiary-${id}`}
                id={`tertiary-${id}`}
                value={inputs[`tertiary-${id}`] || ''}
                onChange={e => {
                  handleChange(e);
                  setTertiaryTitle(e.target.value);
                }}
              />
            </FormGroup>
          </Form>
        )}
      </Compacta>
    </>
  );
};
```

#### After

```tsx
() => {
  const { register, watch, setValue } = useForm<Inputs>({
    defaultValues: { items: [{ primary: 'test', secondary: '', tertiary: '', fourth: '' }] },
  });
  const items = watch('items');

  const handleAdd = useCallback(() => {
    setValue('items', [...items, { primary: '', secondary: '', tertiary: '', fourth: '' }]);
  }, [items, setValue]);

  return (
    <form>
      <Compacta onAdd={handleAdd}>
        {items.map((item, index) => (
          <CompactaItem
            key={index}
            title={{ primary: item.primary, secondary: item.secondary, tertiary: item.tertiary }}
            onRemove={() => {
              setValue('items', [...items.slice(0, index), ...items.slice(index + 1)]);
            }}
          >
            <Field label="Primary" hintMessage="Primary title text">
              <Input {...register(`items.${index}.primary`)} />
            </Field>
            <Field label="Secondary" hintMessage="Secondary title text">
              <Input {...register(`items.${index}.secondary`)} />
            </Field>
            <Field label="Tertiary" hintMessage="Tertiary title text">
              <Input {...register(`items.${index}.tertiary`)} />
            </Field>
            <Field label="Fourth" hintMessage="Fourth field">
              <Input {...register(`items.${index}.fourth`)} />
            </Field>
          </CompactaItem>
        ))}
      </Compacta>
    </form>
  );
};
```

#### Repeater aligned with Compacta specification

#### Before

```jsx
<Repeater>
  <FormGroup>
    <div className="mb-4">
      <FormLabel htmlFor={`input${groupOneId}`}>Label 1</FormLabel>
      <Input
        aria-describedby={`inputHint${groupOneId}`}
        className="w-full"
        id={`input${groupOneId}`}
        name={`input${groupOneId}`}
      />
    </div>
    <div>
      <FormLabel htmlFor={`input${groupTwoId}`}>Label 2</FormLabel>
      <Input
        aria-describedby={`inputHint${groupTwoId}`}
        className="w-full"
        id={`input${groupTwoId}`}
        name={`input${groupTwoId}`}
      />
    </div>
  </FormGroup>
</Repeater>
```

#### After

```tsx
() => {
  const { register, watch, setValue } = useForm<Inputs>({
    defaultValues: { items: [{ label: '' }] },
  });
  const items = watch('items');

  const handleAdd = useCallback(() => {
    setValue('items', [...items, { label: '' }]);
  }, [items, setValue]);

  return (
    <form>
      <Repeater onAdd={handleAdd}>
        {items.map((item, index) => (
          <RepeaterItem
            key={index}
            title={{
              primary: item.primary,
              secondary: item.secondary,
              tertiary: item.tertiary,
            }}
            onRemove={() => {
              setValue('items', [...items.slice(0, index), ...items.slice(index + 1)]);
            }}
          >
            <Field label="Label">
              <Input {...register(`items.${index}.label`)} />
            </Field>
          </RepeaterItem>
        ))}
      </Repeater>
    </form>
  );
};
```

### Accordion now uses useDisclose from react-aria

defaultExpandedKeys prop now works off the id value of the AccordionItem

#### Before

```jsx
<Accordion defaultExpandedKeys={['keyValue']}>
  <AccordionItem key="keyValue">Content</AccordionItem>
</Accordion>
```

#### After

```jsx
<Accordion defaultExpandedKeys={['idValue']}>
  <AccordionItem key="keyValue" id="idValue">
    Content
  </AccordionItem>
</Accordion>
```

### ButtonGroup now uses useButtonGroupToggle from react-aria

#### Before

```jsx
<ButtonGroup
  value={value}
  buttons={[
    { value: 'Left', label: 'Left' },
    { value: 'Middle', label: 'Middle' },
    { value: 'Right', label: 'Right' },
  ]}
/>
```

#### After

```jsx
<ButtonGroup selectedKeys={value}>
  <ButtonGroupButton id="Left">Left</ButtonGroupButton>
  <ButtonGroupButton id="Middle">Middle</ButtonGroupButton>
  <ButtonGroupButton id="Right">Right</ButtonGroupButton>
</ButtonGroup>
```

### New Datepicker using react-aria hooks

#### Before

```jsx
<DatePicker disableDates={['2023-10-10']} />
```

#### After

```jsx
() => {
  const disableDates = ["2023-10-20"];
  const isDateUnavailable = (date: DateValue) =>
    disableDates.some(
      (disableDate) => disableDate.toString() === date.toString()
    );

  return <DatePicker isDateUnavailable={isDateUnavailable} />;
};
```

### Form, FormGroup, FormSection, FormChitchat deprecated

The `Form` component has been deprecated. Its primary functionality was to manage vertical spacing between `FormGroup` elements using margin-bottom, which led to limitations and layout inconsistencies in more complex form structures.

To ensure greater flexibility and maintainability, we are phasing out this component and its related abstractions. Spacing should now be applied directly using Tailwind CSS utility classes.

#### Before

```jsx
() => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  return (
    <Form id="credit-card" spacing="large" className="p-0" onSubmit={event => void handleSubmit(onSubmit)(event)}>
      <FormGroup>
        <InputGroup size="large" label="Given name (Optional)" errorMessage={errors.givenName?.message}>
          <Input {...register('givenName')} />
        </InputGroup>
      </FormGroup>
      <FormGroup>
        <InputGroup size="large" label="Family name (Optional)" errorMessage={errors.familyName?.message}>
          <Input {...register('familyName')} />
        </InputGroup>
      </FormGroup>
      <FormGroup>
        <Field label="Your comments:" errorMessage={errors.comment?.message}>
          <Textarea size="large" {...register('comment', { required: 'This field is required' })} />
        </Field>
      </FormGroup>
      <div className="mt-5 flex flex-col gap-2 xsl:flex-row">
        <Button type="submit" size="large" look="primary">
          Send feedback
        </Button>
        <Button type="reset" size="large" look="link">
          Cancel
        </Button>
      </div>
    </Form>
  );
};
```

#### After

```jsx
() => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  return (
    <form id="credit-card" className="flex flex-col gap-4" onSubmit={event => void handleSubmit(onSubmit)(event)}>
      <Field label="Given name (Optional)" errorMessage={errors.givenName?.message}>
        <InputGroup size="large">
          <Input {...register('givenName')} />
        </InputGroup>
      </Field>
      <Field label="Family name (Optional)" errorMessage={errors.familyName?.message}>
        <InputGroup size="large">
          <Input {...register('familyName')} />
        </InputGroup>
      </Field>
      <Field label="Your comments:" errorMessage={errors.comment?.message}>
        <Textarea size="large" {...register('comment', { required: 'This field is required' })} />
      </Field>
      <div className="mt-5 flex flex-col gap-2 xsl:flex-row">
        <Button type="submit" size="large" look="primary">
          Send feedback
        </Button>
        <Button type="reset" size="large" look="link">
          Cancel
        </Button>
      </div>
    </form>
  );
};
```

### Bottom Sheet isDismissable default to false

When creating the `BottomSheet`, being able to hide the dismiss button (like the `Modal`) was missed and always showed the dismiss button.
When this was fixed in a previous version however isDismissable had to default to true to avoid breaking changes. This is now fixed to align with the `Modal` component in this version.

#### Before

Below would display the dismiss 'x' button:

```jsx
<BottomSheet title="Title">Content</BottomSheet>
```

#### After

Now you need to add a prop to display the dismiss 'x' button (matching `Modal` implementation):

```jsx
<BottomSheet title="Title" isDismissable>
  Content
</BottomSheet>
```

### Pictogram mode prop value change

To avoid confusion with dark mode and light mode we have changed the possible values for the pictogram mode prop.

#### Before

```tsx
export type PictogramMode = 'dark' | 'light' | 'duo';

<Pictogram mode="dark" />;
```

#### After

```tsx
export type PictogramMode = 'base' | 'mono' | 'duo';

<Pictogram mode="base" />;
```

### Removed/Updated Logos and Symbols

#### NOTE: Dark Mode has been disabled for this release and switching to dark mode will not do anything.

We have taken the opportunity to remove and update all the symbols and logos exported from the library. For updates most symbols/logos will have a dark mode variant that turns on when switching to dark mode.
If there is a circumstance where you want the dark mode variant in light mode look for the 'Inverse' symbols/logos. If your believe there is a symbol/logo that needs an inverse or was removed and you believe it shouldn't be please contact the GEL design team.

The list of removed symbols and logos is as follows
Logos:

- BTPanormaMultibrandLargeLogo
- BTPanormaMultibrandSmallLogo
- RedAvatarCircleLogo
- RedAvatarCircleReverseLogo
- RedAvatarLogo

Symbols:

- GooglePlusSymbol
- MastercardAcceptedSymbol
- MastercardHorizontalSymbol
- MicrosoftStoreSymbol
- PayToBlackSymbol
- PayToDarkGreySymbol
- PayToLightGreySymbol
- PayToWhiteSymbol
- PayToWordmarkBlackSymbol
- PayToWordmarkDarkGreySymbol
- PayToWordmarkLightGreySymbol
- PayToWordmarkWhiteSymbol
- SlackSymbol
- TwitterSymbol
- VisaSymbol
- XMarkInverseSymbol
- XMarkSymbol
- YammerSymbol

### 🗑️ Deprecated Components & APIs

| Deprecated                                         | Replacement / Notes                                                  |
| -------------------------------------------------- | -------------------------------------------------------------------- |
| `ButtonDropdown`                                   | Replaced by `Dropdown`                                               |
| `Form`, `FormGroup`, `FormChitChat`, `FormSection` | Removed                                                              |
| `Pagination pages={[]}`                            | Removed due to performance concerns, now we used totalPages={number} |

## 0.59.4

### Patch Changes

- 58817fd: - removed 12px font from input group hint
  - set fixed width on DatePickerBeta

## 0.59.3

### Patch Changes

- b47606f: - Made changes to popover to have better accessibility
  - Fixed issue with radio and checkbox selector that caused hint to be read multiple times
  - added min width and min height to icons so they don't shrink in certain cases
  - fixed issue with Link component not wrapping correctly when content was too long
  - made adjustments to Link to work better inline along with above changes
  - added 4 new icons

## 0.59.2

### Patch Changes

- d2e9dbb: updates to horizontal positioning for popover on smaller screens

## 0.59.1

### Patch Changes

- efa6a23: Added callbacks to compacta and return index for compacta children
- f36b6d5: Made Button component default to type="button" to avoid issue with components using button in forms
- e93a3d4: Fixed issue where popover wasn't automatically flipping vertically, also set the default position back to top

## 0.59.0

### Minor Changes

- 8f9cbc5: added new initialCompactas prop to Compacta to enable prefilling

## 0.58.0

### Minor Changes

- fd7e3d7: Added MultiSelect component

## 0.57.4

### Patch Changes

- 4afcd14: updated ButtonGroup to correctly handle an empty string being passed as a value or defaultValue

## 0.57.3

### Patch Changes

- 925e9f0: package updates
- 9a1ae57: fixes to focus state/default value for ButtonGroup

## 0.57.2

### Patch Changes

- f6f9536: added import of react to SelectorButtonGroup and SelectorLinkGroup

## 0.57.1

### Patch Changes

- dce0d2d: fix issue where bottom sheet close button couldn't be hidden

## 0.57.0

### Minor Changes

- 7b8eae1: - updated styles for DatePickerBeta
  - added custom onBlur to provide date for DatePickerBeta

### Patch Changes

- abda05b: updating hover styling on various links across the site and components/examples
- 59f6662: updated calculation for popover so it correctly stays on screen in some circumstances

## 0.56.1

### Patch Changes

- 727582a: updated some styles for DatePickerBeta (input font weight, removal of placeholder text colour, dd/mm/yyyy capitalised)

## 0.56.0

### Minor Changes

- 6950378: added new props to DatePickerBeta to control popover location and make input full width

## 0.55.3

### Patch Changes

- 5dc069e: fix issue with header logo rerendering

## 0.55.2

### Patch Changes

- 4162b09: package update

## 0.55.1

### Patch Changes

- 7754db9: updated dependencies for security fixes

## 0.55.0

### Minor Changes

- a0b45cf: - added a prop to handle the panel placement on button dropdown

### Patch Changes

- 2e750ae: add import react to modal dialog body

## 0.54.0

### Minor Changes

- 97e3ad7: - updated react-aria to fix issue with modal scrolling on iOS
  - fixed modal not being able to scroll (would just go off screen)
  - added new 'compact' modal that allows the body to scroll on the 'md' and 'lg' sizes
  - updated modal styles based on new designs/need to scroll
  - reverted button 'link' padding removal and added a prop to do the same thing
  - updated default voice over for header left button

### Patch Changes

- 703d802: fix popover width and autocomplete footer
- 784c2c0: updated dropshadows on compact modal

## 0.53.2

### Patch Changes

- 5ca405f: fix: input group children rendering the classNames as expected

## 0.53.1

### Patch Changes

- d7523fa: Removing the horizontal padding from Button look="link"

## 0.53.0

### Minor Changes

- a28c062: Button Dropdown: adding the option to use only icon or changing the caret icon

### Patch Changes

- bd8c375: focus state for pagination item
- d601d5d: fixes to focus outlines

## 0.52.1

### Patch Changes

- 35af96a: filter buttons focus styling fix

## 0.52.0

### Minor Changes

- 7fe448f: added truncation/new prop to show truncated value as title for Select

### Patch Changes

- 5386bd6: exporting ModalDialogFooterProps
- 6a12908: screen reader accessibility for popover fixes

## 0.51.1

### Patch Changes

- 54d3693: fixed issue where close button on bottom sheet wasn't positioned correctly

## 0.51.0

### Minor Changes

- 2dad153: added functionality to disable logo link on Header component

## 0.50.5

### Patch Changes

- 7c08b53: added min width to pill badge

## 0.50.4

### Patch Changes

- 442d84c: fix issues with overflow and focus for accordion content

## 0.50.3

### Patch Changes

- cb3e3ab: add open option for autocomplete component

## 0.50.2

### Patch Changes

- cfcd3f4: refactored accordion animations so content in accordion no longer gets unmounted

## 0.50.1

### Patch Changes

- b8c8876: Footer component: removing unused nodes inside

## 0.50.0

### Minor Changes

- 380b5cd: introducing DatePickerBeta, datepicker using react-aria hooks

### Patch Changes

- 604f080: fixed issue where accordion content was unmounting on close

## 0.49.0

### Minor Changes

- 53a19b8: Allow button-dropdown to show at the top of the btn when not enough space below

### Patch Changes

- b2214b2: InputGroup with Field passing the props properly
- 8c21c8d: removing the margin-bottom on input-group

## 0.48.0

### Minor Changes

- 0b4cb90: added props to header to control fixed header max width and anchor target for logo link
- 5fe55df: updated alert styling, updated according styling (focus ring, lego), added backdropStyle prop to modal

### Patch Changes

- 33391a7: fix spacing on top when the label is not passed
- b9ffa7c: fixed issue with accordion children and bubbling events

## 0.47.1

### Patch Changes

- 7920a49: colorjs dependency fix

## 0.47.0

### Minor Changes

- 238c381: New isScrolled prop for Header component to be used when fixed for drop shadow control. Minor style update on fixed header to have bottom border transparent when fixed + scrolled to stop header from shifting slightly
- efca078: minor style changes to autocomplete popover
- cbeffcb: removed onClose prop from base modal that wasn't doing anything
- 7904d15: Update dependencies to support React 19

### Patch Changes

- 117af7d: fixed issue where adding custom scroll trigger to fixed header would only trigger the drop shadow style when the custom trigger was scrolled when it should be used as an additional trigger, not a replacement
- b06122c: Update dependencies to fix security alert issues
- 026dde9: refactor depenencies of ui package

## 0.46.0

### Minor Changes

- 96c11c4: removed decorative pictogram, updated folder structure of pictogram component

## 0.45.0

### Minor Changes

- f45b1c3: ESLint configuration upgraded to use ESLint v9 with stricter rules and Bottom sheet now supports an optional zIndex prop for customizable stacking in different scenarios.
- 5cbea89: updated borderDark value for WBG theme
- 605e1c7: storybook and vitest/vite upgrade
- 685cbe8: You can now pass a `brands: BrandKey[]` parameter to generate CSS variables only for the specified brands. This helps reduce output size and improves performance by excluding unused brand tokens.

### Patch Changes

- 39562c4: Fixes the responsive approach on pagination size
- 5bbd25c: Tabpanel body should support to keep the it mounted in dom to keep state preerved. Default is false. If consumer wants to keep it mounted on DOM, can apply keepMounted true at panel level
- c0ba4a9: Updated the ButtonGroup to conditionally omit the label element when not provided, preventing unnecessary spacing and content shifting

## 0.44.0

### Minor Changes

- 2e9f7bd: Update pagination functionality to support larger number of pages and various pagination bug fixes

### Patch Changes

- a27d5ab: centralise the progress indicator inside of a button
- 3f756a8: Click on default pagination(button) click triggers form submission when pagination component used under form tab
- b5f54d8: adjusting the title size in order to place icon on the edges

## 0.43.0

### Minor Changes

- daec52a: addec icons: arrow-thread-reply, fullscreen-exit, replay, volume-off, volume-on, closed-caption; updated icons pause and play
- dd677c0: added: PayTo symbols
- 93a3070: added icons: format color, button shape, color filters, tex increase, text bold, text large, and voiceover on
- d43ef3c: add: panel header now takes react node as children

### Patch Changes

- 9a0e1a0: style updates for autocomplete

## 0.42.3

### Patch Changes

- 7d91d01: focus outlined bug fix
- 6da1e45: Autocomplete accepts ref
- 6872395: fixes icon shrink bug on an error message
- 7e81d8e: most browser has got default button type as submit. if we put popover inside form and click on it, triggers form submit handler
- 5feefff: Alert with same focus outline style
- 8024bc6: Selector radio group isDisabled bugfix
- a9aac5e: updated focus behaviour of radio, checkbox and switch components

## 0.42.2

### Patch Changes

- 0f41959: accordina default open items not working because items keys are being transformed with .$ by React map method. Thus, keys does not match with defaultExpandedKeys

## 0.42.1

### Patch Changes

- 1020b3a: When Alert are put in Form and click on close button, It triggers onsubmit action due default type of button is submit for most of the browsers

## 0.42.0

### Minor Changes

- 12478b5: added pin and unpin icons
- 20c9f07: updated copyright year of all icons and logos to latest

## 0.41.1

### Patch Changes

- 11cd67f: unstyled button must not have padding and text should be left aligned

## 0.41.0

### Minor Changes

- 555b720: updated switch to include isSelected prop

## 0.40.3

### Patch Changes

- b31459e: Update button.styles.ts to implement #1014

## 0.40.2

### Patch Changes

- 18c66ea: Fix popover focus issue

## 0.40.1

### Patch Changes

- 6b3ed1b: popover styling changes for rounded corner, thick arrow, arrow possitioning, and header's font medium

## 0.40.0

### Minor Changes

- 04d5a45: fixes #1006

## 0.39.0

### Minor Changes

- faea8ea: fixes #1003

## 0.38.0

### Minor Changes

- 779e98f: fixes #996

## 0.37.0

### Minor Changes

- 66b74a9: fixes #992

## 0.36.1

### Patch Changes

- 3f410a7: type check fix for onClick prop of popover

## 0.36.0

### Minor Changes

- 40d387d: support #976 date format request

## 0.35.0

### Minor Changes

- 2ed1fd5: fixes #983 and invalid state in #976

## 0.34.1

### Patch Changes

- 4179a06: Fix button group keyboard accessibility bug

## 0.34.0

### Minor Changes

- 62dd521: minior date picker fix #977

## 0.33.0

### Minor Changes

- ca6ed6e: fixes date picker space issue

## 0.32.1

### Patch Changes

- 1687a67: Fix for popover component, injecting React inside of Popover.Panel

## 0.32.0

### Minor Changes

- 0a8cb58: Miscellaneous Bugs and Fixes

## 0.31.0

### Minor Changes

- b4b88a1: consumer component's onclick callback prop should be called with native even object to handle scenarios specific to parent comp
- 08512ae: added: x-symbol and logo
- b018d3c: reverted deletion of twitter icon
- 00d0c35: added: child and child-care icons
- 08512ae: remove: twitter symbol and icon

## 0.30.0

### Minor Changes

- Update passcodeview to allow for controlled input

## 0.29.0

### Minor Changes

- 62db13b: Export brand tokens

## 0.28.0

### Minor Changes

- 6f96072: fixed button groups hover glitch; updated footer story shield margin; updated space below alert title; updated search icon size in automcomplete
- 23dad1b: Updated the appearance and svg of progress indicator component; updated visual bugs in header and badge;
- 94d6345: added icons - arrow circle icons

## 0.27.0

### Minor Changes

- 0ee48a0: updated button styling; fix filter scroll button visual bug
- e158bc8: updated progress-indicators to use IconProps

## 0.26.0

### Minor Changes

- 48a09cb: added iconSize prop option for alert component

## 0.25.0

### Minor Changes

- 82c454db: adding back the body parameter to flexi cell
- cc069a42: - Update filter buttons
  - Update typescript and tailwind variants version
- f82970a2: Added target, cancel-card, and circle icons; Added target pictogram; Updated quick balance icon

## 0.24.1

### Patch Changes

- b4d8f21e: Snyk fixes

## 0.24.0

### Minor Changes

- 4522a5c8: Added left and right directions for the drop arrow icon in ui.

## 0.23.0

### Minor Changes

- af5972c: update the grid container component

### Patch Changes

- 2097183: color change on footer component and example
- aeceb95: updated styling on badge so it looks correct

## 0.22.0

### Minor Changes

- e6df0c3: Add Twitter,stars icons and sparkle pictogram

## 0.21.0

### Minor Changes

- b62d5f9: added new prop to popover components that makes trigger button look like inline link

## 0.20.1

### Patch Changes

- 0a7cf7c: fixed a bug with input group not passing responsive input widths to child inputs correctly

## 0.20.0

### Minor Changes

- b8240a3: Updated types on some components to resolve eslint errors/warnings

## 0.19.0

### Minor Changes

- b9ec8e3: bottom sheet fix

## 0.18.0

### Minor Changes

- 243b111: updated components that use Overlay from react-aria to have a default portal that selects where the data-theme attribute is

## 0.17.0

### Minor Changes

- 29c07cc: update look/feel of modal and bottom sheet

## 0.16.0

### Minor Changes

- 31167d7: added data visualisation colours

## 0.15.0

### Minor Changes

- e3e94d1: Added soft style to badges

## 0.14.1

### Patch Changes

- a43ceef: Fix fixed with input groups not rendering correctly

## 0.14.0

### Minor Changes

- ee3543f: Removed JSX dot notation components due to server component compatibility issues. E.g. Accordion.Item exported as AccordionItem

## 0.13.0

### Minor Changes

- 7a54cf7: Add brand font options to withGEL tailwind plugin

## 0.12.0

### Minor Changes

- 3b27f18: fixed date-picker import issue in CRA based apps

## 0.11.0

### Minor Changes

- d9eb910: Add individual component exports

## 0.10.0

### Minor Changes

- 626c503: misc. styling fixes and optimised the build package

## 0.9.0

### Minor Changes

- 61e6f8b: Removed .storybook and scaffold folders from node module
- fe42599: styling fixes based on UX feedback

## 0.8.0

### Minor Changes

- 842f28d: misc style fixes and removed stories from node package

## 0.7.1

### Patch Changes

- d159d41: miscellaneous visual fixes based on ux feedback

## 0.7.0

### Minor Changes

- 6e580a5: miscellaneous styling updates to bring new components to align with current design system

## 0.6.0

### Minor Changes

- 240f606: fixes keyboard focus style in several components

## 0.5.0

### Minor Changes

- 473c0d6: added selector and repeater components

## 0.4.0

### Minor Changes

- 3182ae2: added auto complete, date picker, progress rope, panel, list, mega input, pagination and compacta

## 0.3.0

### Minor Changes

- add more components

## 0.2.1

### Patch Changes

- Update tailwind plugin dependencies

## 0.2.0

### Minor Changes

- c20c3f7: More component migration work

### Patch Changes

- Updated dependencies [c20c3f7]
  - @westpac/eslint-config@0.1.0
