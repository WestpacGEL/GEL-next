import { type Meta, StoryFn } from '@storybook/react-vite';
import { clsx } from 'clsx';

import {
  Link,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
} from '../../components/index.js';

const meta: Meta = {
  title: 'Foundation/Typography',
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
};

export default meta;

const twentyPixel = '1.428571429';
const fourteenPixel = '0.875rem (14px)';

/**
 * > Named Display, Heading and Body utilities, with CSS size tokens and numbered migration counterparts.
 * > Font sizes match the numbered counterparts; normal line height and letter spacing can change layout.
 */
export const NamedTypography = () => {
  const scales = [
    {
      role: 'display',
      title: 'Display',
      description: 'Uses the active brand font, with the system font stack as a fallback. Switch brands to compare.',
      sizes: [
        { className: 'typography-display-2xl', fontSize: '3.75rem (60px)', legacy: 'typography-brand-1' },
        { className: 'typography-display-xl', fontSize: '3.375rem (54px)', legacy: 'typography-brand-2' },
        { className: 'typography-display-lg', fontSize: '3rem (48px)', legacy: 'typography-brand-3' },
        { className: 'typography-display-md', fontSize: '2.625rem (42px)', legacy: 'typography-brand-4' },
        { className: 'typography-display-sm', fontSize: '2.25rem (36px)', legacy: 'typography-brand-5' },
        { className: 'typography-display-xs', fontSize: '1.875rem (30px)', legacy: 'typography-brand-6' },
        { className: 'typography-display-2xs', fontSize: '1.5rem (24px)', legacy: 'typography-brand-7' },
      ],
    },
    {
      role: 'heading',
      title: 'Heading',
      description: 'Uses the system font stack. SF Pro is the Figma reference, not a forced web font.',
      sizes: [
        { className: 'typography-heading-2xl', fontSize: '3.75rem (60px)', legacy: 'typography-body-1' },
        { className: 'typography-heading-xl', fontSize: '3.375rem (54px)', legacy: 'typography-body-2' },
        { className: 'typography-heading-lg', fontSize: '3rem (48px)', legacy: 'typography-body-3' },
        { className: 'typography-heading-md', fontSize: '2.625rem (42px)', legacy: 'typography-body-4' },
        { className: 'typography-heading-sm', fontSize: '2.25rem (36px)', legacy: 'typography-body-5' },
        { className: 'typography-heading-xs', fontSize: '1.875rem (30px)', legacy: 'typography-body-6' },
        { className: 'typography-heading-2xs', fontSize: '1.5rem (24px)', legacy: 'typography-body-7' },
      ],
    },
    {
      role: 'body',
      title: 'Body',
      description: 'Uses the system font stack for body copy and UI text.',
      sizes: [
        { className: 'typography-body-lg', fontSize: '1.125rem (18px)', legacy: 'typography-body-8' },
        { className: 'typography-body-md', fontSize: '1rem (16px)', legacy: 'typography-body-9' },
        { className: 'typography-body-sm', fontSize: fourteenPixel, legacy: 'typography-body-10' },
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <section aria-label="Named typography usage" className="space-y-4 typography-body-md">
        <h1 className="typography-heading-sm font-semibold">Named typography</h1>
        <p>
          All named utilities use <code>line-height: normal</code> and <code>letter-spacing: normal</code>, based on the
          selected font. CSS normal is different from GEL&apos;s <code>leading-normal</code> utility, which sets line
          height to 1.4. Pixel sizes below assume a 16px root font size.
        </p>
        <p>
          Choose the weight agreed with Design: Regular uses <code>font-normal</code> (400), Semibold uses{' '}
          <code>font-semibold</code> (600), and Bold uses <code>font-bold</code> (700). For example, use{' '}
          <code>typography-heading-xl font-semibold</code>. Typography utilities do not set weight or generate separate{' '}
          <code>-strong</code> or <code>-stronger</code> classes.
        </p>
        <p>
          All numbered utilities retain their existing behavior. Review spacing when migrating.{' '}
          <code>typography-body-11</code> and <code>typography-brand-8</code> through <code>typography-brand-11</code>{' '}
          have no distinct named counterparts and remain legacy-only.
        </p>
        <p>On smaller screens, scroll each table horizontally to see the CSS tokens and legacy counterparts.</p>
      </section>
      {scales.map(({ role, title, description, sizes }) => (
        <section key={role} aria-label={`${title} typography`} className="space-y-4">
          <h2 className="typography-heading-2xs font-semibold">{title}</h2>
          <p className="typography-body-md">{description}</p>
          <div className="overflow-x-auto">
            <Table>
              <TableCaption>{title} typography tokens</TableCaption>
              <TableHeader>
                <TableHeaderRow>
                  <TableHeaderCell>Sample / Tailwind class</TableHeaderCell>
                  <TableHeaderCell>Font size</TableHeaderCell>
                  <TableHeaderCell>CSS size token</TableHeaderCell>
                  <TableHeaderCell>Legacy counterpart</TableHeaderCell>
                </TableHeaderRow>
              </TableHeader>
              <TableBody>
                {sizes.map(({ className, fontSize, legacy }) => (
                  <TableRow key={className}>
                    <TableCell>
                      <span className={className}>Aa</span>
                      <code className="mt-2 block whitespace-nowrap">{className}</code>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{fontSize}</TableCell>
                    <TableCell>
                      <code className="whitespace-nowrap">
                        {className.replace(`typography-${role}-`, `--typography-${role}-size-`)}
                      </code>
                    </TableCell>
                    <TableCell>
                      <code className="whitespace-nowrap">{legacy}</code>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      ))}
    </div>
  );
};

/**
 * > Legacy numbered brand utilities. Prefer typography-display-* for new usage; all numbered classes remain supported.
 */
export const BrandFont = () => {
  const typographyScale = [
    { className: 'typography-brand-1', fontSize: '3.75rem (60px)', lineHeight: '1.2' },
    { className: 'typography-brand-2', fontSize: '3.375rem (54px)', lineHeight: '1.2' },
    { className: 'typography-brand-3', fontSize: '3rem (48px)', lineHeight: '1.2' },
    { className: 'typography-brand-4', fontSize: '2.625rem (42px)', lineHeight: '1.2' },
    { className: 'typography-brand-5', fontSize: '2.25rem (36px)', lineHeight: '1.2' },
    { className: 'typography-brand-6', fontSize: '1.875rem (30px)', lineHeight: '1.2' },
    { className: 'typography-brand-7', fontSize: '1.5rem (24px)', lineHeight: '1.2' },
    { className: 'typography-brand-8', fontSize: '1.125rem (18px)', lineHeight: '1.4' },
    { className: 'typography-brand-9', fontSize: '1rem (16px)', lineHeight: '1.4' },
    { className: 'typography-brand-10', fontSize: fourteenPixel, lineHeight: '1.4' },
    { className: 'typography-brand-11', fontSize: fourteenPixel, lineHeight: twentyPixel },
  ];
  return (
    <Table className="whitespace-pre">
      <TableCaption>GEL legacy numbered brand typography tokens</TableCaption>
      <TableHeader>
        <TableHeaderRow>
          <TableHeaderCell>Token</TableHeaderCell>
          <TableHeaderCell>Font size</TableHeaderCell>
          <TableHeaderCell>Line height</TableHeaderCell>
          <TableHeaderCell>Tailwind class</TableHeaderCell>
        </TableHeaderRow>
      </TableHeader>
      <TableBody>
        {typographyScale.map(i => (
          <TableRow key={i.className}>
            <TableCell>
              <span className={i.className}>{i.className.replace('typography-', '')}</span>
            </TableCell>
            <TableCell>{i.fontSize}</TableCell>
            <TableCell>{i.lineHeight}</TableCell>
            <TableCell>{i.className}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

/**
 * > Legacy numbered body utilities. Use typography-heading-* for heading sizes and typography-body-lg/md/sm for body text.
 * > All numbered classes remain supported with their existing spacing.
 */
export const BodyFont = () => {
  const typographyScale = [
    { className: 'typography-body-1', fontSize: '3.75rem (60px)', lineHeight: '1.2' },
    { className: 'typography-body-2', fontSize: '3.375rem (54px)', lineHeight: '1.2' },
    { className: 'typography-body-3', fontSize: '3rem (48px)', lineHeight: '1.2' },
    { className: 'typography-body-4', fontSize: '2.625rem (42px)', lineHeight: '1.2' },
    { className: 'typography-body-5', fontSize: '2.25rem (36px)', lineHeight: '1.2' },
    { className: 'typography-body-6', fontSize: '1.875rem (30px)', lineHeight: '1.2' },
    { className: 'typography-body-7', fontSize: '1.5rem (24px)', lineHeight: '1.2' },
    { className: 'typography-body-8', fontSize: '1.125rem (18px)', lineHeight: '1.4' },
    { className: 'typography-body-9', fontSize: '1rem (16px)', lineHeight: '1.4' },
    { className: 'typography-body-10', fontSize: fourteenPixel, lineHeight: '1.4' },
    { className: 'typography-body-11', fontSize: fourteenPixel, lineHeight: twentyPixel },
  ];
  return (
    <Table>
      <TableCaption>GEL legacy numbered body typography tokens</TableCaption>
      <TableHeader>
        <TableHeaderRow>
          <TableHeaderCell>Token</TableHeaderCell>
          <TableHeaderCell>Font size</TableHeaderCell>
          <TableHeaderCell>Line height</TableHeaderCell>
          <TableHeaderCell>Tailwind class</TableHeaderCell>
        </TableHeaderRow>
      </TableHeader>
      <TableBody>
        {typographyScale.map(i => (
          <TableRow key={i.className}>
            <TableCell>
              <span className={i.className}>{i.className.replace('typography-', '')}</span>
            </TableCell>
            <TableCell>{i.fontSize}</TableCell>
            <TableCell>{i.lineHeight}</TableCell>
            <TableCell>{i.className}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

/**
 * Line height
 */
export const LineHeight = () => {
  const lineHeights = [
    { className: 'leading-normal', lineHeight: '1.4' },
    { className: 'leading-tight', lineHeight: '1.2' },
    { className: 'leading-loose', lineHeight: '1.428571429' },
  ];
  return (
    <div>
      <p className="mb-2">
        Named Display, Heading and Body utilities use CSS <code>line-height: normal</code> and{' '}
        <code>letter-spacing: normal</code>. GEL&apos;s <code>leading-normal</code> utility below sets line height to
        1.4; it is not the same as CSS normal. Numbered typography utilities retain their existing line heights.
      </p>
      <p className="mb-2">
        The pre-Next version of GEL had a fall-back line height of 1.428571429 for things inside the body, the reasoning
        for this can be found{' '}
        <Link
          href="https://stackoverflow.com/questions/19982651/why-does-bootstrap-set-the-line-height-property-to-1-428571429"
          type="inline"
        >
          here
        </Link>
        . A typography type has been added and the leading style in tailwind (with 14px font) has been extended to
        include this value for use to match the older version of GEL. The default tailwind values for normal and tight
        have also been updated and included in the table
      </p>
      <Table>
        <TableCaption>GEL line height tokens</TableCaption>
        <TableHeader>
          <TableHeaderRow>
            <TableHeaderCell>Token</TableHeaderCell>
            <TableHeaderCell>Line height</TableHeaderCell>
            <TableHeaderCell>Tailwind class</TableHeaderCell>
          </TableHeaderRow>
        </TableHeader>
        <TableBody>
          {lineHeights.map(i => (
            <TableRow key={i.className}>
              <TableCell>
                <span className={i.className}>{i.className.replace('leading-', '')}</span>
              </TableCell>
              <TableCell>{i.lineHeight}</TableCell>
              <TableCell>{i.className}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
const FontWeightTable = ({ type, caption }: { caption: string; type: 'brand' | 'body' }) => {
  const fontWeight = [
    { className: 'font-thin', weight: '100' },
    { className: 'font-extralight', weight: '200' },
    { className: 'font-light', weight: '300' },
    { className: 'font-normal', weight: '400' },
    { className: 'font-medium', weight: '500' },
    { className: 'font-semibold', weight: '600' },
    { className: 'font-bold', weight: '700' },
    { className: 'font-extrabold', weight: '800' },
    { className: 'font-black', weight: '900' },
  ];
  const typography = type === 'brand' ? 'typography-brand-7' : 'typography-body-7';
  return (
    <Table>
      <TableCaption>{caption}</TableCaption>
      <TableHeader>
        <TableHeaderRow>
          <TableHeaderCell>Token</TableHeaderCell>
          <TableHeaderCell>Font weight</TableHeaderCell>
          <TableHeaderCell>Tailwind class</TableHeaderCell>
        </TableHeaderRow>
      </TableHeader>
      <TableBody>
        {fontWeight.map(i => (
          <TableRow key={i.className}>
            <TableCell>
              <span className={clsx(typography, i.className)}>{i.className.replace('font-', '')}</span>
            </TableCell>
            <TableCell>{i.weight}</TableCell>
            <TableCell>{i.className}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

/**
 * Brand fonts weight
 */
export const BrandFontWeight = () => {
  return <FontWeightTable caption="GEL brand font weight tokens" type="brand" />;
};

/**
 * Body fonts weight
 */
export const BodyFontWeight = () => {
  return <FontWeightTable caption="GEL body font weight tokens" type="body" />;
};
