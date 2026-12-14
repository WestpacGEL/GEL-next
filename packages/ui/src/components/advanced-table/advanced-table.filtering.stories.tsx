import { type Meta, StoryFn, type StoryObj } from '@storybook/react-vite';
import { useMemo, useState } from 'react';

import { Button } from '../button/index.js';

import { AdvancedTable } from './advanced-table.component.js';
import { type AdvancedTableColumn, type AdvancedTableColumnFiltersState } from './advanced-table.types.js';
import { type AdvancedPerson, makePersonData, personColumns } from './story-utils/index.js';

const data = makePersonData(25);

const columns = personColumns;

const meta: Meta<typeof AdvancedTable> = {
  title: 'Components/Advanced Table/Column Menu/Filtering',
  component: AdvancedTable,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * `enableColumnFilter` adds a menu to every column header with a filter input
 * that narrows visible rows as you type.
 */
export const Default: Story = {
  render: () => <AdvancedTable caption="People" columns={columns} data={data} enableColumnFilter />,
};

/** Applies each active column filter as a case-insensitive substring match — the same
 * default comparator the table itself uses — but against the parent's own copy of `data`. */
function applyColumnFilters(rows: AdvancedPerson[], filters: AdvancedTableColumnFiltersState): AdvancedPerson[] {
  return filters.reduce((filteredRows, filter) => {
    const needle = filter.value.trim().toLowerCase();
    if (!needle) return filteredRows;
    return filteredRows.filter(row => {
      const value = row[filter.id as keyof AdvancedPerson] as string | number | undefined;
      return String(value ?? '')
        .toLowerCase()
        .includes(needle);
    });
  }, rows);
}

/**
 * Controlled + manual: the parent owns filter state via the `columnFilters` /
 * `onColumnFiltersChange` triple AND performs the actual filtering itself
 * (`manualFiltering`), passing back only the matching rows. Useful when
 * filtering needs custom logic or happens server-side.
 */
export const Controlled: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [columnFilters, setColumnFilters] = useState<AdvancedTableColumnFiltersState>([]);
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const filteredData = useMemo(() => applyColumnFilters(data, columnFilters), [columnFilters]);

    return (
      <>
        <p className="pb-2 typography-body-8">
          Parent owns filtering — {filteredData.length} of {data.length} rows shown. Active filters:{' '}
          {columnFilters.length ? columnFilters.map(f => `${f.id}="${f.value}"`).join(', ') : 'none'}
        </p>
        <AdvancedTable
          caption="Controlled filtering (filtered in the parent)"
          columnFilters={columnFilters}
          columns={columns}
          data={filteredData}
          enableColumnFilter
          manualFiltering
          onColumnFiltersChange={setColumnFilters}
        />
      </>
    );
  },
};

const scalarFilteringData = [
  { name: 'Item A', score: 2, enabled: true },
  { name: 'Item B', score: 25, enabled: false },
  { name: 'Item C', score: 30, enabled: true },
  { name: 'Item D', score: 40, enabled: false },
];

const scalarFilteringColumns: AdvancedTableColumn<(typeof scalarFilteringData)[number]>[] = [
  { key: 'name', title: 'Name', enableColumnFilter: true },
  { key: 'score', title: 'Score', enableColumnFilter: true },
  { key: 'enabled', title: 'Enabled', enableColumnFilter: true, render: value => String(value) },
];

function NumericBooleanFilteringExample() {
  const [columnFilters, setColumnFilters] = useState<AdvancedTableColumnFiltersState>([]);

  return (
    <div className="max-w-[800px] space-y-4">
      <ul className="list-disc space-y-2 pl-4 typography-body-9">
        <li>Score “30” should match Item C (30), but currently matches Item A (2).</li>
        <li>
          Enabled “true” should match Items A and C; “false” should match Items B and D. Neither currently matches.
        </li>
      </ul>
      <p className="typography-body-9">
        Each button replaces the active filter. You can also type these values in the column menus; Name filtering works
        as a comparison. Boolean values are rendered as text without changing the underlying data type.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setColumnFilters([{ id: 'score', value: '30' }])}>Score: 30</Button>
        <Button onClick={() => setColumnFilters([{ id: 'enabled', value: 'true' }])}>Enabled: true</Button>
        <Button onClick={() => setColumnFilters([{ id: 'enabled', value: 'false' }])}>Enabled: false</Button>
        <Button look="faint" onClick={() => setColumnFilters([])}>
          Clear filters
        </Button>
      </div>
      <p className="typography-body-9">
        Active filters: {columnFilters.map(filter => `${filter.id}="${filter.value}"`).join(', ') || 'none'}
      </p>
      <AdvancedTable
        caption="Column filtering"
        columnFilters={columnFilters}
        columns={scalarFilteringColumns}
        data={scalarFilteringData}
        enableColumnFilter
        enablePagination={false}
        onColumnFiltersChange={setColumnFilters}
        showCaption
      />
    </div>
  );
}

/**
 * > Temporary reproduction: text filter values do not match TanStack's automatic numeric/boolean filter contracts.
 * > Score “30” is treated as range 0–3, while “true” and “false” are compared strictly against booleans.
 * > Use the preset buttons or column menus. Clear filters to inspect all four source rows.
 */
export const TemporaryNumericBooleanFiltering: Story = {
  name: 'Temporary: Numeric/Boolean Column Filtering',
  render: () => <NumericBooleanFilteringExample />,
};
