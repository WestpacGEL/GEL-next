const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const postcss = require('postcss');
const { compile } = require('tailwindcss');

const packageRoot = path.resolve(__dirname, '..');
const brands = require('../src/constants/brands.json');

function declarations(css, selector) {
  const values = {};
  postcss.parse(css).walkRules(rule => {
    if (rule.selector === selector) {
      rule.walkDecls(declaration => {
        values[declaration.prop] = declaration.value;
      });
    }
  });
  return values;
}

function resources(xml, tag) {
  const entries = [...xml.matchAll(new RegExp(`<${tag} name="([^"]+)">([^<]+)</${tag}>`, 'g'))];
  const values = Object.fromEntries(entries.map(([, name, value]) => [name, value]));
  assert.equal(Object.keys(values).length, entries.length, 'resource names must be unique');
  return values;
}

function swiftMembers(swift, enumName) {
  const body = swift.match(new RegExp(`public enum ${enumName} \\{([^}]+)\\}`))?.[1];
  assert.ok(body, `missing populated enum ${enumName}`);
  const entries = [...body.matchAll(/public static let (\w+) = ([^\n]+)/g)];
  const values = Object.fromEntries(entries.map(([, name, value]) => [name, value.trim()]));
  assert.equal(Object.keys(values).length, entries.length, 'Swift members must be unique');
  return values;
}

