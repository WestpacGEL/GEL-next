## GEL Style Config

### Introduction

The GEL Style Config package is the central design system foundation for Westpac Group brands, providing a comprehensive collection of design tokens, themes, and styling utilities.

**Key Features:**

- **Design Tokens**: Complete set of W3C-compliant design tokens for colors, typography, spacing, and borders
- **Multi-Brand Support**: Pre-configured themes for all Westpac Group brands
- **Light/Dark Mode**: Light by default, with explicitly selected dark tokens for Westpac, Westpac Legacy, STG, BSA and BOM
- **Tailwind CSS v4 Integration**: Optimized for the latest Tailwind CSS with native CSS variable support

This package serves as the single source of truth for design consistency across the Westpac Group ecosystem, ensuring brand compliance and accelerating development workflows.

### Installation

Install the GEL style config using your preferred package manager i.e. `npm`, `yarn` or `pnpm`.

```sh
npm i @westpac/style-config
```

If using tailwind also install the following:

```sh
npm i tailwindcss @tailwindcss/postcss postcss`
```

Create a `postcss.config.mjs` on the root of your application as follows.

```js
import { postcssConfig } from '@westpac/style-config/postcss';

export default postcssConfig;
```

## Usage

### Tailwind

In your main css file import the default GEL styles

```css
@import 'tailwindcss';
@import '@westpac/style-config/tailwind';
```

#### Theming

For brand theming, import the required brand stylesheets:

```css
@import '@westpac/style-config/themes/wbc';
@import '@westpac/style-config/themes/wbcLegacy';
@import '@westpac/style-config/themes/stg';
@import '@westpac/style-config/themes/bom';
@import '@westpac/style-config/themes/bsa';
```

#### Using brands

Add a custom attribute tag `data-brand="brand_name"` to `html` tag. Note that instead of adding the custom attribute to html tag, you can add it to the parent tag of your application as well.

The following example selects `wbc`, the refreshed Westpac appearance previously named WBC26. Use `wbcLegacy` (capital L) to retain the previous Westpac appearance, or `stg`, `bom` and `bsa` for the other token themes. The public `wbc26` identifier has been removed without a compatibility alias. Existing WBC26 consumers must migrate to `wbc`; existing WBC consumers retaining their appearance must change their theme import, `data-brand` and explicit component brand props to `wbcLegacy`.

```html
<!doctype html>
<html lang="en" data-brand="wbc">
  ...
</html>
```

#### Light and dark mode

Web dark mode is opt-in. Set `data-theme="dark"` on the **same element** as `data-brand` to select dark tokens. Omitting `data-theme`, or setting it to `light`, uses light tokens even when the browser or operating system prefers dark mode. The styles do not automatically follow `prefers-color-scheme`.

```html
<!doctype html>
<html lang="en" data-brand="wbc" data-theme="dark">
  ...
</html>
```

Keep using semantic utilities such as `bg-background-white` and `text-text-body`; their values change with the selected mode. Applications own the user's selection and any persistence of it.

In Storybook, Westpac is the default brand; select Westpac Legacy to preview the previous appearance, then use the dark-mode toggle. The preview sets `data-theme` on the same `<html>` element as `data-brand`; no DevTools edit is needed. A fresh Storybook session starts in light mode; the addon can remember a previous selection.

### Tokens

All brand tokens are also exported in the [W3C design tokens format](https://www.designtokens.org/tr/drafts/format/)

```js
import { ALL_BRANDS } from '@westpac/style-config/tokens';
```

Aggregate token keys retain their Figma source identities: `ALL_BRANDS.Tokens['Westpac 2026']` supplies `wbc`, and `ALL_BRANDS.Tokens.Westpac` supplies `wbcLegacy`. Primitive palette names and references are unchanged. These source names are not additional selectable brands.

The colour tokens include 14 `icon-*` tokens for each brand in both modes. Use utilities such as `text-icon-body`, `text-icon-primary` and `text-icon-hero` for icons that inherit `currentColor`. Icon tokens can use different dark-mode ramp values from surface tokens; do not substitute `surface-*` values. Preview them under **Foundation / Colours / Icon** in Storybook.

In `@westpac/ui`, matching icon colour props select these tokens directly: `color="hero"` uses `icon-hero`, and `body`, `heading` and `link` are available too. Omitting `color` preserves parent-colour inheritance. Existing props without an icon-token counterpart, such as `pop` and `hero-faint`, retain their surface/background mappings for compatibility. Preview actual SVGs under **Foundation / Icons / Semantic Colors**.

#### Generating web and native tokens

Generation runs offline from the saved snapshots in `packages/style-config/src/tokens/`: `GEL-tokens-figma.json` for colours and borders, and `GEL-typography-figma.json` for typography. From the repository root, run:

```sh
pnpm --filter @westpac/style-config build:style-dictionary
pnpm --filter @westpac/style-config build:css
pnpm --filter @westpac/style-config test
```

Style Dictionary writes both colour modes to `src/tokens/w3c`, standalone CSS to `src/tokens/css`, Swift to `src/tokens/ios`, and XML to `src/tokens/android`. The CSS transformer writes the Tailwind-facing brand themes and shared styles, including `src/css/shared/typography.css` from `utils/templates/typography.handlebars`. The named typography utilities are CSS output; this change does not add native typography exports. Edit the transformers/templates, not generated output files.

To regenerate the source CSS only, run `pnpm --filter @westpac/style-config build:css`. To rebuild the package consumed by applications, including copying CSS into `dist`, run `pnpm --filter @westpac/style-config build`. Neither command contacts Figma or needs a PAT.

Per-brand Swift output includes `LightColors`/`DarkColors` and `LightDimensions`/`DarkDimensions` enums, plus adaptive properties. Android uses matching resource names in `values` and `values-night`. Native theme adaptation follows platform conventions; the explicit opt-in requirement applies to the web. Validate native integration with the consuming application's toolchain.

Android colours with transparency use `#AARRGGBB` (alpha first), not CSS `#RRGGBBAA`. Fully opaque colours remain six-digit `#RRGGBB`; the redundant `ff` alpha byte is omitted.

