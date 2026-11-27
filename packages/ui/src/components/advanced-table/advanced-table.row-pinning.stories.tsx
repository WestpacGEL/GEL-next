import { type Meta, StoryFn, type StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';

import { AdvancedTable } from './advanced-table.component.js';
import { type AdvancedTablePinnedRowsState, type AdvancedTableProps } from './advanced-table.types.js';
import { type AdvancedPerson, makePersonData, personColumns } from './story-utils/index.js';

// Two levels of subRows so pinning-cascades-to-sub-rows has something to demonstrate.
const data = makePersonData(20, 2);

const columns = personColumns;
const wideColumns = personColumns.map(column => column && { ...column, width: 260 });

const meta: Meta<typeof AdvancedTable> = {
  title: 'Components/Advanced Table/Row Pinning',
  component: AdvancedTable,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A pin toggle renders in a reserved leading column on every top-level row.
 * Pinning a row lifts it (and its sub-rows) into a pinned section above the
 * body, where it stays visible across sorting, filtering, and pagination.
 */
export const Default: Story = {
  render: () => <AdvancedTable data={data} columns={columns} caption="People" rowKey="id" enableRowPinning />,
};

/** `defaultPinnedRows` sets the initial pinned rows when the table manages its own state. */
export const DefaultPinnedRows: Story = {
  render: () => (
    <AdvancedTable
      data={data}
      columns={columns}
      caption="People"
      rowKey="id"
      enableRowPinning
      defaultPinnedRows={[data[0].id]}
    />
  ),
};

/**
 * > Row pinning in a horizontally scrolling table.
 * > Five 260px data columns and the reserved pin column overflow an 800px container.
 * > The first row starts pinned; general column pinning is disabled.
 * > Scroll horizontally and pin/unpin rows to inspect the sticky pin controls and cell alignment.
 * > Fixed layout keeps column tracks aligned with their modeled widths; use the control to compare auto layout.
 * > Toggle row selection and row pinning to inspect either or both reserved control columns.
 */
export const WithHorizontalScroll: StoryObj<
  Pick<AdvancedTableProps<AdvancedPerson>, 'enableRowPinning' | 'enableRowSelection' | 'tableLayout'>
> = {
  args: { enableRowPinning: true, enableRowSelection: false, tableLayout: 'fixed' },
  render: ({ enableRowPinning, enableRowSelection, tableLayout }) => (
    <div className="max-w-[800px]">
      <p className="pb-2 typography-body-9">
        Starts with fixed table layout and the first row pinned; general column pinning is disabled. Scroll horizontally
        and use the controls to compare auto/fixed layout, row selection, row pinning, or both.
      </p>
      <AdvancedTable
        bordered
        caption="Row pinning with horizontal scrolling"
        columns={wideColumns}
        data={data}
        defaultPinnedRows={[data[0].id]}
        enableColumnPinning={false}
        enableRowPinning={enableRowPinning}
        enableRowSelection={enableRowSelection}
        rowKey="id"
        showCaption
        tableLayout={tableLayout}
      />
    </div>
  ),
};

function ControlledRowPinningExample() {
  const [pinnedRows, setPinnedRows] = useState<AdvancedTablePinnedRowsState>([]);

  return (
    <>
      <p className="pb-2 typography-body-8">Parent owns pinning. Pinned ids: {pinnedRows.join(', ') || 'none'}</p>
      <AdvancedTable
        data={data}
        columns={columns}
        caption="Controlled row pinning"
        rowKey="id"
        enableRowPinning
        pinnedRows={pinnedRows}
        onPinnedRowsChange={setPinnedRows}
      />
    </>
  );
}

/**
 * Controlled: the parent owns pinning state via the `pinnedRows` /
 * `onPinnedRowsChange` pair, keyed by `rowKey`. Only top-level ids are ever
 * listed — pinning a row pins its sub-rows too, but they're never reported
 * individually.
 */
export const Controlled: Story = {
  render: () => <ControlledRowPinningExample />,
};

/**
 * Row selection and row pinning coexist as reserved leading columns: the
 * selection checkbox renders first (leftmost), the pin toggle second.
 */
export const WithSelectionAndPinning: Story = {
  render: () => (
    <AdvancedTable
      bordered
      data={data}
      columns={columns}
      caption="People"
      rowKey="id"
      enableRowSelection
      enableRowPinning
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const selection = await canvas.findByRole('checkbox', { name: /^Select row 1\b/ });
    const pin = canvas.getByRole('button', { name: 'Pin row 1' });

    for (const control of [selection, pin]) {
      await expect(control.closest('td')).toHaveStyle('background-color: rgb(255, 255, 255)');
    }

    await userEvent.click(pin);
    const unpin = canvas.getByRole('button', { name: 'Unpin row 1' });
    await expect(unpin.closest('td')).toHaveStyle('border-bottom-width: 1px');
    await expect(canvas.getByRole('button', { name: 'Pin row 10' }).closest('td')).toHaveStyle(
      'border-bottom-width: 0px',
    );
    await userEvent.click(unpin);
  },
};