test('generates brand-specific light and opt-in dark tokens for web and native consumers', async t => {
  // Generate from source in an empty output tree, so stale checked-in files cannot make this pass.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gel-tokens-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.cpSync(path.join(packageRoot, 'utils'), path.join(root, 'utils'), { recursive: true });
  fs.cpSync(path.join(packageRoot, 'src/constants'), path.join(root, 'src/constants'), { recursive: true });
  fs.symlinkSync(path.join(packageRoot, 'node_modules'), path.join(root, 'node_modules'), 'junction');
  for (const directory of ['src/tokens', 'src/css/themes', 'src/css/shared']) {
    fs.mkdirSync(path.join(root, directory), { recursive: true });
  }
  const input = JSON.parse(fs.readFileSync(path.join(packageRoot, 'src/tokens/GEL-tokens-figma.json'), 'utf8'));
  const sourceModes = input.find(section => section.Tokens).Tokens.modes;
  const primitives = input.find(section => section.Primitives).Primitives;
  // Real radii currently match across modes. Make the fixture asymmetric to catch light-only dimensions.
  sourceModes.Westpac['dark-mode'].border.radius['rounded-md'].$value = '{border.radius.8px}';
  fs.writeFileSync(path.join(root, 'src/tokens/GEL-tokens-figma.json'), JSON.stringify(input));
  const typographyInput = JSON.parse(
    fs.readFileSync(path.join(packageRoot, 'src/tokens/GEL-typography-figma.json'), 'utf8'),
  );
  const fontSizes = typographyInput.find(section => section.Typography).Typography['Font size'];
  // Distinct, non-scale values catch swapped roles, hard-coded sizes and aliases to numbered tokens.
  fontSizes.Display.xl.$value = 53;
  fontSizes.Heading.xl.$value = 45;
  fontSizes.Body.md.$value = 17;
  fs.writeFileSync(path.join(root, 'src/tokens/GEL-typography-figma.json'), JSON.stringify(typographyInput));
  for (const script of ['style-dictionary.cjs', 'css.cjs']) {
    execFileSync(process.execPath, [path.join(root, 'utils/transformers', script)], { cwd: root, stdio: 'pipe' });
  }
  const read = file => fs.readFileSync(path.join(root, 'src', file), 'utf8');
  assert.deepEqual(fs.readdirSync(path.join(root, 'src/css/themes')).sort(), [
    'theme-bom.css',
    'theme-bsa.css',
    'theme-stg.css',
    'theme-wbc.css',
    'theme-wbcLegacy.css',
  ]);
  for (const platform of ['w3c', 'css', 'ios', 'android']) {
    assert.equal(
      fs.existsSync(path.join(root, 'src/tokens', platform, platform === 'w3c' ? 'wbc26.json' : 'wbc26')),
      false,
    );
  }
  const resolve = token => {
    const reference = token.$value.replace(/^\{(?:Primitives\.)?|\}$/g, '');
    return reference.split('.').reduce((value, key) => value[key], primitives).$value;
  };
  const allBrands = JSON.parse(read('tokens/w3c/all-brands.json'));
  const combinedColors = resources(read('tokens/android/all-brands/all-colors.xml'), 'color');
  assert.equal(combinedColors.westpacLightModeBackgroundWhite, '#ffffff');
  assert.equal(combinedColors.westpacLightModeBorderHero, '#1f1c4f');
  assert.equal(combinedColors.westpacLightModeDataAOpacity, '#4dda1710');
  assert.equal(combinedColors.westpac2026LightModeBorderHero, '#990000');
  assert.equal(combinedColors.westpac2026DarkModeBorderHero, '#e76969');
  assert.equal(combinedColors.westpac2026LightModeDataAOpacity, '#4dff2529');

  for (const { themeName, brandCode: brand } of brands) {
    const enumName = brand.toUpperCase();
    const w3c = JSON.parse(read(`tokens/w3c/${brand}.json`));
    const theme = read(`css/themes/theme-${brand}.css`);
    const standalone = read(`tokens/css/${brand}/style.css`);
    const allCSS = read('tokens/css/all-brands/vars.css');
    const swift = read(`tokens/ios/${brand}/${brand}-colors.swift`);
    const dimensions = read(`tokens/ios/${brand}/${brand}-dimensions.swift`);
    const dayColors = resources(read(`tokens/android/${brand}/values/${brand}_colors.xml`), 'color');
    const nightColors = resources(read(`tokens/android/${brand}/values-night/${brand}_colors.xml`), 'color');
    const dayDimensions = resources(read(`tokens/android/${brand}/values/${brand}_dimens.xml`), 'dimen');
    const nightDimensions = resources(read(`tokens/android/${brand}/values-night/${brand}_dimens.xml`), 'dimen');
    const brandFonts = { wbc: 'Westpac', wbcLegacy: 'Westpac', stg: 'Dragon Bold', bsa: 'Aller', bom: 'Brown Pro' };
    assert.equal(declarations(theme, `[data-brand="${brand}"]`)['--font-brand'], brandFonts[brand]);
    assert.deepEqual(Object.keys(dayColors), Object.keys(nightColors));
    assert.deepEqual(Object.keys(dayDimensions), Object.keys(nightDimensions));
    assert.deepEqual(
      Object.keys(swiftMembers(swift, `${enumName}LightColors`)),
      Object.keys(swiftMembers(swift, `${enumName}DarkColors`)),
    );

    for (const mode of ['light', 'dark']) {
      const source = sourceModes[themeName][`${mode}-mode`];
      const nativeColors = mode === 'light' ? dayColors : nightColors;
      const nativeDimensions = mode === 'light' ? dayDimensions : nightDimensions;
      const swiftMode = mode === 'light' ? 'Light' : 'Dark';
      const members = swiftMembers(swift, `${enumName}${swiftMode}Colors`);
      const radii = swiftMembers(dimensions, `${enumName}${swiftMode}Dimensions`);
      const selector = `[data-brand="${brand}"]${mode === 'dark' ? '[data-theme="dark"]' : ''}`;
      // Independent values catch an incorrect public-to-source mapping even if the registry agrees with itself.
      const heroColors = {
        wbc: { light: '#990000', dark: '#e76969' },
        wbcLegacy: { light: '#1f1c4f', dark: '#6f69c9' },
      };
      const iconHeroColors = {
        wbc: { light: '#990000', dark: '#efa2a2' },
        wbcLegacy: { light: '#1f1c4f', dark: '#a9a5df' },
      };
      if (heroColors[brand]) {
        assert.equal(nativeColors[`${brand}BorderHero`], heroColors[brand][mode]);
        // Icon and surface colours deliberately use different dark-mode ramp steps in Figma.
        assert.equal(nativeColors[`${brand}IconHero`], iconHeroColors[brand][mode]);
      }
      assert.equal(declarations(theme, selector)['color-scheme'], mode);
      assert.deepEqual(w3c.Tokens[`${mode}-mode`], allBrands.Tokens[themeName][`${mode}-mode`]);
      assert.equal(
        Object.keys(nativeColors).length,
        Object.values(source.color).flatMap(group => Object.keys(group)).length,
      );
      assert.equal(Object.keys(nativeDimensions).length, Object.keys(source.border.radius).length);
      assert.equal(Object.keys(members).length, Object.keys(nativeColors).length);

      // Android's alpha byte precedes RGB, unlike CSS #RRGGBBAA.
      const opacity = resolve(source.color.data['data-a-opacity']).toLowerCase();
      assert.match(opacity, /^#[0-9a-f]{8}$/);
      assert.equal(nativeColors[`${brand}DataAOpacity`], `#${opacity.slice(7)}${opacity.slice(1, 7)}`);

      // Neutral, hero and focus tokens catch swapped brands or modes.
      for (const [group, name] of [
        ['background', 'background-white'],
        ['background', 'background-hero'],
        ['border', 'border-hero'],
        ['border', 'border-focus'],
        ['icon', 'icon-body'],
        ['icon', 'icon-hero'],
        ['pictogram', 'surface-pictogram-a'],
      ]) {
        const expected = resolve(source.color[group][name]).toLowerCase();
        const nativeName = name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
        assert.equal(nativeColors[brand + nativeName[0].toUpperCase() + nativeName.slice(1)], expected);
        const channels = expected
          .slice(1)
          .match(/../g)
          .map(hex => parseInt(hex, 16) / 255);
        const actualChannels = [...members[nativeName].matchAll(/(?:red|green|blue): ([\d.]+)/g)].map(match =>
          Number(match[1]),
        );
        assert.equal(actualChannels.length, 3);
        channels.forEach((channel, index) => assert.ok(Math.abs(channel - actualChannels[index]) < 0.00051));

        for (const css of [theme, standalone, allCSS]) {
          assert.doesNotMatch(css, /prefers-color-scheme/);
          assert.doesNotMatch(css, /data-brand="(?:wbc26|wbclegacy)"/);
          const scoped = declarations(css, selector);
          const globals = {
            ...declarations(css, ':root, :host'),
            ...declarations(css, `[data-brand="${brand}"]`),
            ...scoped,
          };
          const value = scoped[`--${css === theme ? '' : 'color-'}${name}`];
          assert.ok(value, `${brand} ${mode}: missing CSS ${name}`);
          const resolved = value.replace(/var\((--[^)]+)\)/g, (_, property) => globals[property]);
          assert.equal(resolved.toLowerCase(), expected);
        }
      }

      const expectedRadius = resolve(source.border.radius['rounded-md']);
      assert.equal(nativeDimensions[`${brand}BorderRoundedMd`], `${expectedRadius}dp`);
      assert.equal(Number(radii.BorderRoundedMd), expectedRadius);
    }
  }

  await t.test('compiles named and legacy typography with composable weights and responsive variants', async () => {
    const namedSizes = {
      display: {
        '2xl': '3.75rem',
        xl: '3.3125rem',
        lg: '3rem',
        md: '2.625rem',
        sm: '2.25rem',
        xs: '1.875rem',
        '2xs': '1.5rem',
      },
      heading: {
        '2xl': '3.75rem',
        xl: '2.8125rem',
        lg: '3rem',
        md: '2.625rem',
        sm: '2.25rem',
        xs: '1.875rem',
        '2xs': '1.5rem',
      },
      body: { lg: '1.125rem', md: '1.0625rem', sm: '0.875rem' },
    };
    const legacySizes = [
      '3.75rem',
      '3.375rem',
      '3rem',
      '2.625rem',
      '2.25rem',
      '1.875rem',
      '1.5rem',
      '1.125rem',
      '1rem',
      '0.875rem',
      '0.875rem',
    ];
    const namedClasses = Object.entries(namedSizes).flatMap(([role, sizes]) =>
      Object.keys(sizes).map(size => `typography-${role}-${size}`),
    );
    const legacyClasses = ['body', 'brand'].flatMap(role =>
      legacySizes.map((_, index) => `typography-${role}-${index + 1}`),
    );
    const strongClasses = namedClasses.flatMap(name => [`${name}-strong`, `${name}-stronger`]);
    const weights = { normal: '400', semibold: '600', bold: '700' };
    const tailwindTheme = fs.readFileSync(require.resolve('tailwindcss/theme.css'), 'utf8');
    const compiler = await compile(`${tailwindTheme}\n${read('css/shared/typography.css')}\n@tailwind utilities;`);
    const css = compiler.build([
      ...namedClasses,
      ...legacyClasses,
      ...strongClasses,
      ...Object.keys(weights).map(weight => `font-${weight}`),
      'md:typography-heading-xl',
    ]);
    const parsed = postcss.parse(css);
    const variables = {};
    parsed.walkDecls(/^--/, declaration => {
      variables[declaration.prop] = declaration.value;
    });

    assert.match(variables['--font-family-sans'], /-apple-system/);
    assert.match(variables['--font-family-sans'], /sans-serif/);
    assert.doesNotMatch(variables['--font-family-sans'], /SF Pro/);
    assert.equal(variables['--line-height-tight'], '1.2');
    assert.equal(variables['--line-height-normal'], '1.4');
    assert.equal(variables['--line-height-loose'], '1.428571429');

    for (const [role, sizes] of Object.entries(namedSizes)) {
      for (const [size, value] of Object.entries(sizes)) {
        const name = `typography-${role}-${size}`;
        assert.equal(variables[`--typography-${role}-size-${size}`], value, name);
        assert.equal(variables[`--typography-${role}-line-height-${size}`], 'normal', name);
        assert.equal(variables[`--typography-${role}-letter-spacing-${size}`], 'normal', name);
        // Exact declarations also ensure typography leaves font-weight composable.
        assert.deepEqual(
          declarations(css, `.${name}`),
          {
            'font-size': value,
            'line-height': 'normal',
            'letter-spacing': 'normal',
            'font-family':
              role === 'display' ? 'var(--font-brand), var(--font-family-sans)' : 'var(--font-family-sans)',
          },
          name,
        );
      }
    }

    for (const role of ['body', 'brand']) {
      legacySizes.forEach((value, index) => {
        const number = index + 1;
        const leading = number <= 7 ? 'tight' : number === 11 ? 'loose' : 'normal';
        const name = `typography-${role}-${number}`;
        // All numbered utilities retain their sizes, leading and inherited letter spacing.
        assert.deepEqual(
          declarations(css, `.${name}`),
          {
            'font-size': value,
            'line-height': `var(--line-height-${leading})`,
            'font-family': role === 'brand' ? 'var(--font-brand), var(--font-family-sans)' : 'var(--font-family-sans)',
          },
          name,
        );
      });
    }

    for (const [weight, expected] of Object.entries(weights)) {
      const value = declarations(css, `.font-${weight}`)['font-weight'];
      assert.ok(value, `missing font-${weight}`);
      assert.equal(
        value.replace(/var\((--[^)]+)\)/g, (_, property) => variables[property]),
        expected,
      );
    }
    for (const name of strongClasses) {
      assert.deepEqual(declarations(css, `.${name}`), {}, `${name} must not be generated`);
    }

    const responsiveSelector = '.md\\:typography-heading-xl';
    assert.deepEqual(declarations(css, responsiveSelector), {
      'font-size': '2.8125rem',
      'line-height': 'normal',
      'letter-spacing': 'normal',
      'font-family': 'var(--font-family-sans)',
    });
    let responsiveMedia;
    parsed.walkAtRules('media', media => {
      if (media.parent.selector === responsiveSelector) responsiveMedia = media;
      media.walkRules(responsiveSelector, () => {
        responsiveMedia = media;
      });
    });
    assert.ok(responsiveMedia, 'the responsive utility must be scoped to a media query');
    assert.match(responsiveMedia.params, /width/);
  });

  await t.test('rejects nonnumeric typography sizes in saved Figma data', () => {
    fontSizes.Display.xl.$value = 'not-a-size';
    fs.writeFileSync(path.join(root, 'src/tokens/GEL-typography-figma.json'), JSON.stringify(typographyInput));
    const failure = spawnSync(process.execPath, [path.join(root, 'utils/transformers/css.cjs')], {
      cwd: root,
      encoding: 'utf8',
    });
    assert.equal(failure.status, 1, failure.stderr);
    assert.match(failure.stderr, /Expected a numeric font size for display\/xl/);
  });
});

