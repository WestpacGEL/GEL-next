/* eslint-disable react-hooks/rules-of-hooks */
import { type Meta, StoryFn, type StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import { Button } from '../button/index.js';

import { AdvancedTable } from './advanced-table.component.js';
import { type AdvancedTableColumn } from './advanced-table.types.js';
import { makePersonData, personColumns } from './story-utils/index.js';

const data = makePersonData(10);

const columns = personColumns;

const meta: Meta<typeof AdvancedTable> = {
  title: 'Components/Advanced Table/Loading',
  component: AdvancedTable,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * `loading` with no data yet shows a centered indicator in place of the empty state.
 */
export const Loading: Story = {
  render: () => <AdvancedTable caption="People" columns={columns} data={[]} loading />,
};

const overlayData = Array.from({ length: 6 }, (_, index) => ({
  reference: `Item ${index + 1}`,
  category: index % 2 ? 'Standard' : 'Priority',
  status: index % 2 ? 'Ready' : 'Pending',
  quantity: (index + 1) * 10,
  progress: `${(index + 1) * 10}%`,
  note: `Pinned note ${index + 1}`,
}));
const overlayColumns: AdvancedTableColumn<(typeof overlayData)[number]>[] = [
  { key: 'reference', title: 'Reference', width: 200, enablePinning: true },
  { key: 'category', title: 'Category', width: 200 },
  { key: 'status', title: 'Status', width: 200 },
  { key: 'quantity', title: 'Quantity', width: 200 },
  { key: 'progress', title: 'Progress', width: 200 },
  { key: 'note', title: 'Note', width: 200, enablePinning: true },
];
const overlayPinning = { left: ['reference'], right: ['note'] };

/**
 * > Loading existing rows dims the body, including pinned cells, while headings and blocked controls remain visible.
 * > The overlay stays centred over the viewport even when the table is horizontally scrolled.
 */
export const LoadingWithData: Story = {
  render: () => (
    <div className="max-w-[800px]">
      <AdvancedTable
        caption="Items"
        columns={overlayColumns}
        data={overlayData}
        defaultColumnPinning={overlayPinning}
        defaultPinnedRows={['Item 6']}
        enableColumnPinning
        enableColumnReordering
        enableColumnResizing
        enablePagination={false}
        enableRowPinning
        enableRowSelection
        loading
        rowKey="reference"
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table');
    const scroller = table.parentElement;
    const overlay = canvas
      .getAllByRole('status')
      .find(element => element.textContent === 'Loading data…')?.parentElement;
    if (!scroller || !overlay) throw new Error('Expected a scroll viewport and loading overlay');

    await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
    await expect(canvas.getByRole('checkbox', { name: 'Select all rows in current page' })).toBeDisabled();
    table.scrollIntoView({ block: 'nearest' });

    for (const offset of [0, 120, scroller.scrollWidth - scroller.clientWidth]) {
      scroller.scrollLeft = offset;
      await waitFor(async () => {
        const viewport = scroller.getBoundingClientRect();
        const veil = overlay.getBoundingClientRect();
        await expect(veil.left).toBeCloseTo(viewport.left, 0);
        await expect(veil.right).toBeCloseTo(viewport.right, 0);

        // Body cells stay below the veil; headings and their blocked controls stay above it.
        for (const cell of canvas.getAllByRole('columnheader').concat(canvas.getAllByRole('cell'))) {
          const rect = cell.getBoundingClientRect();
          const left = Math.max(rect.left, viewport.left);
          const right = Math.min(rect.right, viewport.right);
          if (right <= left) continue;
          const hit = document.elementFromPoint((left + right) / 2, (rect.top + rect.bottom) / 2);
          await expect(overlay.contains(hit)).toBe(!cell.closest('thead'));
        }
        for (const handle of canvas.getAllByRole('slider')) {
          const rect = handle.getBoundingClientRect();
          const x = rect.right - 2;
          if (x <= viewport.left || x >= viewport.right) continue;
          await expect(overlay.contains(document.elementFromPoint(x, (rect.top + rect.bottom) / 2))).toBe(false);
          await expect(handle).toHaveAttribute('tabindex', '-1');
        }
      });
    }
    scroller.scrollLeft = 0;
  },
};

/**
 * `loadingStateProps` is a thin wrapper around `ProgressIndicator` component. It accepts
 * that component's own props `label`, `icon`, `color`, and `size`.
 */
export const CustomLoadingState: Story = {
  render: () => (
    <AdvancedTable
      caption="People"
      columns={columns}
      data={[]}
      loading
      loadingStateProps={{ label: 'Fetching people…' }}
    />
  ),
};

/**
 * The consumer owns `loading` entirely: a button simulates fetching, showing the
 * no-data loading row on first load and the dimmed overlay on every refetch after.
 */
export const Controlled: Story = {
  render: () => {
    const [loading, setLoading] = useState(false);
    const [rows, setRows] = useState<typeof data>([]);

    const refetch = () => {
      setLoading(true);
      setRows([]);
      setTimeout(() => {
        setRows(data);
        setLoading(false);
      }, 1500);
    };

    return (
      <>
        <Button className="mb-4" onClick={refetch}>
          {rows.length ? 'Refetch' : 'Load people'}
        </Button>
        <AdvancedTable caption="People" columns={columns} data={rows} loading={loading} />
      </>
    );
  },
};
