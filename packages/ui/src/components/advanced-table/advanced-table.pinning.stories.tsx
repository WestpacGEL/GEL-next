import { type Meta, StoryFn, type StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import { AdvancedTable } from './advanced-table.component.js';
import { type AdvancedTableColumn, type AdvancedTableColumnPinningState } from './advanced-table.types.js';
import { type AdvancedPerson, makePersonData } from './story-utils/index.js';

const data = makePersonData(25);

// Generous fixed widths so the row overflows any reasonable viewport, giving
// the pinned columns' scroll-edge affordance something to demonstrate.
const columns: AdvancedTableColumn<AdvancedPerson>[] = [
  { key: 'firstName', title: 'First Name', width: 200, enablePinning: true, enableColumnFilter: true },
  { key: 'lastName', title: 'Last Name', width: 200, enablePinning: true, enableColumnFilter: true },
  { key: 'age', title: 'Age', width: 200, enablePinning: true, enableColumnFilter: true },
  { key: 'visits', title: 'Visits', width: 200, enablePinning: true, enableColumnFilter: true },
  { key: 'status', title: 'Status', width: 200, enablePinning: true, enableColumnFilter: true },
  { key: 'progress', title: 'Profile Progress', width: 200, enablePinning: true, enableColumnFilter: true },
];

const percentageWidthColumns: AdvancedTableColumn<AdvancedPerson>[] = [
  { key: 'firstName', title: 'First Name', width: '30%', minWidth: 140, enablePinning: true },
  { key: 'lastName', title: 'Last Name', width: '20%', minWidth: 140, enablePinning: true },
  { key: 'age', title: 'Age', width: '12.5%', minWidth: 200, enablePinning: true },
  { key: 'visits', title: 'Visits', width: '12.5%', minWidth: 200, enablePinning: true },
  { key: 'status', title: 'Status', width: '12.5%', minWidth: 200, enablePinning: true },
  { key: 'progress', title: 'Profile Progress', width: '12.5%', minWidth: 200, enablePinning: true },
];

const meta: Meta<typeof AdvancedTable> = {
  title: 'Components/Advanced Table/Column Menu/Pinning',
  component: AdvancedTable,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * `enableColumnPinning` adds pin left / pin right / unpin actions to every
 * column's menu. Scroll the table horizontally to see pinned columns stay
 * put, with a shadow marking the scroll boundary.
 */
export const Default: Story = {
  render: () => (
    <AdvancedTable
      caption="People"
      columns={columns}
      data={data}
      defaultColumnPinning={{ left: ['firstName'] }}
      enableColumnPinning
    />
  ),
};

/**
 * Percentage widths work with pinning and resizing, including when column
 * minimums make the table wider than its container.
 *
 * > First Name (30%) and Last Name (20%) start pinned left with 140px minimums to keep their header controls readable.
 * > The other columns are 12.5% each with 200px minimums.
 * > Minimums make the table wider than its 800px container without overriding table CSS.
 * > Resize pinned columns, reset them, scroll, or use the column menus to change sides.
 */
export const PercentageWidthsWithPinning: Story = {
  name: 'Percentage Widths With Pinning And Resizing',
  render: () => (
    <section aria-label="Responsive percentage-width table" className="max-w-[800px]">
      <p className="pb-2 typography-body-9">
        First Name (30%) and Last Name (20%) are pinned left and resizable. Other columns are 12.5% each with 200px
        minimums, creating horizontal scrolling. Name columns have 140px minimums to keep their header controls
        readable. Drag or use arrow keys to resize; double-click or Enter to reset.
      </p>
      <AdvancedTable
        bordered
        caption="Percentage widths with pinning and resizing"
        columns={percentageWidthColumns}
        data={data}
        defaultColumnPinning={{ left: ['firstName', 'lastName'] }}
        enableColumnPinning
        enableColumnResizing
      />
    </section>
  ),
  play: async ({ canvas, userEvent }) => {
    const region = canvas.getByRole('region', { name: 'Responsive percentage-width table' });
    const table = canvas.getByRole('table');
    const container = table.parentElement;
    const first = canvas.getByRole('slider', { name: 'Resize First Name column' });
    const last = canvas.getByRole('slider', { name: 'Resize Last Name column' });
    const lastHeader = last.closest('th');
    if (!container || !lastHeader) throw new Error('Expected a scroll container and pinned header');

    // The bordered table's two outer borders are outside the percentage basis.
    const initialWidth = container.clientWidth - 2;
    await waitFor(() =>
      expect(Number(first.getAttribute('aria-valuenow'))).toBeCloseTo(Math.max(140, initialWidth * 0.3)),
    );
    await expect(container.scrollWidth).toBeGreaterThan(container.clientWidth);
    await expect(container.scrollWidth).toBe(
      Math.round(Math.max(140, initialWidth * 0.3) + Math.max(140, initialWidth * 0.2) + 4 * 200 + 2),
    );

    const originalWidth = region.style.width;
    try {
      region.style.width = `${region.getBoundingClientRect().width * 0.95}px`;
      await waitFor(() =>
        expect(Number(first.getAttribute('aria-valuenow'))).toBeCloseTo(
          Math.max(140, (container.clientWidth - 2) * 0.3),
        ),
      );

      const resizedWidth = Math.max(140, (container.clientWidth - 2) * 0.3) + 10;
      first.focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(Number(first.getAttribute('aria-valuenow'))).toBeCloseTo(resizedWidth);

      region.style.width = `${region.getBoundingClientRect().width * 0.95}px`;
      await waitFor(() =>
        expect(Number(last.getAttribute('aria-valuenow'))).toBeCloseTo(
          Math.max(140, (container.clientWidth - 2) * 0.2),
        ),
      );
      await expect(Number(first.getAttribute('aria-valuenow'))).toBeCloseTo(resizedWidth);
      await expect(parseFloat(getComputedStyle(lastHeader).left)).toBeCloseTo(resizedWidth);

      await userEvent.keyboard('{Enter}');
      const responsiveWidth = Math.max(140, (container.clientWidth - 2) * 0.3);
      await expect(Number(first.getAttribute('aria-valuenow'))).toBeCloseTo(responsiveWidth);
      await expect(parseFloat(getComputedStyle(lastHeader).left)).toBeCloseTo(responsiveWidth);
    } finally {
      region.style.width = originalWidth;
      first.focus();
      await userEvent.keyboard('{Enter}');
    }
    await waitFor(() =>
      expect(Number(first.getAttribute('aria-valuenow'))).toBeCloseTo(Math.max(140, initialWidth * 0.3)),
    );
  },
};

/**
 * Pinning alongside row selection: the reserved selection checkbox column is
 * always force-pinned left (and never appears in the pin menu itself).
 */
export const WithRowSelection: Story = {
  render: () => (
    <AdvancedTable
      caption="People"
      columns={columns}
      data={data}
      defaultColumnPinning={{ left: ['firstName'] }}
      enableColumnPinning
      enableRowSelection
      rowKey="id"
    />
  ),
};

/**
 * Pinning and filtering share the same column menu, sectioned separately
 * ("Filter by:" then "Pin").
 */
export const WithColumnFiltering: Story = {
  render: () => <AdvancedTable data={data} columns={columns} caption="People" enableColumnPinning enableColumnFilter />,
};

/**
 * Controlled: the parent owns pin state via the `columnPinning` /
 * `onColumnPinningChange` pair.
 */
export const Controlled: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [columnPinning, setColumnPinning] = useState<AdvancedTableColumnPinningState>({ left: ['firstName'] });

    return (
      <>
        <p className="pb-2 typography-body-8">
          Parent owns pinning — left: {columnPinning.left?.join(', ') || 'none'}, right:{' '}
          {columnPinning.right?.join(', ') || 'none'}
        </p>
        <AdvancedTable
          caption="Controlled pinning"
          columnPinning={columnPinning}
          columns={columns}
          data={data}
          enableColumnPinning
          onColumnPinningChange={setColumnPinning}
        />
      </>
    );
  },
};