test('routes Figma token refreshes by flags and preserves saved tokens on rejected imports', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gel-typography-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const tokensDir = path.join(root, 'src/tokens');
  fs.mkdirSync(tokensDir, { recursive: true });
  const coloursFile = path.join(tokensDir, 'GEL-tokens-figma.json');
  const typographyFile = path.join(tokensDir, 'GEL-typography-figma.json');

  const response = {
    meta: {
      variableCollections: {
        sizes: { id: 'sizes', name: 'Typography', defaultModeId: '4:0', variableIds: ['xs'] },
        fonts: { id: 'fonts', name: 'Primatives', defaultModeId: '5:0', variableIds: ['body'] },
      },
      variables: {
        xs: {
          name: 'Font size/Display/xs',
          resolvedType: 'FLOAT',
          valuesByMode: { '4:0': 30 },
          scopes: ['FONT_SIZE'],
          hiddenFromPublishing: true,
        },
        body: { name: 'Font family/Body', resolvedType: 'STRING', valuesByMode: { '5:0': 'SF Pro' } },
      },
    },
  };
  const coloursResponse = {
    meta: {
      variableCollections: {
        primitives: { name: 'Primitives', modes: [{ modeId: 'colour-mode' }], variableIds: ['colour'] },
      },
      variables: {
        colour: {
          name: 'color/mono/fixture',
          resolvedType: 'COLOR',
          valuesByMode: { 'colour-mode': { r: 0.2, g: 0.4, b: 0.6, a: 1 } },
        },
      },
    },
  };
  const script = `
    const https = require('node:https');
    const { EventEmitter } = require('node:events');
    const { Readable } = require('node:stream');
    const responses = {
      'https://api.figma.com/v1/files/typography-file/variables/local': process.env.FIGMA_TEST_RESPONSE,
      'https://api.figma.com/v1/files/colours-file/variables/local': process.env.FIGMA_TEST_COLOURS_RESPONSE,
    };
    https.request = (url, options, callback) => {
      const request = new EventEmitter();
      request.end = () => {
        const response = Readable.from([responses[url] || '{}']);
        response.statusCode = responses[url] ? Number(process.env.FIGMA_TEST_STATUS) : 404;
        callback(response);
      };
      return request;
    };
  `;
  const preload = path.join(root, 'figma-api-fixture.cjs');
  fs.writeFileSync(preload, script);
  const importer = path.join(packageRoot, 'utils/transformers/figma-rest-to-tokens.cjs');
  const env = {
    ...process.env,
    FIGMA_PROJECT_ID: 'colours-file',
    FIGMA_TYPOGRAPHY_PROJECT_ID: 'typography-file',
    FIGMA_TOKEN: 'test-token',
    FIGMA_TEST_RESPONSE: JSON.stringify(response),
    FIGMA_TEST_COLOURS_RESPONSE: JSON.stringify(coloursResponse),
    FIGMA_TEST_STATUS: '200',
  };
  const expectedTypography = [
    {
      Typography: {
        'Font size': {
          Display: {
            xs: { $type: 'float', $value: 30, $scopes: ['FONT_SIZE'], $hiddenFromPublishing: true },
          },
        },
      },
    },
    { Primatives: { 'Font family': { Body: { $type: 'string', $value: 'SF Pro' } } } },
  ];
  const expectedColours = [
    { Primitives: { color: { mono: { fixture: { $type: 'color', $value: '#336699' } } } } },
    { Tokens: { modes: {} } },
  ];

  for (const [args, overrides, refreshColours, refreshTypography] of [
    [['--typography'], { FIGMA_PROJECT_ID: '' }, false, true],
    [[], { FIGMA_TYPOGRAPHY_PROJECT_ID: '' }, true, false],
    [[], {}, true, false],
  ]) {
    fs.writeFileSync(coloursFile, 'Existing colour tokens');
    fs.writeFileSync(typographyFile, 'Existing typography tokens');
    const success = spawnSync(process.execPath, ['--require', preload, importer, ...args], {
      cwd: root,
      env: { ...env, ...overrides },
      encoding: 'utf8',
    });
    assert.equal(success.status, 0, success.stderr);
    const colours = fs.readFileSync(coloursFile, 'utf8');
    const typography = fs.readFileSync(typographyFile, 'utf8');
    assert.deepEqual(
      refreshColours ? JSON.parse(colours) : colours,
      refreshColours ? expectedColours : 'Existing colour tokens',
    );
    assert.deepEqual(
      refreshTypography ? JSON.parse(typography) : typography,
      refreshTypography ? expectedTypography : 'Existing typography tokens',
    );
    if (refreshTypography) {
      assert.equal(
        typography,
        `${JSON.stringify(expectedTypography, null, 2)}\n`,
        'generated typography JSON must use two-space indentation and a trailing newline, like colour tokens',
      );
    }
  }

  for (const [args, overrides, expectedError] of [
    [['--unknown'], {}, /Unknown option/],
    [['--typography', '--unknown'], {}, /Unknown option/],
    [['--colours'], {}, /Unknown option/],
    [
      ['--typography'],
      { FIGMA_TYPOGRAPHY_PROJECT_ID: '' },
      /FIGMA_TYPOGRAPHY_PROJECT_ID environment variable is required/,
    ],
    [[], { FIGMA_PROJECT_ID: '' }, /Figma file key is required/],
    [['--typography'], { FIGMA_TOKEN: '' }, /FIGMA_TOKEN environment variable is required/],
    [['--typography'], { FIGMA_TEST_STATUS: '403' }, /Figma API request failed: 403/],
    [[], { FIGMA_TEST_STATUS: '403' }, /Figma API request failed: 403/],
    [
      ['--typography'],
      { FIGMA_TEST_RESPONSE: '{"meta":{"variableCollections":{},"variables":{}}}' },
      /Missing Figma typography collection/,
    ],
  ]) {
    fs.writeFileSync(coloursFile, 'Existing colour tokens');
    fs.writeFileSync(typographyFile, 'Existing typography tokens');
    const failure = spawnSync(process.execPath, ['--require', preload, importer, ...args], {
      cwd: root,
      env: { ...env, ...overrides },
      encoding: 'utf8',
    });
    assert.equal(failure.status, 1, failure.stderr);
    assert.match(failure.stderr, expectedError);
    assert.equal(fs.readFileSync(typographyFile, 'utf8'), 'Existing typography tokens');
    assert.equal(fs.readFileSync(coloursFile, 'utf8'), 'Existing colour tokens');
  }
});