#### Tokens usage with Tailwind

All brand tokens have been mapped to a color theme variable in the tailwind config and can be used in the relevant tailwind classname e.g. `bg-surface-mono text-text-body`

All available color tokens can be viewed in the [GEL storybook](https://gel-next-storybook-westpacgel.vercel.app/?path=/docs/foundation-colours--docs).

#### Named typography utilities

Use `typography-display-*` for the active brand's display font. Use `typography-heading-*` and `typography-body-*` for the system font stack. Although Figma names SF Pro for Heading and Body, the CSS keeps the existing cross-platform stack rather than forcing SF Pro on every device. Brand font files must still be supplied as described below.

Display and Heading each have seven sizes:

| Size  | Font size       | Display utility          | Heading utility          |
| ----- | --------------- | ------------------------ | ------------------------ |
| `2xl` | 3.75rem (60px)  | `typography-display-2xl` | `typography-heading-2xl` |
| `xl`  | 3.375rem (54px) | `typography-display-xl`  | `typography-heading-xl`  |
| `lg`  | 3rem (48px)     | `typography-display-lg`  | `typography-heading-lg`  |
| `md`  | 2.625rem (42px) | `typography-display-md`  | `typography-heading-md`  |
| `sm`  | 2.25rem (36px)  | `typography-display-sm`  | `typography-heading-sm`  |
| `xs`  | 1.875rem (30px) | `typography-display-xs`  | `typography-heading-xs`  |
| `2xs` | 1.5rem (24px)   | `typography-display-2xs` | `typography-heading-2xs` |

Body has three sizes. Pixel equivalents assume a 16px root font size.

| Size | Font size       | Body utility         |
| ---- | --------------- | -------------------- |
| `lg` | 1.125rem (18px) | `typography-body-lg` |
| `md` | 1rem (16px)     | `typography-body-md` |
| `sm` | 0.875rem (14px) | `typography-body-sm` |

The generated CSS tokens use `--typography-{role}-size-{size}`, `--typography-{role}-line-height-{size}` and `--typography-{role}-letter-spacing-{size}`, for example `--typography-heading-size-xl` and `--typography-body-letter-spacing-md`. Tailwind v4 exposes these through the existing `@theme` and `@utility` approach.

All named utilities set `line-height: normal` and `letter-spacing: normal`, leaving the browser to use the selected font's normal metrics. CSS `normal` is different from GEL's `leading-normal` utility, which sets line height to 1.4.

Typography utilities do not set font weight. Compose a Tailwind weight utility matching the value agreed with Design:

| Figma weight      | Numeric weight | Tailwind utility |
| ----------------- | -------------- | ---------------- |
| Default / Regular | 400            | `font-normal`    |
| Strong / Semibold | 600            | `font-semibold`  |
| Stronger / Bold   | 700            | `font-bold`      |

There are no separate `-strong` or `-stronger` typography utilities. The selected font file determines which weights can actually be displayed.

```html
<h1 class="typography-display-lg">Brand headline</h1>
<h2 class="typography-heading-xl font-semibold">Section heading</h2>
<p class="typography-body-md font-normal">Body copy</p>
<p class="typography-body-sm font-bold">Small bold copy</p>
<h2 class="typography-heading-xs md:typography-heading-xl font-semibold">Responsive heading</h2>
```

##### Migrating numbered utilities

The following mappings preserve font sizes. **Review layout when switching to named utilities:** their normal line height and letter spacing can differ from the numbered utilities' spacing.

| Existing utility                                  | Named utility                                                                     |
| ------------------------------------------------- | --------------------------------------------------------------------------------- |
| `typography-brand-1` through `typography-brand-7` | `typography-display-2xl`, `-xl`, `-lg`, `-md`, `-sm`, `-xs`, `-2xs`, respectively |
| `typography-body-1` through `typography-body-7`   | `typography-heading-2xl`, `-xl`, `-lg`, `-md`, `-sm`, `-xs`, `-2xs`, respectively |
| `typography-body-8`                               | `typography-body-lg`                                                              |
| `typography-body-9`                               | `typography-body-md`                                                              |
| `typography-body-10`                              | `typography-body-sm`                                                              |

All numbered utilities remain available with their existing behavior. `typography-body-11` and `typography-brand-8` through `typography-brand-11` have no distinct named counterparts and remain legacy-only. No bulk rename is required for existing applications.

Preview all named utilities, CSS size tokens and legacy mappings under **Foundation / Typography / Named Typography** in Storybook. The existing Brand Font and Body Font stories remain numbered references.

#### Brand fonts

In order to use brand-fonts add the relevant font face declarations from the below example and update the src to the font file locations in your application.

```css
/* BOM fonts */
@font-face {
  src:
    url('/fonts/lineto-brown-pro-light.woff2') format('woff2'),
    url('/fonts/lineto-brown-pro-light.woff') format('woff');
  font-family: 'Brown Pro';
  font-weight: 100 300;
  font-style: normal;
}
@font-face {
  src:
    url('/fonts/lineto-brown-pro-regular.woff2') format('woff2'),
    url('/fonts/lineto-brown-pro-regular.woff') format('woff');
  font-family: 'Brown Pro';
  font-weight: 400 600;
  font-style: normal;
}
@font-face {
  src:
    url('/fonts/lineto-brown-pro-bold.woff2') format('woff2'),
    url('/fonts/lineto-brown-pro-bold.woff') format('woff');
  font-family: 'Brown Pro';
  font-weight: 700 900;
  font-style: normal;
}

/* BSA fonts */
@font-face {
  src:
    url('/fonts/Aller_Lt.woff2') format('woff2'),
    url('/fonts/Aller_Lt.woff') format('woff');
  font-family: 'Aller';
  font-weight: 100 600;
  font-style: normal;
}
@font-face {
  src:
    url('/fonts/Aller_Bd.woff2') format('woff2'),
    url('/fonts/Aller_Bd.woff') format('woff');
  font-family: 'Aller';
  font-weight: 700 900;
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

/* WBC fonts */
@font-face {
  src:
    url('/fonts/Westpac-Bold-v2.007.woff2') format('woff2'),
    url('/fonts/Westpac-Bold-v2.007.woff') format('woff');
  font-family: 'Westpac';
  font-weight: 100 900;
  font-style: normal;
}
```

## Developing

### Updating Tokens

#### CAUTION: Only generate new tokens at the request of someone from the GEL team as there is no versioning and you may end up with unwanted changes.

1. Request access to the relevant Figma files by contacting someone in the GEL team. Colours and typography use separate files. Step 2 + 3 can be done before access is approved.

2. Generate a [Figma personal access token](https://help.figma.com/hc/en-us/articles/8085703771159-Manage-personal-access-tokens). Ensure the `file_variables:read` scope is selected as it is required by the [API](https://developers.figma.com/docs/rest-api/variables-endpoints/#get-local-variables-endpoint).

3. Create a `.env.local` file in the root of the `style-config` package containing the file IDs (found in the url `figma.com/design/PROJECT_ID/`) and your PAT. Keep this file local and do not commit credentials. The contents should look like:

   ```dotenv
   FIGMA_PROJECT_ID=ID
   FIGMA_TYPOGRAPHY_PROJECT_ID=TYPOGRAPHY_FILE_ID
   FIGMA_TOKEN=PAT
   ```

4. Once access is approved, run the relevant import from the repository root:

   ```sh
   # Refresh colours and borders only (existing default behavior).
   pnpm --filter @westpac/style-config build:tokens-file

   # Refresh typography only.
   pnpm --filter @westpac/style-config build:tokens-file --typography
   ```

   The default command writes `GEL-tokens-figma.json` using `FIGMA_PROJECT_ID`. The `--typography` flag writes `GEL-typography-figma.json` using `FIGMA_TYPOGRAPHY_PROJECT_ID`. Both write JSON with two-space indentation, and both generated snapshots are excluded from Prettier checks. Both use `FIGMA_TOKEN`; neither command refreshes the other file. There is no `--colours` flag or combined refresh mode.

   The typography import reads the `Typography` and `Primatives` collections, preserving Figma's spelling and including hidden variables. Sizes and font family/weight metadata come from local variables. Line height and letter spacing use the agreed CSS `normal` values, so this workflow does not fetch text styles.

5. Run `pnpm --filter @westpac/style-config build` and `pnpm --filter @westpac/style-config test` to generate and verify outputs from the saved snapshots. Review both the saved-token and generated-output diffs before raising a PR. Subsequent builds do not require Figma access.

The import preserves Figma collection names. `src/constants/brands.json` allocates those collections to public brands during generation: `Westpac 2026` becomes `wbc`, and `Westpac` becomes `wbcLegacy`. Do not rename collections in the Figma export or edit generated CSS/native files to perform this allocation.

The 23 November 2026 refresh adds the icon colour group for all five brands and updates the Westpac 2026 pictogram palette (four light-mode and six dark-mode values). Other existing token values are unchanged. Run `pnpm test` after generation and review the source-token diff alongside the generated outputs.
