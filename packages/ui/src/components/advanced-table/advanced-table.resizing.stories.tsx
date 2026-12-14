import { type Meta, StoryFn, type StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor } from 'storybook/test';

import { AdvancedTable } from './advanced-table.component.js';
import { type AdvancedTableColumn, type AdvancedTableColumnSizingState } from './advanced-table.types.js';
import { makePersonData, personColumns } from './story-utils/index.js';

const data = makePersonData(25);

const columns = personColumns;

const meta: Meta<typeof AdvancedTable> = {
  title: 'Components/Advanced Table/Column Resizing',
  component: AdvancedTable,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * `enableColumnResizing` adds a handle at each header's right edge. Drag it,
 * or focus it and use the arrow keys (Shift for a larger step). Double-click,
 * or Enter/Space while focused, resets the column to its default width.
 *
 * > Percentage widths resolve to pixels before resizing; reset restores the responsive default.
 */
export const Default: Story = {
  args: { bordered: false, padding: 'default' },
  render: ({ bordered, padding }) => (
    <AdvancedTable
      data={data}
      columns={columns}
      caption="People"
      bordered={bordered}
      padding={padding}
      enableColumnResizing
    />
  ),
};

/**
 * Resizing alongside row selection, row pinning, and an explicitly pinned
 * column: the pinned data column remains resizable; reserved leading columns
 * never get a resize handle.
 */
export const WithReservedColumnsAndPinning: Story = {
  args: { bordered: false, padding: 'default' },
  render: ({ bordered, padding }) => (
    <AdvancedTable
      data={data}
      columns={columns}
      caption="People"
      bordered={bordered}
      padding={padding}
      rowKey="id"
      enableRowSelection
      enableRowPinning
      enableColumnPinning
      columnPinning={{ left: ['firstName'] }}
      enableColumnResizing
    />
  ),
};

function ControlledResizingExample() {
  const [columnSizing, setColumnSizing] = useState<AdvancedTableColumnSizingState>({ firstName: 200 });

  return (
    <>
      <p className="pb-2 typography-body-8">
        Parent owns column widths —{' '}
        {Object.entries(columnSizing)
          .map(([id, size]) => `${id}: ${size}px`)
          .join(', ')}
      </p>
      <AdvancedTable
        data={data}
        columns={columns}
        caption="Controlled column widths"
        enableColumnResizing
        columnSizing={columnSizing}
        onColumnSizingChange={setColumnSizing}
      />
    </>
  );
}

/**
 * Controlled: the parent owns column widths via the `columnSizing` /
 * `onColumnSizingChange` pair.
 */
export const Controlled: Story = {
  render: () => <ControlledResizingExample />,
};

/**
 * Per-column `minWidth` override: the first column has a custom minimum width
 * of 150px, enforced during drag and keyboard resize.
 */
export const CustomMinWidth: Story = {
  render: () => (
    <AdvancedTable
      data={data}
      columns={[
        {
          key: 'firstName',
          title: 'First Name',
          minWidth: 150,
          enableColumnFilter: true,
          enablePinning: true,
          enableGrouping: true,
        },
        {
          key: 'lastName',
          title: 'Last Name',
          enableColumnFilter: true,
          enablePinning: true,
          enableGrouping: true,
        },
        {
          key: 'age',
          title: 'Age',
          enableColumnFilter: true,
          enablePinning: true,
          enableGrouping: true,
        },
        {
          key: 'visits',
          title: 'Visits',
          enableColumnFilter: true,
          enablePinning: true,
          enableGrouping: true,
        },
        {
          key: 'status',
          title: 'Status',
          enableColumnFilter: true,
          enablePinning: true,
          enableGrouping: true,
        },
        {
          key: 'progress',
          title: 'Profile Progress',
          enableColumnFilter: true,
          enablePinning: true,
          enableGrouping: true,
        },
      ]}
      caption="People"
      enableColumnResizing
    />
  ),
};

const autoLayoutReviewData = [
  {
    item: 'Item 1',
    note: 'This synthetic note is intentionally longer than the requested column width so ellipsis can be compared.',
    quantity: 12,
  },
  {
    item: 'Item 2',
    note: 'SyntheticUnbreakableTokenForLayoutReview0123456789'.repeat(2),
    quantity: 34,
  },
  { item: 'Item 3', note: 'Short note.', quantity: 56 },
];
const autoLayoutReviewColumns: AdvancedTableColumn<(typeof autoLayoutReviewData)[number]>[] = [
  { key: 'item', title: 'Item', width: 140, minWidth: 80 },
  { key: 'note', title: 'Note', width: 180, minWidth: 80, overflow: 'truncate' },
  { key: 'quantity', title: 'Qty', width: 100, minWidth: 80 },
];

/**
 * > Auto-layout cells with truncated text follow the requested width as the column is resized.
 * > Other content, including headings, can still make an auto-layout column wider.
 */
export const AutoLayoutWithTruncation: Story = {
  args: { bordered: false, padding: 'default' },
  render: ({ bordered, padding }) => (
    <AdvancedTable
      bordered={bordered}
      caption="Auto layout with truncation"
      columns={autoLayoutReviewColumns}
      data={autoLayoutReviewData}
      enableColumnResizing
      enablePagination={false}
      fillContainer={false}
      padding={padding}
      tableLayout="auto"
    />
  ),
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table');
    const noteCell = canvas.getAllByRole('cell')[1];
    const noteText = noteCell.querySelector('span');
    const handle = canvas.getByRole('slider', { name: 'Resize Note column' });
    if (!noteText) throw new Error('Expected Note cell text');

    const expectTruncationAt = async (width: number) => {
      await waitFor(async () => {
        await expect(noteCell.getBoundingClientRect().width).toBeCloseTo(width, 0);
        await expect(noteText.scrollWidth).toBeGreaterThan(noteText.clientWidth);
        await expect(getComputedStyle(noteText).textOverflow).toBe('ellipsis');
      });
    };

    await expectTruncationAt(180);
    await userEvent.click(handle);
    await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}');
    await expectTruncationAt(130);
    await expect(table).toHaveClass('table-auto');
    await userEvent.dblClick(handle);
    await expectTruncationAt(180);
  },
};
