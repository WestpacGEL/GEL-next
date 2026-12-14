/* eslint-disable react-hooks/rules-of-hooks */
import { type Meta, StoryFn, type StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Button } from '../button/index.js';

import { AdvancedTable } from './advanced-table.component.js';
import { type AdvancedTableColumn, type AdvancedTableColumnOrderState } from './advanced-table.types.js';
import { makePersonData, personColumns } from './story-utils/index.js';

const data = makePersonData(25);

const columns = personColumns;

const meta: Meta<typeof AdvancedTable> = {
  title: 'Components/Advanced Table/Reordering',
  component: AdvancedTable,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * `enableColumnReordering` lets a user drag a header's title to reorder
 * columns, do the same with the keyboard (Space to pick up, arrow keys to
 * move, Space to drop), or use "Move left" / "Move right" in the column menu.
 */
export const Default: Story = {
  render: () => <AdvancedTable data={data} columns={columns} caption="People" enableColumnReordering />,
};

/**
 * Reordering alongside row selection and row pinning: the reserved leading
 * columns always stay first and are never draggable or menu-movable.
 */
export const WithReservedColumns: Story = {
  render: () => (
    <AdvancedTable
      caption="People"
      columns={columns}
      data={data}
      enableColumnReordering
      enableRowPinning
      enableRowSelection
      rowKey="id"
    />
  ),
};

const initialColumnOrder: AdvancedTableColumnOrderState = ['firstName', 'dateOfBirth', 'status', 'email', 'id'];

/**
 * Controlled: the parent owns column order via the `columnOrder` /
 * `onColumnOrderChange` pair.
 */
export const Controlled: Story = {
  render: () => {
    const [columnOrder, setColumnOrder] = useState<AdvancedTableColumnOrderState>(initialColumnOrder);

    return (
      <>
        <p className="pb-2 typography-body-8">Parent owns column order — {columnOrder.join(', ')}</p>
        <AdvancedTable
          data={data}
          columns={columns}
          caption="Controlled column order"
          enableColumnReordering
          columnOrder={columnOrder}
          onColumnOrderChange={setColumnOrder}
        />
      </>
    );
  },
};

const groupedReorderData = [
  { s: 'S1', a: 'A1', b: 'B1', c: 'C1', d: 'D1' },
  { s: 'S2', a: 'A2', b: 'B2', c: 'C2', d: 'D2' },
];
const groupedReorderColumns: AdvancedTableColumn<(typeof groupedReorderData)[number]>[] = [
  {
    key: 'G',
    title: 'Group G',
    columns: [
      { key: 'a', title: 'A', width: 140 },
      { key: 'b', title: 'B', width: 140 },
    ],
  },
  {
    key: 'H',
    title: 'Group H',
    columns: [
      { key: 'c', title: 'C', width: 140 },
      { key: 'd', title: 'D', width: 140 },
    ],
  },
];
const mixedGroupedReorderColumns: AdvancedTableColumn<(typeof groupedReorderData)[number]>[] = [
  { key: 's', title: 'Standalone S', width: 160 },
  ...groupedReorderColumns,
];
const mixedGroupedInitialOrder = ['s', 'a', 'b', 'c', 'd'];
const interleavedGroupedInitialOrder = ['a', 'c', 'b', 'd'];
const proposedLayouts = {
  initial: [groupedReorderColumns[0], groupedReorderColumns[1], mixedGroupedReorderColumns[0]],
  hFirst: [groupedReorderColumns[1], groupedReorderColumns[0], mixedGroupedReorderColumns[0]],
  sBetween: [groupedReorderColumns[0], mixedGroupedReorderColumns[0], groupedReorderColumns[1]],
};

function GroupedColumnReorderingExample() {
  const [mixedOrder, setMixedOrder] = useState<AdvancedTableColumnOrderState>(mixedGroupedInitialOrder);
  const [interleavedOrder, setInterleavedOrder] =
    useState<AdvancedTableColumnOrderState>(interleavedGroupedInitialOrder);
  const [proposedLayout, setProposedLayout] = useState<keyof typeof proposedLayouts>('initial');
  const proposedColumns = proposedLayouts[proposedLayout];

  return (
    <div className="max-w-[900px] space-y-8">
      <div className="space-y-3">
        <h2 className="typography-body-7">Grouped column reordering — design review (R4)</h2>
        <p className="typography-body-9">
          The design decision is pending. The top two examples show the existing component and its known issues. The
          bottom example illustrates a whole-group-only proposal; it is not an implemented or approved fix.
        </p>
      </div>
      <section aria-label="Current reordering behaviour" className="space-y-6">
        <h3 className="typography-body-7">Current behaviour — existing component</h3>
        <section aria-label="Standalone and grouped columns" className="space-y-3">
          <h4 className="typography-body-8">Standalone column omitted when moving a group</h4>
          <p className="typography-body-9">
            Open Group H&apos;s column menu and choose Move left. The callback currently omits s, so Standalone S moves
            to the far right instead of staying first. Standalone S also has no reorder controls.
          </p>
          <Button look="faint" onClick={() => setMixedOrder(mixedGroupedInitialOrder)}>
            Reset standalone example
          </Button>
          <AdvancedTable
            bordered
            caption="Standalone and grouped columns"
            columnOrder={mixedOrder}
            columns={mixedGroupedReorderColumns}
            data={groupedReorderData}
            enableColumnReordering
            enablePagination={false}
            onColumnOrderChange={setMixedOrder}
          />
          <p aria-live="polite" className="typography-body-9">
            Column order: {mixedOrder.join(', ')}
          </p>
        </section>
        <section aria-label="Interleaved grouped columns" className="space-y-3">
          <h4 className="typography-body-8">Split headings from a supplied column order</h4>
          <p className="typography-body-9">
            Supplying columnOrder as a, c, b, d splits each group heading into two parts. This is currently accepted
            through the prop; individual grouped columns do not have their own reorder controls.
          </p>
          <p className="typography-body-9">
            Open the first Group G column menu and choose Move right. The callback emits eight IDs for four leaf
            columns. Reset and try Move left in the same menu to see an action that does not move the group. Both are
            existing bugs, not intended behaviour.
          </p>
          <Button look="faint" onClick={() => setInterleavedOrder(interleavedGroupedInitialOrder)}>
            Reset interleaved example
          </Button>
          <AdvancedTable
            bordered
            caption="Interleaved grouped columns"
            columnOrder={interleavedOrder}
            columns={groupedReorderColumns}
            data={groupedReorderData}
            enableColumnReordering
            enablePagination={false}
            onColumnOrderChange={setInterleavedOrder}
          />
          <p aria-live="polite" className="typography-body-9">
            Column order: {interleavedOrder.join(', ')}
          </p>
        </section>
      </section>
      <section
        aria-label="Proposed whole-group reordering"
        className="space-y-3 border-t border-border-muted-soft pt-6"
      >
        <h3 className="typography-body-7">Proposal — whole groups only (not implemented)</h3>
        <p className="typography-body-9">
          Group G moves A and B together; Group H moves C and D together. Standalone S can move on its own. Child
          columns cannot move independently, so headings stay together rather than splitting across the table.
        </p>
        <p className="typography-body-9">
          This proposal allows abcds → cdabs, but not abcds → cabds. Whether to allow individual column moves and split
          headings is a separate design choice still to be decided.
        </p>
        <p className="typography-body-9">
          Preview only: these buttons switch between predefined column layouts in this story. The table&apos;s built-in
          reorder controls are disabled below; the current component behaviour above is unchanged.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button look="faint" onClick={() => setProposedLayout('hFirst')}>
            Preview H before G
          </Button>
          <Button look="faint" onClick={() => setProposedLayout('sBetween')}>
            Preview S between G and H
          </Button>
          <Button look="faint" onClick={() => setProposedLayout('initial')}>
            Reset proposed order
          </Button>
        </div>
        <AdvancedTable
          bordered
          caption="Proposed whole-group-only reordering preview"
          columns={proposedColumns}
          data={groupedReorderData}
          enableColumnReordering={false}
          enablePagination={false}
        />
        <p aria-live="polite" className="typography-body-9">
          Preview column order:{' '}
          {proposedColumns
            .flatMap(column => ('columns' in column ? column.columns.map(child => child.key) : column.key))
            .join(', ')}
        </p>
      </section>
    </div>
  );
}

/**
 * > Temporary R4 design review: current component behaviour appears first, including split headings and known reorder bugs.
 * > The bottom preview illustrates whole-group-only movement with story-local presets, not an implemented fix.
 * > Whole-group versus individual-column movement and split headings remain awaiting a design decision.
 */
export const TemporaryGroupedColumnReordering: Story = {
  name: 'Temporary: Grouped Column Reordering',
  render: () => <GroupedColumnReorderingExample />,
};
