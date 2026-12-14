import { type Meta, StoryFn, type StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { AdvancedTable } from './advanced-table.component.js';
import { type AdvancedTableColumn, type AdvancedTableExpandedState } from './advanced-table.types.js';
import { type AdvancedPerson, makePersonData, personColumns } from './story-utils/index.js';

const treeData = makePersonData(20, 2);
const controlledTreeData = makePersonData(20, 4, 2);

type ExpansionConflictRow = {
  id: string;
  label: string;
  notes: string;
  subRows?: ExpansionConflictRow[];
};

const expansionConflictColumns: AdvancedTableColumn<ExpansionConflictRow>[] = [
  { key: 'label', title: 'Row', width: 320 },
  { key: 'notes', title: 'Configuration', width: 440 },
];

const expansionConflictData: ExpansionConflictRow[] = [
  {
    id: 'parent',
    label: 'Parent with children',
    notes: 'Non-empty subRows and the same detail-panel renderer as every other row.',
    subRows: [{ id: 'child', label: 'Child row', notes: 'A nested leaf; expand it to see its own detail panel.' }],
  },
  {
    id: 'standalone',
    label: 'Standalone leaf',
    notes: 'No subRows; its detail panel renders normally as a comparison.',
  },
];

const meta: Meta<typeof AdvancedTable> = {
  title: 'Components/Advanced Table/Expanding',
  component: AdvancedTable,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Any row whose data includes a `subRows` array gets an expand control (no flag required).
 * Depth is communicated with indentation on the same column as the expand control.
 */
export const Default: Story = {
  render: () => <AdvancedTable caption="People" columns={personColumns} data={treeData} rowKey="id" />,
};

/**
 * `renderDetailPanel` renders arbitrary content beneath an expanded row, as a
 * full-width cell inside a valid table row. The prop passes the row data into the component.
 */
export const WithDetailPanel: Story = {
  render: () => {
    const flatData = makePersonData(8);
    return (
      <AdvancedTable
        caption="People"
        columns={personColumns}
        data={flatData}
        renderDetailPanel={(person: AdvancedPerson) => (
          <div>
            <p>You can access the data available to the related row:</p>
            <pre>{JSON.stringify(person, null, 2)}</pre>
          </div>
        )}
        rowKey="id"
      />
    );
  },
};

/**
 * > Temporary review fixture: `renderDetailPanel` and non-empty `subRows` on the same parent row.
 * > Both top-level rows start expanded. The parent shows its child instead of its detail panel;
 * > the standalone leaf shows its detail panel using the exact same renderer.
 * > Collapse/re-expand either row, or expand the child to inspect a detail panel inside the tree.
 */
export const TemporaryDetailPanelWithSubRows: Story = {
  name: 'Temporary: Detail Panel With SubRows',
  render: () => (
    <div className="max-w-[1000px]">
      <p className="pb-2 typography-body-9">
        The same detail-panel renderer is provided for every row. Both top-level rows start expanded: the parent
        displays its child row, but its own detail panel is missing. The standalone leaf displays its panel normally.
        Collapse and re-expand the rows to compare; the child can also expand to show its own panel.
      </p>
      <AdvancedTable
        caption="Temporary: detail panels with nested rows"
        columns={expansionConflictColumns}
        data={expansionConflictData}
        defaultExpanded={['parent', 'standalone']}
        renderDetailPanel={(row: ExpansionConflictRow) => (
          <div className="border border-border-primary bg-surface-muted-pale p-3">
            <p className="typography-body-8">Detail panel for: {row.label}</p>
          </div>
        )}
        rowKey="id"
        showCaption
      />
    </div>
  ),
};

/**
 * `getRowCanExpand` restricts which rows offer expansion. Be wary when using this function, as it can hide what rows have nested data.
 */
export const RestrictedExpansion: Story = {
  render: () => {
    const flatData = makePersonData(8);
    return (
      <AdvancedTable
        caption="Only odd-age rows can expand"
        columns={personColumns}
        data={flatData}
        getRowCanExpand={(person: AdvancedPerson) => (person.age ?? 0) % 2 === 1}
        renderDetailPanel={(person: AdvancedPerson) => <p className="typography-body-9">Status: {person.status}</p>}
        rowKey="id"
      />
    );
  },
};

/**
 * Controlled: the parent owns expansion state via the `expanded` /
 * `onExpandedChange` pair. `expanded` also accepts `true` to expand every row.
 */
export const Controlled: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [expanded, setExpanded] = useState<AdvancedTableExpandedState>([]);

    let expandedSummary = 'none';
    if (expanded === true) {
      expandedSummary = 'all rows';
    } else if (expanded.length) {
      expandedSummary = expanded.join(', ');
    }

    return (
      <>
        <p className="pb-2 typography-body-8">Parent owns expansion. Expanded row IDs: {expandedSummary}</p>
        <AdvancedTable
          caption="Controlled expansion"
          columns={personColumns}
          data={controlledTreeData}
          expanded={expanded}
          onExpandedChange={setExpanded}
          rowKey="id"
        />
      </>
    );
  },
};
