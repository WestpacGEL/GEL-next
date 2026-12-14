/* eslint-disable react-hooks/rules-of-hooks */
import { type Meta, StoryFn, type StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { RadioGroup } from '../radio-group/index.js';

import { AdvancedTable } from './advanced-table.component.js';
import { AdvancedTableColumn } from './advanced-table.types.js';
import { makePersonData, personColumns } from './story-utils/index.js';

const data = makePersonData(10);

const columns = personColumns;

const meta: Meta<typeof AdvancedTable> = {
  title: 'Components/Advanced Table/Styles',
  component: AdvancedTable,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default: transparent background (hover highlight only), default padding, no
 * borders. Use the Controls panel to toggle `background`, `padding`, and `bordered` live.
 */
export const Default: Story = {
  args: {
    background: 'transparent',
    padding: 'default',
    bordered: false,
  },
  argTypes: {
    background: {
      control: 'radio',
      options: ['transparent', 'striped', 'filled'],
    },
    padding: {
      control: 'radio',
      options: ['default', 'large'],
    },
    bordered: {
      control: 'boolean',
    },
  },
  render: ({ background, padding, bordered }) => (
    <AdvancedTable
      background={background}
      bordered={bordered}
      caption="Default"
      columns={columns}
      data={data}
      padding={padding}
    />
  ),
};

export const Striped: Story = {
  render: () => <AdvancedTable background="striped" caption="Striped" columns={columns} data={data} />,
};

export const Filled: Story = {
  render: () => <AdvancedTable background="filled" caption="Filled" columns={columns} data={data} />,
};

export const Bordered: Story = {
  render: () => <AdvancedTable bordered caption="Bordered" columns={columns} data={data} />,
};

export const LargePadding: Story = {
  render: () => <AdvancedTable caption="Large padding" columns={columns} data={data} padding="large" />,
};

/**
 * `fillContainer={false}` — the table sizes itself intrinsically to its content
 * and sits within the parent without stretching to fill it.
 */
export const IntrinsicWidth: Story = {
  render: () => (
    <div
      style={{
        border: '1px dashed #ccc',
        padding: 8,
        width: 1200,
      }}
    >
      <AdvancedTable
        caption="Intrinsic width (fillContainer=false)"
        columns={columns}
        data={data}
        fillContainer={false}
      />
    </div>
  ),
};

/**
 * `fillContainer` (default) — the table stretches to 100% of its parent container.
 */
export const FillContainer: Story = {
  render: () => (
    <div
      style={{
        border: '1px dashed #ccc',
        padding: 8,
        width: 1200,
      }}
    >
      <AdvancedTable caption="Fill container" columns={columns} data={data} fillContainer />
    </div>
  ),
};

type Row = { id: string; name: string; note: string };

const tableLayoutData: Row[] = [
  { id: '1', name: 'Ava Chen', note: 'Short note.' },
  { id: '2', name: 'Marcus Webb', note: 'Anunbreakablesinglewordvaluewithnospacesorhyphensanywhereinit' },
  { id: '3', name: 'Priya Patel', note: 'Another short one.' },
];

const tableLayoutColumns: AdvancedTableColumn<Row>[] = [
  { key: 'name', title: 'Name', width: 150 },
  { key: 'note', title: 'Note', width: 150, overflow: 'none' },
];

/**
 * The default `tableLayout: 'fixed'` enforces every column's configured
 * width exactly — the second row's unbreakable "Note" value overflows the
 * column rather than growing it.
 */
export const FixedLayout: Story = {
  render: () => (
    <AdvancedTable caption="Fixed layout" columns={tableLayoutColumns} data={tableLayoutData} tableLayout="fixed" />
  ),
};

/**
 * `tableLayout: 'auto'` lets the browser expand the "Note" column past its
 * configured width to fit the unbreakable value in the second row —
 * content-driven sizing with no measurement logic required.
 *
 * Column pinning is unavailable in this mode.
 */
export const AutoLayout: Story = {
  render: () => (
    <AdvancedTable caption="Auto layout" columns={tableLayoutColumns} data={tableLayoutData} tableLayout="auto" />
  ),
};

type Align = 'left' | 'center' | 'right';
type Overflow = 'none' | 'truncate' | 'wrap';

/**
 * `align` and `overflow` are per-column cell-styling options. Toggle them
 * live with the radios above the table.
 */
export const CellStyling: Story = {
  render: () => {
    const [align, setAlign] = useState<Align>('left');
    const [overflow, setOverflow] = useState<Overflow>('wrap');

    return (
      <>
        <div className="flex gap-8 pb-4">
          <RadioGroup
            label="Align"
            orientation="horizontal"
            value={align}
            onChange={value => setAlign(value as Align)}
            radios={[
              { value: 'left', label: 'Left' },
              { value: 'center', label: 'Center' },
              { value: 'right', label: 'Right' },
            ]}
          />
          <RadioGroup
            label="Overflow"
            orientation="horizontal"
            value={overflow}
            onChange={value => setOverflow(value as Overflow)}
            radios={[
              { value: 'none', label: 'None' },
              { value: 'truncate', label: 'Truncate' },
              { value: 'wrap', label: 'Wrap' },
            ]}
          />
        </div>
        <AdvancedTable
          caption="Cell styling"
          columns={
            [
              { key: 'name', title: 'Name', align },
              { key: 'note', title: 'Note', align, overflow, width: 150 },
            ] satisfies AdvancedTableColumn<Row>[]
          }
          data={tableLayoutData}
        />
      </>
    );
  },
};

const customRendererData = [
  'A longer description showing how custom content wraps or truncates alongside a tag.',
  'AnUnbreakableValueThatNeedsToFitWithinTheColumnWithoutHidingTheTag0123456789',
].map(text => ({ plain: text, rich: text, inline: text }));

function CustomRendererExample() {
  const [overflow, setOverflow] = useState<'wrap' | 'truncate'>('truncate');

  return (
    <>
      <div className="flex gap-8 pb-4">
        <RadioGroup
          label="Overflow"
          orientation="horizontal"
          value={overflow}
          onChange={value => {
            if (value === 'wrap' || value === 'truncate') setOverflow(value);
          }}
          radios={[
            { value: 'truncate', label: 'Truncate' },
            { value: 'wrap', label: 'Wrap' },
          ]}
        />
      </div>
      <AdvancedTable
        caption="Custom renderer"
        columns={
          [
            { key: 'plain', title: 'Default', width: 220, overflow },
            {
              key: 'rich',
              title: 'Custom',
              width: 220,
              minWidth: 120,
              overflow: 'none',
              render: value => (
                <span className="flex w-full min-w-0 items-center gap-2">
                  <span
                    className={
                      overflow === 'truncate'
                        ? 'min-w-0 flex-1 truncate'
                        : 'min-w-0 flex-1 break-words whitespace-normal'
                    }
                  >
                    {value}
                  </span>
                  <span className="shrink-0 rounded-sm bg-surface-muted-pale px-2">Tag</span>
                </span>
              ),
            },
            { key: 'inline', title: 'Inline', width: 220, overflow, render: value => <strong>{value}</strong> },
          ] satisfies AdvancedTableColumn<(typeof customRendererData)[number]>[]
        }
        data={customRendererData}
        enableColumnResizing
        enablePagination={false}
        fillContainer={false}
      />
    </>
  );
}

/**
 * > Use `overflow="none"` to control wrapping and truncation inside a custom renderer.
 */
export const CustomRenderer: Story = {
  render: () => <CustomRendererExample />,
  play: async ({ canvas }) => {
    const cells = canvas.getAllByRole('cell');
    const rendererCells = [cells[1], cells[4]];

    const expectRendererLayout = async (mode: 'wrap' | 'truncate') => {
      await waitFor(async () => {
        for (const [index, cell] of rendererCells.entries()) {
          const label = within(cell).getByText(customRendererData[index].rich);
          const tag = within(cell).getByText('Tag');
          await expect(label.clientWidth).toBeGreaterThan(0);
          await expect(tag.getBoundingClientRect().right).toBeLessThanOrEqual(cell.getBoundingClientRect().right);
          await expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(tag.getBoundingClientRect().left);
          if (mode === 'truncate') {
            await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
            await expect(getComputedStyle(label).textOverflow).toBe('ellipsis');
          } else {
            await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth + 1);
            await expect(label.getBoundingClientRect().height).toBeGreaterThan(
              Number.parseFloat(getComputedStyle(label).lineHeight),
            );
          }
        }
      });
    };

    await expectRendererLayout('truncate');
    await userEvent.click(canvas.getByRole('radio', { name: 'Wrap' }));
    await expectRendererLayout('wrap');
    await userEvent.click(canvas.getByRole('radio', { name: 'Truncate' }));
    await expectRendererLayout('truncate');
  },
};

const designReviewData = Array.from({ length: 6 }, (_, index) => ({
  id: `design-${index + 1}`,
  record: `Record ${index + 1}`,
  category: index < 3 ? 'Group A' : 'Group B',
  description: `Example description for Record ${index + 1}.`,
}));

const designReviewColumns: AdvancedTableColumn<(typeof designReviewData)[number]>[] = [
  { key: 'record', title: 'Record', width: 200, enablePinning: true },
  { key: 'category', title: 'Category', width: 180, enableGrouping: true },
  { key: 'description', title: 'Description', width: 420 },
];

const designReviewCompactColumns: AdvancedTableColumn<(typeof designReviewData)[number]>[] = [
  { key: 'record', title: 'Record', width: 160 },
  { key: 'category', title: 'Category', width: 140, enableGrouping: true },
];

function PinnedBackgroundReview() {
  const [background, setBackground] = useState<'striped' | 'transparent'>('striped');

  return (
    <div className="max-w-[800px] space-y-4">
      <RadioGroup
        label="Background"
        orientation="horizontal"
        value={background}
        onChange={value => {
          if (value === 'striped' || value === 'transparent') setBackground(value);
        }}
        radios={[
          { value: 'striped', label: 'Striped' },
          { value: 'transparent', label: 'Transparent' },
        ]}
      />
      <p className="typography-body-9">
        Both tables sit on the same tinted surface. Compare the white pinned areas with the surrounding stripes or
        transparent cells. Scroll horizontally and hover over an unpinned row in transparent mode.
      </p>
      <div className="bg-surface-muted-pale p-3">
        <h3 className="pb-2 typography-body-8 font-medium">Reference: no pinned columns or rows</h3>
        <AdvancedTable
          background={background}
          caption="Reference: no pinned columns or rows"
          columns={designReviewColumns}
          data={designReviewData}
          enablePagination={false}
          fillContainer={false}
        />
      </div>
      <div className="bg-surface-muted-pale p-3">
        <h3 className="pb-2 typography-body-8 font-medium">Pinned: Record column, Record 2 and Record 3</h3>
        <AdvancedTable
          background={background}
          caption="Pinned: Record column, Record 2 and Record 3"
          columns={designReviewColumns}
          data={designReviewData}
          defaultColumnPinning={{ left: ['record'] }}
          defaultPinnedRows={['design-2', 'design-3']}
          enableColumnPinning
          enablePagination={false}
          enableRowPinning
          fillContainer={false}
          rowKey="id"
        />
      </div>
      <p className="typography-body-9">
        Design choice: what background should pinned areas use while remaining opaque during scrolling?
      </p>
    </div>
  );
}

/**
 * > Temporary design review: pinned cells and rows stay white instead of inheriting stripes or transparency.
 * > The tinted wrapper reveals transparency without changing any table styles.
 */
export const TemporaryPinnedBackgrounds: Story = {
  name: 'Temporary: Pinned Backgrounds',
  render: () => <PinnedBackgroundReview />,
};

/**
 * > Temporary design review: compare the same records with and without extra rendered rows.
 * > Collapse the first detail panel or a group to inspect how later records change stripe colour.
 * > These are existing behaviours, not proposed alternatives.
 */
export const TemporaryStripingWithExtraRows: Story = {
  name: 'Temporary: Striping With Detail Panels And Groups',
  render: () => (
    <div className="max-w-[1200px] space-y-4">
      <p className="typography-body-9">
        Initially, compare Record 2 across the three tables. Toggle the detail panel to change Record 2&apos;s stripe,
        or Group A to change Record 4&apos;s stripe. Extra rendered rows affect later stripe colours.
      </p>
      <div className="grid gap-6 md:grid-cols-3">
        <AdvancedTable
          background="striped"
          caption="Reference: data rows only"
          columns={designReviewCompactColumns}
          data={designReviewData}
          enablePagination={false}
          showCaption
        />
        <AdvancedTable
          background="striped"
          caption="Detail panel after Record 1"
          columns={designReviewCompactColumns}
          data={designReviewData}
          defaultExpanded={['design-1']}
          enablePagination={false}
          getRowCanExpand={row => row.id === 'design-1'}
          renderDetailPanel={row => <p>Detail panel for {row.record}</p>}
          rowKey="id"
          showCaption
        />
        <AdvancedTable
          background="striped"
          caption="Group banners inserted"
          columns={designReviewCompactColumns}
          data={designReviewData}
          defaultGrouping={['category']}
          enableGrouping
          enablePagination={false}
          rowKey="id"
          showCaption
        />
      </div>
      <p className="typography-body-9">
        Design choice: should striping alternate by data record or by every rendered row, including panels and banners?
      </p>
    </div>
  ),
};

function GroupBannerVariantReview() {
  const [background, setBackground] = useState<'filled' | 'striped' | 'transparent'>('filled');

  return (
    <div className="max-w-[1000px] space-y-4">
      <RadioGroup
        label="Background"
        orientation="horizontal"
        value={background}
        onChange={value => {
          if (value === 'filled' || value === 'striped' || value === 'transparent') setBackground(value);
        }}
        radios={[
          { value: 'filled', label: 'Filled' },
          { value: 'striped', label: 'Striped' },
          { value: 'transparent', label: 'Transparent' },
        ]}
      />
      <p className="typography-body-9">
        Change the background and compare default with large padding. Data rows follow these variants; group banners
        keep their muted background and compact padding.
      </p>
      <div className="grid gap-6 md:grid-cols-2">
        {(['default', 'large'] as const).map(padding => (
          <div className="bg-surface-muted-pale p-3" key={padding}>
            <AdvancedTable
              background={background}
              caption={padding === 'default' ? 'Default padding' : 'Large padding'}
              columns={designReviewCompactColumns}
              data={designReviewData}
              defaultGrouping={['category']}
              enableGrouping
              enablePagination={false}
              padding={padding}
              rowKey="id"
              showCaption
            />
          </div>
        ))}
      </div>
      <p className="typography-body-9">
        Design choice: should group banners remain visually distinct, or follow the table padding and background?
      </p>
    </div>
  );
}

/**
 * > Temporary design review: group banners do not inherit the table's padding or background variants.
 * > Both tables use identical records and grouping; only their padding differs.
 */
export const TemporaryGroupBannerVariants: Story = {
  name: 'Temporary: Group Banner Padding And Backgrounds',
  render: () => <GroupBannerVariantReview />,
};
