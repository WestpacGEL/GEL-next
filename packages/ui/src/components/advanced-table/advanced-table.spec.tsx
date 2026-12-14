import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectTypeOf } from 'vitest';

import { AdvancedTable } from './advanced-table.component.js';
import { AdvancedTableColumn, AdvancedTableProps } from './advanced-table.types.js';

type TestData = { name: string; age: number };

const testColumns: AdvancedTableColumn<TestData>[] = [
  {
    key: 'name',
    title: 'Name',
    enableSorting: true,
    enableColumnFilter: true,
    enablePinning: true,
    enableGrouping: true,
  },
  {
    key: 'age',
    title: 'Age',
    enableSorting: true,
    enableColumnFilter: true,
    enablePinning: true,
    enableGrouping: true,
  },
];

const testData: TestData[] = [
  { name: 'John', age: 30 },
  { name: 'Jane', age: 25 },
  { name: 'Bob', age: 40 },
];

const groupedColumns: AdvancedTableColumn<TestData>[] = [
  {
    key: 'group',
    title: 'Group',
    columns: [
      { key: 'name', title: 'Name', enableSorting: true },
      { key: 'age', title: 'Age', enableSorting: true },
    ],
  },
];

describe('AdvancedTable', () => {
  describe('rendering', () => {
    it('renders column headers and one row per data item from data + columns', () => {
      render(<AdvancedTable columns={testColumns} data={testData} />);
      expect(screen.getByRole('table')).toBeInTheDocument();
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Age')).toBeInTheDocument();
      expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(4);
    });

    it('renders cell values resolved from each column key', () => {
      render(<AdvancedTable columns={testColumns} data={testData} />);
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Jane')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
      expect(screen.getByText('30')).toBeInTheDocument();
    });

    it.each([
      { column: { key: 'a.b' as const, title: 'Value' }, expected: 'Literal value' },
      { column: { key: 0 as const, title: 'Value' }, expected: 'Zero value' },
      { column: { key: 1 as const, title: 'Value' }, expected: 'One value' },
    ])('reads the literal column key $column.key', ({ column, expected }) => {
      const data = [{ 'a.b': 'Literal value', a: { b: 'Nested value' }, 0: 'Zero value', 1: 'One value' }];
      render(<AdvancedTable columns={[column]} data={data} />);
      expect(screen.getByRole('cell')).toHaveTextContent(expected);
    });

    it('renders custom cell content via a column render(value, row) function', () => {
      const columns: AdvancedTableColumn<TestData>[] = [
        { key: 'name', title: 'Name', render: value => <span>NAME:{value}</span> },
        { key: 'age', title: 'Age' },
      ];
      render(<AdvancedTable columns={columns} data={testData} />);
      expect(screen.getByText('NAME:John')).toBeInTheDocument();
    });

    describe('caption', () => {
      it('exposes an accessible name (caption) for the table', () => {
        render(<AdvancedTable caption="People" columns={testColumns} data={testData} />);
        expect(screen.getByRole('table', { name: 'People' })).toBeInTheDocument();
      });

      it('hides the caption visually by default while keeping it accessible', () => {
        render(<AdvancedTable caption="People" columns={testColumns} data={testData} />);
        expect(screen.getByText('People').closest('caption')).toHaveClass('sr-only');
      });

      it('shows the caption visually when showCaption is true', () => {
        render(<AdvancedTable caption="People" columns={testColumns} data={testData} showCaption />);
        expect(screen.getByText('People').closest('caption')).not.toHaveClass('sr-only');
      });

      it('labels the table via aria-labelledby when provided, without a caption', () => {
        render(
          <>
            <h2 id="people-heading">People</h2>
            <AdvancedTable aria-labelledby="people-heading" columns={testColumns} data={testData} />
          </>,
        );
        expect(screen.getByRole('table', { name: 'People' })).toBeInTheDocument();
      });
    });

    it('renders two tables on one page without duplicate DOM ids', () => {
      const { container } = render(
        <>
          <AdvancedTable columns={testColumns} data={testData} />
          <AdvancedTable columns={testColumns} data={testData} />
        </>,
      );
      const tables = container.querySelectorAll('table');
      expect(tables).toHaveLength(2);
      expect(tables[0].id).toBeTruthy();
      expect(tables[0].id).not.toBe(tables[1].id);
    });
  });

  describe('column identity', () => {
    it('independently resizes and reorders repeated fields with unique DOM identities', async () => {
      const user = userEvent.setup();
      const onColumnSizingChange = vi.fn();
      const onColumnOrderChange = vi.fn();
      const columns: AdvancedTableColumn<TestData>[] = [
        { id: 'raw-name', key: 'name', title: 'Raw', width: 180 },
        {
          id: 'formatted-name',
          key: 'name',
          title: 'Formatted',
          width: 260,
          render: (value, row) => {
            expectTypeOf(value).toEqualTypeOf<string>();
            expectTypeOf(row).toEqualTypeOf<TestData>();
            return <strong>Value: {value}</strong>;
          },
        },
        { key: 'age', title: 'Age', width: 140 },
      ];
      const { container } = render(
        <AdvancedTable
          columns={columns}
          data={testData}
          enableColumnReordering
          enableColumnResizing
          fillContainer={false}
          onColumnOrderChange={onColumnOrderChange}
          onColumnSizingChange={onColumnSizingChange}
        />,
      );
      const domIds = Array.from(container.querySelectorAll('[id]'), element => element.id);
      expect(new Set(domIds).size).toBe(domIds.length);
      expect(screen.getByRole('button', { name: 'Raw column menu' })).toHaveAccessibleName('Raw column menu');
      expect(screen.getByRole('button', { name: 'Formatted column menu' })).toHaveAccessibleName(
        'Formatted column menu',
      );

      fireEvent.keyDown(screen.getByRole('slider', { name: 'Resize Raw column' }), { key: 'ArrowRight' });
      expect(onColumnSizingChange).toHaveBeenLastCalledWith({ 'raw-name': 190 });
      expect(screen.getByRole('slider', { name: 'Resize Raw column' })).toHaveAttribute('aria-valuenow', '190');
      expect(screen.getByRole('slider', { name: 'Resize Formatted column' })).toHaveAttribute('aria-valuenow', '260');
      expect(Array.from(container.querySelectorAll('col'), col => col.style.width)).toEqual([
        '190px',
        '260px',
        '140px',
      ]);

      await user.click(screen.getByRole('button', { name: 'Formatted column menu' }));
      await user.click(await screen.findByRole('menuitem', { name: 'Move right' }));
      expect(onColumnOrderChange).toHaveBeenLastCalledWith(['raw-name', 'age', 'formatted-name']);
      expect(
        screen.getAllByRole('columnheader').map(header => header.querySelector('[id$="-label"]')?.textContent),
      ).toEqual(['Raw', 'Age', 'Formatted']);
      expect(
        within(screen.getAllByRole('row')[1])
          .getAllByRole('cell')
          .map(cell => cell.textContent),
      ).toEqual(['John', '30', 'Value: John']);
      expect(Array.from(container.querySelectorAll('col'), col => col.style.width)).toEqual([
        '190px',
        '140px',
        '260px',
      ]);
    });

    it('uses explicit IDs for sorting, filtering, pinning and grouping while reading the accessor field', async () => {
      const user = userEvent.setup();
      const columns: AdvancedTableColumn<TestData>[] = [
        {
          id: 'display-name',
          key: 'name',
          title: 'Name',
          enableColumnFilter: true,
          enableGrouping: true,
          enablePinning: true,
          enableSorting: true,
        },
        { key: 'age', title: 'Age' },
      ];
      const onSortingChange = vi.fn();
      const onColumnFiltersChange = vi.fn();
      const onColumnPinningChange = vi.fn();
      const onGroupingChange = vi.fn();
      render(
        <AdvancedTable
          columns={columns}
          data={testData}
          enableColumnFilter
          enableColumnPinning
          enableGrouping
          enableSorting
          onColumnFiltersChange={onColumnFiltersChange}
          onColumnPinningChange={onColumnPinningChange}
          onGroupingChange={onGroupingChange}
          onSortingChange={onSortingChange}
        />,
      );
      await user.click(screen.getByRole('button', { name: 'Name sort' }));
      expect(onSortingChange).toHaveBeenLastCalledWith([{ id: 'display-name', desc: false }]);
      expect(screen.getAllByRole('row')[1]).toHaveTextContent('Bob');

      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      await user.type(await screen.findByRole('textbox', { name: 'Filter' }), 'Jane');
      await waitFor(() =>
        expect(onColumnFiltersChange).toHaveBeenLastCalledWith([{ id: 'display-name', value: 'Jane' }]),
      );
      expect(screen.queryByText('John')).not.toBeInTheDocument();
      expect(screen.getByText('Jane')).toBeInTheDocument();
      await user.click(screen.getByRole('menuitem', { name: 'Pin left' }));
      expect(onColumnPinningChange).toHaveBeenLastCalledWith({ left: ['display-name'], right: [] });
      await user.keyboard('{Escape}');
      expect(screen.getAllByRole('columnheader')[0]).toHaveStyle({ position: 'sticky' });

      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      await user.click(await screen.findByRole('menuitem', { name: 'Group by Name' }));
      expect(onGroupingChange).toHaveBeenLastCalledWith(['display-name']);
      expect(screen.getByText(/Name: Jane \(1 row\)/, { selector: 'div' })).toBeInTheDocument();
    });

    it('allows repeated fields across groups and keys matching group or utility IDs when explicit IDs are unique', () => {
      const data = [{ 'select-column': 'Literal field', 0: 42 }];
      const columns: AdvancedTableColumn<(typeof data)[number]>[] = [
        {
          key: 'select-field',
          title: 'Group',
          columns: [{ id: 'raw', key: 'select-column', title: 'Raw' }],
        },
        {
          key: '0',
          title: 'Numbers',
          columns: [
            { id: 'formatted', key: 'select-column', title: 'Formatted', render: value => `Value: ${value}` },
            { id: 'number', key: 0, title: 'Number', render: value => value.toFixed(1) },
          ],
        },
      ];
      render(<AdvancedTable columns={columns} data={data} />);
      expect(screen.getAllByRole('cell').map(cell => cell.textContent)).toEqual([
        'Literal field',
        'Value: Literal field',
        '42.0',
      ]);
    });

    it.each<{ description: string; columns: AdvancedTableColumn<TestData>[]; error: string }>([
      {
        description: 'duplicate implicit leaf IDs',
        columns: [
          { key: 'name', title: 'Raw' },
          { key: 'name', title: 'Formatted' },
        ],
        error: 'duplicate column ID "name"',
      },
      {
        description: 'explicit IDs colliding with a fallback key',
        columns: [
          { id: 'age', key: 'name', title: 'Name' },
          { key: 'age', title: 'Age' },
        ],
        error: 'duplicate column ID "age"',
      },
      {
        description: 'duplicate IDs across nested branches',
        columns: [
          { key: 'g', title: 'G', columns: [{ id: 'shared', key: 'name', title: 'Raw' }] },
          { key: 'h', title: 'H', columns: [{ id: 'shared', key: 'name', title: 'Formatted' }] },
        ],
        error: 'duplicate column ID "shared"',
      },
      {
        description: 'group/leaf ID collisions',
        columns: [{ key: 'name', title: 'Group', columns: [{ key: 'name', title: 'Name' }] }],
        error: 'duplicate column ID "name"',
      },
      {
        description: 'duplicate group IDs',
        columns: [
          { key: 'g', title: 'G', columns: [] },
          { key: 'g', title: 'Other G', columns: [] },
        ],
        error: 'duplicate column ID "g"',
      },
      {
        description: 'the reserved selection ID on a leaf',
        columns: [{ id: 'select-column', key: 'name', title: 'Name' }],
        error: 'column ID "select-column" is reserved',
      },
      {
        description: 'the reserved pin ID on a group',
        columns: [{ key: 'pin-column', title: 'Group', columns: [] }],
        error: 'column ID "pin-column" is reserved',
      },
      {
        description: 'empty leaf IDs',
        columns: [{ id: '', key: 'name', title: 'Name' }],
        error: 'column IDs must not be empty',
      },
      {
        description: 'whitespace-only leaf IDs',
        columns: [{ id: '  ', key: 'name', title: 'Name' }],
        error: 'column IDs must not be empty',
      },
      {
        description: 'empty group IDs',
        columns: [{ key: '', title: 'Group', columns: [] }],
        error: 'column IDs must not be empty',
      },
    ])('rejects $description with an actionable error', ({ columns, error }) => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      try {
        expect(() => render(<AdvancedTable columns={columns} data={testData} />)).toThrow(`AdvancedTable: ${error}.`);
      } finally {
        consoleError.mockRestore();
      }
    });
  });

  describe('data (controlled / uncontrolled)', () => {
    it('re-renders rows when a controlled data prop changes', () => {
      const { rerender } = render(<AdvancedTable columns={testColumns} data={testData} />);
      expect(screen.getByText('John')).toBeInTheDocument();

      rerender(<AdvancedTable columns={testColumns} data={[{ name: 'Alice', age: 28 }]} />);
      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.queryByText('John')).not.toBeInTheDocument();
    });

    it('renders rows from defaultData when uncontrolled', () => {
      render(<AdvancedTable columns={testColumns} defaultData={testData} />);
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Jane')).toBeInTheDocument();
    });
  });

  describe('sorting', () => {
    // Names in body order, read from the first cell of each tbody row.
    const bodyOrder = () => {
      const tbody = screen.getByRole('table').querySelector('tbody') as HTMLElement;
      return within(tbody)
        .getAllByRole('row')
        .map(row => within(row).getAllByRole('cell')[0].textContent);
    };
    // The Age column is the second header; it holds a single sort button.
    const ageSortButton = () => within(screen.getAllByRole('columnheader')[1]).getByRole('button');

    it('does not render sort controls when sorting is not enabled', () => {
      render(<AdvancedTable columns={testColumns} data={testData} />);
      // Scope to the table: pagination (on by default) renders its own controls.
      expect(within(screen.getByRole('table')).queryAllByRole('button')).toHaveLength(0);
      expect(screen.getAllByRole('columnheader')[0]).not.toHaveAttribute('aria-sort');
    });

    it('a column cannot enable sorting on its own when the table flag is off', () => {
      const columns: AdvancedTableColumn<TestData>[] = [
        { key: 'name', title: 'Name' },
        { key: 'age', title: 'Age', enableSorting: true },
      ];
      render(<AdvancedTable columns={columns} data={testData} />);
      expect(within(screen.getByRole('table')).queryAllByRole('button')).toHaveLength(0);
      expect(screen.getAllByRole('columnheader')[1]).not.toHaveAttribute('aria-sort');
      // Order stays as provided.
      expect(bodyOrder()).toEqual(['John', 'Jane', 'Bob']);
    });

    it('a column opts in to sorting with its own enableSorting: true', () => {
      const columns: AdvancedTableColumn<TestData>[] = [
        { key: 'name', title: 'Name', enableSorting: true },
        { key: 'age', title: 'Age' },
      ];
      render(<AdvancedTable columns={columns} data={testData} enableSorting />);
      expect(within(screen.getAllByRole('columnheader')[0]).getByRole('button')).toBeInTheDocument();
      expect(screen.getAllByRole('columnheader')[1]).not.toHaveAttribute('aria-sort');
    });

    it('clicking a header cycles ascending, descending, then unsorted, reordering visible rows', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableSorting />);
      expect(bodyOrder()).toEqual(['John', 'Jane', 'Bob']);

      await user.click(ageSortButton()); // ascending: 25, 30, 40
      expect(bodyOrder()).toEqual(['Jane', 'John', 'Bob']);

      await user.click(ageSortButton()); // descending: 40, 30, 25
      expect(bodyOrder()).toEqual(['Bob', 'John', 'Jane']);

      await user.click(ageSortButton()); // cleared: original order
      expect(bodyOrder()).toEqual(['John', 'Jane', 'Bob']);
    });

    it('exposes the current sort via aria-sort on the sorted column header', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableSorting />);
      const ageHeader = () => screen.getAllByRole('columnheader')[1];
      // Sortable but unsorted headers report "none".
      expect(ageHeader()).toHaveAttribute('aria-sort', 'none');

      await user.click(ageSortButton());
      expect(ageHeader()).toHaveAttribute('aria-sort', 'ascending');

      await user.click(ageSortButton());
      expect(ageHeader()).toHaveAttribute('aria-sort', 'descending');
    });

    it('announces sort changes via a live region', async () => {
      const user = userEvent.setup();
      const { container } = render(<AdvancedTable columns={testColumns} data={testData} enableSorting />);
      const liveRegion = container.querySelector('[aria-live="polite"]');
      expect(liveRegion).toBeInTheDocument();

      await user.click(ageSortButton());
      expect(liveRegion).toHaveTextContent('Age sorted ascending');

      await user.click(ageSortButton());
      expect(liveRegion).toHaveTextContent('Age sorted descending');

      await user.click(ageSortButton());
      expect(liveRegion).toHaveTextContent('Sorting cleared.');
    });

    it('announces the column title (not the raw key) when a grouped column is sorted', async () => {
      const user = userEvent.setup();
      const { container } = render(<AdvancedTable columns={groupedColumns} data={testData} enableSorting />);
      const liveRegion = container.querySelector('[aria-live="polite"]');

      // "Age" is a leaf nested under the "Group" header; its title must resolve.
      await user.click(screen.getByRole('button', { name: /Age/ }));
      expect(liveRegion).toHaveTextContent('Age sorted ascending');
    });

    it('sorting is operable with the keyboard alone', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableSorting />);

      await user.tab(); // Name sort button
      await user.tab(); // Age sort button
      expect(ageSortButton()).toHaveFocus();

      await user.keyboard('{Enter}'); // ascending
      expect(bodyOrder()).toEqual(['Jane', 'John', 'Bob']);

      await user.keyboard(' '); // Space -> descending
      expect(bodyOrder()).toEqual(['Bob', 'John', 'Jane']);
    });

    it('sorts a single column only: shift-clicking another header replaces the sort rather than adding a key', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableSorting />);
      const headers = () => screen.getAllByRole('columnheader');
      const nameSortButton = () => within(headers()[0]).getByRole('button');

      await user.click(ageSortButton()); // age ascending
      expect(headers()[1]).toHaveAttribute('aria-sort', 'ascending');

      // Shift+click a second column — single-sort replaces, it does not accumulate.
      await user.keyboard('{Shift>}');
      await user.click(nameSortButton());
      await user.keyboard('{/Shift}');

      expect(headers()[0]).toHaveAttribute('aria-sort', 'ascending'); // name now sorted
      expect(headers()[1]).toHaveAttribute('aria-sort', 'none'); // age sort cleared
      expect(bodyOrder()).toEqual(['Bob', 'Jane', 'John']); // ordered by name only
    });

    it('controlled sorting: renders order from the sorting prop and emits onSortingChange without reordering on its own', async () => {
      const user = userEvent.setup();
      const onSortingChange = vi.fn();
      const { rerender } = render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          enableSorting
          onSortingChange={onSortingChange}
          sorting={[{ id: 'age', desc: false }]}
        />,
      );
      expect(bodyOrder()).toEqual(['Jane', 'John', 'Bob']);

      await user.click(ageSortButton());
      // Emits the next state but does not reorder itself while controlled.
      expect(onSortingChange).toHaveBeenCalledWith([{ id: 'age', desc: true }]);
      expect(bodyOrder()).toEqual(['Jane', 'John', 'Bob']);

      // Feeding the new state back updates the rendered order.
      rerender(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          enableSorting
          onSortingChange={onSortingChange}
          sorting={[{ id: 'age', desc: true }]}
        />,
      );
      expect(bodyOrder()).toEqual(['Bob', 'John', 'Jane']);
    });

    it('manual sorting: the table does not reorder rows itself, but still tracks and emits sort state', async () => {
      const user = userEvent.setup();
      const onSortingChange = vi.fn();
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          enableSorting
          manualSorting
          onSortingChange={onSortingChange}
          sorting={[{ id: 'age', desc: false }]}
        />,
      );
      expect(bodyOrder()).toEqual(['John', 'Jane', 'Bob']);
      // State is still reflected and changes are still emitted.
      expect(screen.getAllByRole('columnheader')[1]).toHaveAttribute('aria-sort', 'ascending');
      await user.click(ageSortButton());
      expect(onSortingChange).toHaveBeenCalledWith([{ id: 'age', desc: true }]);
      expect(bodyOrder()).toEqual(['John', 'Jane', 'Bob']);
    });

    it('uncontrolled sorting: defaultSorting sets the initial order', () => {
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          defaultSorting={[{ id: 'name', desc: false }]}
          enableSorting
        />,
      );
      expect(bodyOrder()).toEqual(['Bob', 'Jane', 'John']);
    });
  });

  describe('column filtering', () => {
    const openColumnMenu = async (user: ReturnType<typeof userEvent.setup>, columnName: string) => {
      await user.click(screen.getByRole('button', { name: `${columnName} column menu` }));
      return screen.findByRole('textbox');
    };

    it('does not render a column menu when filtering is disabled', () => {
      render(<AdvancedTable columns={testColumns} data={testData} />);
      expect(screen.queryByRole('button', { name: /column menu/i })).not.toBeInTheDocument();
    });

    it('a column cannot enable filtering on its own when the table flag is off', () => {
      const columns: AdvancedTableColumn<TestData>[] = [
        { key: 'name', title: 'Name' },
        { key: 'age', title: 'Age', enableColumnFilter: true },
      ];
      render(<AdvancedTable columns={columns} data={testData} />);
      expect(screen.queryByRole('button', { name: /column menu/i })).not.toBeInTheDocument();
    });

    it('a column opts in to filtering with its own enableColumnFilter: true', () => {
      const columns: AdvancedTableColumn<TestData>[] = [
        { key: 'name', title: 'Name', enableColumnFilter: true },
        { key: 'age', title: 'Age' },
      ];
      render(<AdvancedTable columns={columns} data={testData} enableColumnFilter />);
      expect(screen.getByRole('button', { name: 'Name column menu' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Age column menu' })).not.toBeInTheDocument();
    });

    it('filters visible rows as the user types in a column menu filter input', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnFilter />);

      const filterInput = await openColumnMenu(user, 'Name');
      await user.type(filterInput, 'Jane');

      await waitFor(() => {
        expect(screen.getByText('Jane')).toBeInTheDocument();
        expect(screen.queryByText('John')).not.toBeInTheDocument();
        expect(screen.queryByText('Bob')).not.toBeInTheDocument();
      });
    });

    it('announces the filter result count via a live region', async () => {
      const user = userEvent.setup();
      const { container } = render(<AdvancedTable columns={testColumns} data={testData} enableColumnFilter />);
      const liveRegion = container.querySelector('[aria-live="polite"]');
      expect(liveRegion).toBeInTheDocument();

      const filterInput = await openColumnMenu(user, 'Name');
      await user.type(filterInput, 'Jane');
      await waitFor(() => expect(liveRegion).toHaveTextContent('1 matching row.'));

      await user.clear(filterInput);
      await waitFor(() => expect(liveRegion).toHaveTextContent('Filter cleared.'));
    });

    it('shows the empty state when a filter matches no rows', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnFilter />);

      const filterInput = await openColumnMenu(user, 'Name');
      await user.type(filterInput, 'nonexistent');
      await user.keyboard('{Escape}');

      // Scope to the table: pagination (on by default) renders its own status region.
      await waitFor(() => {
        const status = within(screen.getByRole('table')).getByRole('status');
        expect(status).toHaveTextContent('No matching results');
        expect(status).toHaveTextContent('Try adjusting or clearing your filter.');
      });
    });

    it('controlled filters: emits onColumnFiltersChange and renders from the columnFilters prop', async () => {
      const onColumnFiltersChange = vi.fn();
      const { rerender } = render(
        <AdvancedTable
          columnFilters={[]}
          columns={testColumns}
          data={testData}
          enableColumnFilter
          onColumnFiltersChange={onColumnFiltersChange}
        />,
      );

      const filterInput = await openColumnMenu(userEvent.setup(), 'Name');
      fireEvent.change(filterInput, { target: { value: 'Jane' } });

      await waitFor(() => expect(onColumnFiltersChange).toHaveBeenCalledWith([{ id: 'name', value: 'Jane' }]));
      // Controlled: doesn't filter on its own until the prop is fed back.
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();

      rerender(
        <AdvancedTable
          columnFilters={[{ id: 'name', value: 'Jane' }]}
          columns={testColumns}
          data={testData}
          enableColumnFilter
          onColumnFiltersChange={onColumnFiltersChange}
        />,
      );
      expect(screen.queryByText('John')).not.toBeInTheDocument();
      expect(screen.getByText('Jane')).toBeInTheDocument();
    });

    it.each([false, true])(
      'an external reset discards pending filter text with replaced columns: %s',
      async replaceColumns => {
        const user = userEvent.setup();
        const onColumnFiltersChange = vi.fn();
        const { rerender } = render(
          <AdvancedTable
            columnFilters={[{ id: 'name', value: 'Jane' }]}
            columns={testColumns}
            data={testData}
            enableColumnFilter
            onColumnFiltersChange={onColumnFiltersChange}
          />,
        );

        const filterInput = await openColumnMenu(user, 'Name');
        await user.clear(filterInput);
        await user.type(filterInput, 'Bob');
        expect(onColumnFiltersChange).not.toHaveBeenCalled();

        rerender(
          <AdvancedTable
            columnFilters={[]}
            columns={replaceColumns ? testColumns.map(column => ({ ...column })) : testColumns}
            data={testData}
            enableColumnFilter
            onColumnFiltersChange={onColumnFiltersChange}
          />,
        );

        expect(filterInput).toHaveValue('');
        expect(screen.getByText('John')).toBeInTheDocument();
        expect(screen.getByText('Jane')).toBeInTheDocument();
        expect(screen.getByText('Bob')).toBeInTheDocument();
        // Neither the old debounce nor closing the menu may restore the discarded text.
        await new Promise(resolve => setTimeout(resolve, 400));
        await user.keyboard('{Escape}');
        expect(onColumnFiltersChange).not.toHaveBeenCalled();
      },
    );

    it.each(['debounce', 'menu close'])(
      'preserves pending filter text across replaced columns until %s',
      async commit => {
        const user = userEvent.setup();
        const onColumnFiltersChange = vi.fn();
        const { rerender } = render(
          <AdvancedTable
            columns={testColumns}
            data={testData}
            defaultColumnFilters={[{ id: 'name', value: 'Jane' }]}
            enableColumnFilter
            onColumnFiltersChange={onColumnFiltersChange}
          />,
        );

        const filterInput = await openColumnMenu(user, 'Name');
        await user.clear(filterInput);
        await user.type(filterInput, 'Bob');
        rerender(
          <AdvancedTable
            columns={testColumns.map(column => ({ ...column }))}
            data={testData}
            defaultColumnFilters={[{ id: 'name', value: 'Jane' }]}
            enableColumnFilter
            onColumnFiltersChange={onColumnFiltersChange}
          />,
        );

        expect(filterInput).toHaveValue('Bob');
        expect(onColumnFiltersChange).not.toHaveBeenCalled();
        expect(screen.getByText('Jane')).toBeInTheDocument();
        expect(screen.queryByText('Bob')).not.toBeInTheDocument();

        if (commit === 'menu close') await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.getByText('Bob')).toBeInTheDocument());
        expect(screen.queryByText('Jane')).not.toBeInTheDocument();
        expect(onColumnFiltersChange).toHaveBeenCalledWith([{ id: 'name', value: 'Bob' }]);
      },
    );

    it('provides a named clear-filter button that restores all rows', async () => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          defaultColumnFilters={[{ id: 'name', value: 'Jane' }]}
          enableColumnFilter
        />,
      );
      expect(screen.queryByText('John')).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      const filterInput = await screen.findByRole('textbox', { name: 'Filter' });
      await user.click(screen.getByRole('button', { name: 'Clear filter' }));
      expect(filterInput).toHaveValue('');
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Jane')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Clear filter' })).not.toBeInTheDocument();
    });

    it('manual filtering: the table does not filter rows itself, but still tracks and emits filter state', async () => {
      const onColumnFiltersChange = vi.fn();
      render(
        <AdvancedTable
          columnFilters={[{ id: 'name', value: 'Jane' }]}
          columns={testColumns}
          data={testData}
          enableColumnFilter
          manualFiltering
          onColumnFiltersChange={onColumnFiltersChange}
        />,
      );
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();

      const filterInput = await openColumnMenu(userEvent.setup(), 'Name');
      fireEvent.change(filterInput, { target: { value: 'Bob' } });
      await waitFor(() => expect(onColumnFiltersChange).toHaveBeenCalledWith([{ id: 'name', value: 'Bob' }]));
    });

    it('uncontrolled: defaultColumnFilters sets the initial filter', () => {
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          defaultColumnFilters={[{ id: 'name', value: 'Jane' }]}
          enableColumnFilter
        />,
      );
      expect(screen.getByText('Jane')).toBeInTheDocument();
      expect(screen.queryByText('John')).not.toBeInTheDocument();
      expect(screen.queryByText('Bob')).not.toBeInTheDocument();
    });
  });

  describe('column pinning', () => {
    const openColumnMenu = async (user: ReturnType<typeof userEvent.setup>, columnName: string) => {
      await user.click(screen.getByRole('button', { name: `${columnName} column menu` }));
      await screen.findByRole('menu');
    };

    const nameHeader = () => screen.getByText('Name').closest('th') as HTMLElement;

    it('pins a column to the left via the column menu', async () => {
      const user = userEvent.setup();
      const { container } = render(<AdvancedTable columns={testColumns} data={testData} enableColumnPinning />);
      const liveRegion = container.querySelector('[aria-live="polite"]');

      await openColumnMenu(user, 'Name');
      await user.click(screen.getByRole('menuitem', { name: 'Pin left' }));

      // A pinned header cell renders sticky, positioned at its pinned offset.
      expect(getComputedStyle(nameHeader()).position).toBe('sticky');
      expect(liveRegion).toHaveTextContent('Name pinned left.');
    });

    it('pins a column to the right via the column menu', async () => {
      const user = userEvent.setup();
      const { container } = render(<AdvancedTable columns={testColumns} data={testData} enableColumnPinning />);
      const liveRegion = container.querySelector('[aria-live="polite"]');

      await openColumnMenu(user, 'Name');
      await user.click(screen.getByRole('menuitem', { name: 'Pin right' }));

      expect(getComputedStyle(nameHeader()).position).toBe('sticky');
      expect(liveRegion).toHaveTextContent('Name pinned right.');
    });

    it('unpins a pinned column via the column menu', async () => {
      const user = userEvent.setup();
      const { container } = render(<AdvancedTable columns={testColumns} data={testData} enableColumnPinning />);
      const liveRegion = container.querySelector('[aria-live="polite"]');

      await openColumnMenu(user, 'Name');
      await user.click(screen.getByRole('menuitem', { name: 'Pin left' }));
      expect(getComputedStyle(nameHeader()).position).toBe('sticky');

      await openColumnMenu(user, 'Name');
      await user.click(screen.getByRole('menuitem', { name: 'Unpin left' }));

      expect(getComputedStyle(nameHeader()).position).not.toBe('sticky');
      expect(liveRegion).toHaveTextContent('Name unpinned.');
    });

    it('a column opts in to pinning with its own enablePinning: true', () => {
      const columns: AdvancedTableColumn<TestData>[] = [
        { key: 'name', title: 'Name', enablePinning: true },
        { key: 'age', title: 'Age' },
      ];
      render(<AdvancedTable columns={columns} data={testData} enableColumnPinning />);
      expect(screen.getByRole('button', { name: 'Name column menu' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Age column menu' })).not.toBeInTheDocument();
    });

    it('controlled pinning: renders from the columnPinning prop and emits onColumnPinningChange', async () => {
      const user = userEvent.setup();
      const onColumnPinningChange = vi.fn();
      const { rerender } = render(
        <AdvancedTable
          columnPinning={{ left: ['name'] }}
          columns={testColumns}
          data={testData}
          enableColumnPinning
          onColumnPinningChange={onColumnPinningChange}
        />,
      );
      // Reflects the controlled prop (name pinned left) without any interaction.
      expect(getComputedStyle(nameHeader()).position).toBe('sticky');

      await openColumnMenu(user, 'Name');
      await user.click(screen.getByRole('menuitem', { name: 'Unpin left' }));

      // Emits the next state but does not unpin itself while controlled.
      expect(onColumnPinningChange).toHaveBeenCalledWith({ left: [], right: [] });
      expect(getComputedStyle(nameHeader()).position).toBe('sticky');

      // Feeding the new state back updates the rendered pin.
      rerender(
        <AdvancedTable
          columnPinning={{ left: [] }}
          columns={testColumns}
          data={testData}
          enableColumnPinning
          onColumnPinningChange={onColumnPinningChange}
        />,
      );
      expect(getComputedStyle(nameHeader()).position).not.toBe('sticky');
    });

    describe('grouped column headings', () => {
      type HeaderData = TestData & { id: string; city: string };
      const data: HeaderData[] = [{ id: 'one', name: 'John', age: 30, city: 'Hobart' }];
      const columns: AdvancedTableColumn<HeaderData>[] = [
        { key: 'id', title: 'ID', width: 90, enablePinning: true },
        {
          key: 'details',
          title: 'Details',
          columns: [
            {
              key: 'person',
              title: 'Person',
              columns: [
                { key: 'name', title: 'Name', width: 180, enablePinning: true },
                { key: 'age', title: 'Age', width: 130, enablePinning: true },
              ],
            },
            { key: 'city', title: 'City', width: 210, enablePinning: true },
          ],
        },
      ];
      const props = {
        columns,
        data,
        enableColumnPinning: true,
        enableRowPinning: true,
        enableRowSelection: true,
        rowKey: 'id',
      } as const;

      it.each([
        {
          side: 'left',
          pinning: { left: ['id', 'name', 'age', 'city'] },
          outerOffset: 190,
          innerOffset: 190,
        },
        {
          side: 'right',
          pinning: { right: ['name', 'age', 'city', 'id'] },
          outerOffset: 90,
          innerOffset: 300,
        },
      ])(
        'aligns nested $side-pinned headings with their leaves after resizing',
        async ({ side, pinning, outerOffset, innerOffset }) => {
          const user = userEvent.setup();
          render(<AdvancedTable {...props} columnPinning={pinning} enableColumnResizing />);

          const outer = screen.getByRole('columnheader', { name: 'Details' });
          const inner = screen.getByRole('columnheader', { name: 'Person' });
          expect(outer).toHaveAttribute('colspan', '3');
          expect(inner).toHaveAttribute('colspan', '2');
          expect(outer).toHaveStyle({ position: 'sticky', [side]: `${outerOffset}px` });
          expect(inner).toHaveStyle({ position: 'sticky', [side]: `${innerOffset}px` });
          expect(screen.getByText(side === 'left' ? 'John' : 'Hobart').closest('td')).toHaveStyle({
            [side]: `${outerOffset}px`,
          });

          screen.getByRole('slider', { name: 'Resize ID column' }).focus();
          await user.keyboard('{ArrowRight}');

          expect(outer).toHaveStyle({ [side]: `${outerOffset + 10}px` });
          expect(inner).toHaveStyle({ [side]: `${innerOffset + 10}px` });
          expect(screen.getByText(side === 'left' ? 'John' : 'Hobart').closest('td')).toHaveStyle({
            [side]: `${outerOffset + 10}px`,
          });
        },
      );

      it('splits headings at pinning boundaries and merges them again when unpinned', () => {
        const { container, rerender } = render(
          <AdvancedTable {...props} columnPinning={{ left: ['id', 'name'], right: ['city'] }} />,
        );

        const outer = screen.getAllByRole('columnheader', { name: 'Details' });
        const inner = screen.getAllByRole('columnheader', { name: 'Person' });
        expect(outer).toHaveLength(3);
        expect(inner).toHaveLength(2);
        outer.forEach(header => expect(header).toHaveAttribute('colspan', '1'));
        inner.forEach(header => expect(header).toHaveAttribute('colspan', '1'));
        expect(outer[0]).toHaveStyle({ position: 'sticky', left: '190px' });
        expect(inner[0]).toHaveStyle({ position: 'sticky', left: '190px' });
        expect(outer[1]).not.toHaveStyle({ position: 'sticky' });
        expect(inner[1]).not.toHaveStyle({ position: 'sticky' });
        expect(outer[2]).toHaveStyle({ position: 'sticky', right: '0px' });

        const headerRows = within(screen.getByRole('table').querySelector('thead') as HTMLElement).getAllByRole('row');
        headerRows.forEach(row => {
          const headers = within(row).getAllByRole<HTMLTableCellElement>('columnheader');
          expect(headers.reduce((span, header) => span + header.colSpan, 0)).toBe(6);
        });
        const ids = Array.from(container.querySelectorAll('[id]'), element => element.id);
        expect(new Set(ids).size).toBe(ids.length);

        rerender(<AdvancedTable {...props} columnPinning={{}} />);
        const mergedOuter = screen.getByRole('columnheader', { name: 'Details' });
        const mergedInner = screen.getByRole('columnheader', { name: 'Person' });
        expect(mergedOuter).toHaveAttribute('colspan', '3');
        expect(mergedInner).toHaveAttribute('colspan', '2');
        expect(mergedOuter).not.toHaveStyle({ position: 'sticky' });
        expect(mergedInner).not.toHaveStyle({ position: 'sticky' });
      });
    });
  });

  describe('grouping', () => {
    const openColumnMenu = async (user: ReturnType<typeof userEvent.setup>, columnName: string) => {
      await user.click(screen.getByRole('button', { name: `${columnName} column menu` }));
      await screen.findByRole('menu');
    };

    const groupingTestData: TestData[] = [
      { name: 'John', age: 30 },
      { name: 'Jane', age: 30 },
      { name: 'Bob', age: 25 },
    ];

    it('groups rows by a column via the column menu', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={groupingTestData} enableGrouping />);

      await openColumnMenu(user, 'Age');
      await user.click(screen.getByRole('menuitem', { name: 'Group by Age' }));
      await user.keyboard('{Escape}');

      expect(screen.getByText(/Age: 30 \(2 rows\)/, { selector: 'div' })).toBeInTheDocument();
      expect(screen.getByText(/Age: 25 \(1 row\)/, { selector: 'div' })).toBeInTheDocument();
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Jane')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
    });

    it('ungroups via the column menu', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={groupingTestData} enableGrouping />);

      await openColumnMenu(user, 'Age');
      await user.click(screen.getByRole('menuitem', { name: 'Group by Age' }));
      await user.keyboard('{Escape}');
      expect(screen.getByText(/Age: 30 \(2 rows\)/, { selector: 'div' })).toBeInTheDocument();

      await openColumnMenu(user, 'Age');
      await user.click(screen.getByRole('menuitem', { name: 'Ungroup' }));
      await user.keyboard('{Escape}');

      expect(screen.queryByText(/Age: 30/, { selector: 'div' })).not.toBeInTheDocument();
      expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(4);
    });

    it('a column opts in to grouping with its own enableGrouping: true', () => {
      const columns: AdvancedTableColumn<TestData>[] = [
        { key: 'name', title: 'Name' },
        { key: 'age', title: 'Age', enableGrouping: true },
      ];
      render(<AdvancedTable columns={columns} data={groupingTestData} enableGrouping />);
      expect(screen.getByRole('button', { name: 'Age column menu' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Name column menu' })).not.toBeInTheDocument();
    });

    it('controlled grouping: renders from the grouping prop and emits onGroupingChange', async () => {
      const user = userEvent.setup();
      const onGroupingChange = vi.fn();
      const { rerender } = render(
        <AdvancedTable
          columns={testColumns}
          data={groupingTestData}
          enableGrouping
          grouping={[]}
          onGroupingChange={onGroupingChange}
        />,
      );
      expect(screen.queryByText(/Age: 30/, { selector: 'div' })).not.toBeInTheDocument();

      await openColumnMenu(user, 'Age');
      await user.click(screen.getByRole('menuitem', { name: 'Group by Age' }));

      expect(onGroupingChange).toHaveBeenCalledWith(['age']);
      // Controlled: doesn't group on its own until the prop is fed back.
      expect(screen.queryByText(/Age: 30/, { selector: 'div' })).not.toBeInTheDocument();

      rerender(
        <AdvancedTable
          columns={testColumns}
          data={groupingTestData}
          enableGrouping
          grouping={['age']}
          onGroupingChange={onGroupingChange}
        />,
      );
      expect(screen.getByText(/Age: 30 \(2 rows\)/, { selector: 'div' })).toBeInTheDocument();
    });

    it('an explicit defaultExpanded overrides grouping\'s implicit "start expanded" default: hidden by default', () => {
      render(
        <AdvancedTable
          columns={testColumns}
          data={groupingTestData}
          defaultExpanded={[]}
          defaultGrouping={['age']}
          enableGrouping
          rowKey="name"
        />,
      );

      expect(screen.getByText(/Age: 30 \(2 rows\)/, { selector: 'div' })).toBeInTheDocument();
      expect(screen.queryByText('John')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Expand Age: 30' })).toBeInTheDocument();
    });

    it('pinning a row that is currently clustered under a group banner removes it from that cluster and shows it only in the pinned section', async () => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={groupingTestData}
          defaultGrouping={['age']}
          enableGrouping
          enableRowPinning
          rowKey="name"
        />,
      );
      // Both John and Jane start clustered under the "Age: 30" banner.
      expect(screen.getByText(/Age: 30 \(2 rows\)/, { selector: 'div' })).toBeInTheDocument();

      const johnRow = screen.getByText('John').closest('tr') as HTMLElement;
      await user.click(within(johnRow).getByRole('button', { name: /Pin row/ }));

      // John renders exactly once, in the leading (pinned) tbody
      const tbodies = screen.getByRole('table').querySelectorAll('tbody');
      const pinnedBody = tbodies[0];
      const centerBody = tbodies[1];
      expect(screen.getAllByText('John')).toHaveLength(1);
      expect(within(pinnedBody).getByText('John')).toBeInTheDocument();
      // It is gone from the "Age: 30" cluster in the center rows, while Jane remains there unpinned.
      expect(within(centerBody).queryByText('John')).not.toBeInTheDocument();
      expect(within(centerBody).getByText('Jane')).toBeInTheDocument();

      expect(screen.getByText(/Age: 30 \(1 row\)/, { selector: 'div' })).toBeInTheDocument();
    });

    it('a group whose every member is pinned away renders no banner at all', async () => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={groupingTestData}
          defaultGrouping={['age']}
          enableGrouping
          enableRowPinning
          rowKey="name"
        />,
      );

      await user.click(
        within(screen.getByText('John').closest('tr') as HTMLElement).getByRole('button', { name: /Pin row/ }),
      );
      await user.click(
        within(screen.getByText('Jane').closest('tr') as HTMLElement).getByRole('button', { name: /Pin row/ }),
      );

      // Both members of the "Age: 30" group are now pinned — the banner has
      // nothing left to show and disappears, rather than reading "(0 rows)".
      expect(screen.queryByText(/Age: 30/)).not.toBeInTheDocument();
      expect(screen.getByText(/Age: 25 \(1 row\)/, { selector: 'div' })).toBeInTheDocument();
    });
  });

  describe('column resizing', () => {
    it('does not show resize handles if `enableColumnResizing` is not set', () => {
      render(<AdvancedTable columns={testColumns} data={testData} />);

      expect(screen.queryAllByRole('slider')).toHaveLength(0);
    });

    it('resizes a column by dragging its handle', () => {
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnResizing />);

      const handle = screen.getByRole('slider', { name: 'Resize Name column' });
      fireEvent.mouseDown(handle, { clientX: 100 });
      fireEvent.mouseMove(document, { clientX: 150 });
      fireEvent.mouseUp(document, { clientX: 150 });

      expect(handle).toHaveAttribute('aria-valuenow', '200');
    });

    it.each([false, true])('commits each move across consecutive touch resizes with controlled=%s', controlled => {
      const onColumnSizingChange = vi.fn();
      const initialSizing = { name: 220, age: 180 };
      const props = {
        columns: testColumns,
        data: testData,
        defaultColumnSizing: initialSizing,
        enableColumnResizing: true,
        fillContainer: false,
        onColumnSizingChange,
      };
      const { container, rerender } = render(
        <AdvancedTable {...props} columnSizing={controlled ? initialSizing : undefined} />,
      );
      const handle = screen.getByRole('slider', { name: 'Resize Name column' });

      for (const { start, moves } of [
        { start: 100, moves: [{ clientX: 120, width: 240 }] },
        {
          start: 300,
          moves: [
            { clientX: 330, width: 270 },
            { clientX: 315, width: 255 },
          ],
        },
        { start: 200, moves: [{ clientX: 180, width: 235 }] },
      ]) {
        fireEvent.touchStart(handle, { touches: [{ identifier: 1, clientX: start }] });
        for (const { clientX, width } of moves) {
          fireEvent.touchMove(document, { touches: [{ identifier: 1, clientX }] });
          expect(onColumnSizingChange).toHaveBeenLastCalledWith({ name: width, age: 180 });
          if (controlled) rerender(<AdvancedTable {...props} columnSizing={{ name: width, age: 180 }} />);
          expect(handle).toHaveAttribute('aria-valuenow', String(width));
          expect(container.querySelectorAll('col')[0]).toHaveStyle({ width: `${width}px` });
          expect(container.querySelectorAll('col')[1]).toHaveStyle({ width: '180px' });
        }
        fireEvent.touchEnd(document, {
          touches: [],
          changedTouches: [{ identifier: 1, clientX: moves[moves.length - 1].clientX }],
        });
        expect(handle).toHaveAttribute('aria-valuenow', String(moves[moves.length - 1].width));
      }
    });

    it('applies the resized width to the rendered column, not just the handle state', () => {
      const { container } = render(<AdvancedTable columns={testColumns} data={testData} enableColumnResizing />);

      const handle = screen.getByRole('slider', { name: 'Resize Name column' });
      fireEvent.mouseDown(handle, { clientX: 100 });
      fireEvent.mouseMove(document, { clientX: 150 });
      fireEvent.mouseUp(document, { clientX: 150 });

      const cols = container.querySelectorAll('col');
      expect(cols[0]).toHaveStyle({ width: '200px' });
    });

    it('offers a single-pointer non-drag resize alternative slider', () => {
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnResizing />);

      const handle = screen.getByRole('slider', { name: 'Resize Name column' });
      handle.focus();
      fireEvent.keyDown(handle, { key: 'ArrowRight' });
      fireEvent.keyDown(handle, { key: 'ArrowRight' });

      // 150 (tanstack's default column size) + 2 * 10 (STEP set in advanced-table-resize-handle.component.tsx)
      expect(handle).toHaveAttribute('aria-valuenow', '170');
    });

    it('double-clicking the handle resets the column to its default width', () => {
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnResizing />);

      const handle = screen.getByRole('slider', { name: 'Resize Name column' });
      const defaultWidth = handle.getAttribute('aria-valuenow');
      fireEvent.keyDown(handle, { key: 'ArrowRight' });
      fireEvent.keyDown(handle, { key: 'ArrowRight' });
      expect(handle).not.toHaveAttribute('aria-valuenow', defaultWidth ?? undefined);

      fireEvent.doubleClick(handle);
      expect(handle).toHaveAttribute('aria-valuenow', defaultWidth ?? '');
    });

    it('resets to default width via Enter/Space while the handle is focused', () => {
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnResizing />);

      const handle = screen.getByRole('slider', { name: 'Resize Name column' });
      const defaultWidth = handle.getAttribute('aria-valuenow');
      handle.focus();
      fireEvent.keyDown(handle, { key: 'ArrowRight' });
      expect(handle).not.toHaveAttribute('aria-valuenow', defaultWidth ?? undefined);

      fireEvent.keyDown(handle, { key: 'Enter' });
      expect(handle).toHaveAttribute('aria-valuenow', defaultWidth ?? '');
    });

    it('controlled sizing: renders widths from the columnSizing prop and emits onColumnSizingChange', () => {
      const onColumnSizingChange = vi.fn();
      const { rerender } = render(
        <AdvancedTable
          columns={testColumns}
          columnSizing={{ name: 300 }}
          data={testData}
          enableColumnResizing
          onColumnSizingChange={onColumnSizingChange}
        />,
      );

      const handle = screen.getByRole('slider', { name: 'Resize Name column' });
      expect(handle).toHaveAttribute('aria-valuenow', '300');

      handle.focus();
      fireEvent.keyDown(handle, { key: 'ArrowRight' });
      expect(onColumnSizingChange).toHaveBeenCalledWith({ name: 310 });
      // Controlled: doesn't resize on its own until the prop is fed back.
      expect(handle).toHaveAttribute('aria-valuenow', '300');

      rerender(
        <AdvancedTable
          columns={testColumns}
          columnSizing={{ name: 310 }}
          data={testData}
          enableColumnResizing
          onColumnSizingChange={onColumnSizingChange}
        />,
      );
      expect(handle).toHaveAttribute('aria-valuenow', '310');
    });

    it('reserved selection and row-pin toggle columns are excluded from resizing', () => {
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          enableColumnResizing
          enableRowPinning
          enableRowSelection
          rowKey="name"
        />,
      );

      expect(screen.getByRole('checkbox', { name: 'Select all rows in current page' })).toBeInTheDocument();
      expect(screen.getAllByRole('slider')).toHaveLength(2);
    });

    it('a pinned column remains resizable', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnPinning enableColumnResizing />);

      expect(screen.getByRole('slider', { name: 'Resize Name column' })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      await screen.findByRole('menu');
      await user.click(screen.getByRole('menuitem', { name: 'Pin left' }));

      const handle = screen.getByRole('slider', { name: 'Resize Name column' });
      await user.type(handle, '{ArrowRight}');
      expect(handle).toHaveAttribute('aria-valuenow', '160');
    });

    it('respects a column-specific minWidth override over the table default', () => {
      const columns: AdvancedTableColumn<TestData>[] = [
        { key: 'name', title: 'Name', minWidth: 100 },
        { key: 'age', title: 'Age' },
      ];
      render(<AdvancedTable columns={columns} data={testData} enableColumnResizing />);

      const handle = screen.getByRole('slider', { name: 'Resize Name column' });

      // Attempt to shrink below minWidth via keyboard (10px per ArrowLeft press).
      handle.focus();
      for (let i = 0; i < 20; i++) {
        fireEvent.keyDown(handle, { key: 'ArrowLeft' });
      }

      // Width should not drop below the column's minWidth (100).
      const finalWidth = parseInt(handle.getAttribute('aria-valuenow') ?? '0', 10);
      expect(finalWidth).toBeGreaterThanOrEqual(100);
    });
  });

  describe('percentage column sizing', () => {
    let restoreClientWidth: () => void;

    beforeEach(() => {
      const spy = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
      restoreClientWidth = () => spy.mockRestore();
    });

    afterEach(() => {
      restoreClientWidth();
    });

    const columns: AdvancedTableColumn<TestData>[] = [
      {
        key: 'group',
        title: 'Group',
        columns: [{ key: 'name', title: 'Name', width: '30%', enablePinning: true }],
      },
      { key: 'age', title: 'Age', width: 900, enablePinning: true },
    ];

    it.each([false, true])('uses pixel widths for percentage columns and sticky offsets with bordered=%s', bordered => {
      const { container } = render(
        <AdvancedTable
          bordered={bordered}
          columns={columns}
          data={testData}
          defaultColumnPinning={{ left: ['name', 'age'] }}
          enableColumnPinning
          enableRowSelection
          enableRowPinning
          rowKey="name"
        />,
      );

      const percentageWidth = bordered ? 299.4 : 300;
      const totalWidth = bordered ? 1301.4 : 1300;
      const stickyOffset = bordered ? 399.4 : 400;
      const cols = container.querySelectorAll('col');
      expect(cols[0]).toHaveStyle({ width: '50px' });
      expect(cols[1]).toHaveStyle({ width: '50px' });
      expect(cols[2]).toHaveStyle({ width: `${percentageWidth}px` });
      expect(cols[3]).toHaveStyle({ width: '900px' });
      expect(screen.getByRole('table')).toHaveStyle({ width: `${totalWidth}px` });
      expect(screen.getByText('Age').closest('th')).toHaveStyle({ left: `${stickyOffset}px` });
      expect(screen.getByText('30').closest('td')).toHaveStyle({ left: `${stickyOffset}px` });
    });

    it('resizes and resets a pinned percentage column using the same pixels as its sticky neighbours', async () => {
      const user = userEvent.setup();
      const onColumnSizingChange = vi.fn();
      const { container } = render(
        <AdvancedTable
          columns={columns}
          data={testData}
          defaultColumnPinning={{ left: ['name', 'age'] }}
          enableColumnPinning
          enableColumnResizing
          onColumnSizingChange={onColumnSizingChange}
        />,
      );

      const handle = screen.getByRole('slider', { name: 'Resize Name column' });
      expect(handle).toHaveAttribute('aria-valuenow', '300');
      handle.focus();
      await user.keyboard('{ArrowRight}');
      expect(onColumnSizingChange).toHaveBeenLastCalledWith({ name: 310 });
      expect(container.querySelector('col')).toHaveStyle({ width: '310px' });
      expect(screen.getByText('Age').closest('th')).toHaveStyle({ left: '310px' });
      expect(screen.getByRole('table')).toHaveStyle({ width: '1210px' });

      await user.pointer([
        { keys: '[MouseLeft>]', target: handle, coords: { clientX: 200 } },
        { target: document.body, coords: { clientX: 290 } },
        { keys: '[/MouseLeft]' },
      ]);
      expect(handle).toHaveAttribute('aria-valuenow', '400');
      expect(screen.getByText('Age').closest('th')).toHaveStyle({ left: '400px' });

      await user.keyboard('{Enter}');
      expect(onColumnSizingChange).toHaveBeenLastCalledWith({});
      expect(handle).toHaveAttribute('aria-valuenow', '300');
      expect(container.querySelector('col')).toHaveStyle({ width: '300px' });
      expect(screen.getByText('Age').closest('th')).toHaveStyle({ left: '300px' });
    });

    it('fills unused space numerically without stretching explicit resize overrides or reserved columns', () => {
      const { container } = render(
        <AdvancedTable
          columns={[
            { key: 'name', title: 'Name', width: '30%', enablePinning: true },
            { key: 'age', title: 'Age', width: 200, enablePinning: true },
          ]}
          columnSizing={{ name: 350 }}
          data={testData}
          defaultColumnPinning={{ right: ['age', 'name'] }}
          enableColumnPinning
          enableRowSelection
          rowKey="name"
        />,
      );

      const cols = container.querySelectorAll('col');
      expect(cols[0]).toHaveStyle({ width: '50px' });
      expect(cols[1]).toHaveStyle({ width: '600px' });
      expect(cols[2]).toHaveStyle({ width: '350px' });
      expect(screen.getByRole('table')).toHaveStyle({ width: '1000px' });
      expect(screen.getByText('Age').closest('th')).toHaveStyle({ right: '350px' });
    });

    it.each([
      { fillContainer: false, columnSizing: undefined, widths: [120, 700], total: 820 },
      { fillContainer: true, columnSizing: { name: 160, age: 260 }, widths: [160, 260], total: 420 },
    ])('preserves minimums and explicit widths with fillContainer=$fillContainer', props => {
      const { container } = render(
        <AdvancedTable
          columns={[
            { key: 'name', title: 'Name', width: '5%', minWidth: 120 },
            { key: 'age', title: 'Age', width: '70%' },
          ]}
          columnSizing={props.columnSizing}
          data={testData}
          fillContainer={props.fillContainer}
        />,
      );

      const cols = container.querySelectorAll('col');
      expect(cols[0]).toHaveStyle({ width: `${props.widths[0]}px` });
      expect(cols[1]).toHaveStyle({ width: `${props.widths[1]}px` });
      expect(screen.getByRole('table')).toHaveStyle({ width: `${props.total}px` });
    });
  });

  describe('column reordering', () => {
    // dnd-kit's collision detection needs real, distinct geometry to compare against
    const mockHeaderRects = () => {
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        if (this.tagName === 'TH') {
          const row = this.parentElement;
          const index = row ? Array.from(row.children).indexOf(this) : 0;
          return {
            width: 100,
            height: 40,
            top: 0,
            bottom: 40,
            left: index * 100,
            right: index * 100 + 100,
            x: index * 100,
            y: 0,
            toJSON: () => ({}),
          } as DOMRect;
        }
        return { width: 0, height: 0, top: 0, bottom: 0, left: 0, right: 0, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
      });
    };

    // Read just the title label span's text
    const columnHeaderNames = () =>
      within(screen.getByRole('table'))
        .getAllByRole('columnheader')
        .map(th => th.querySelector('[id$="-label"]')?.textContent);

    it('reorders columns via drag and drop controls', () => {
      mockHeaderRects();
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnReordering />);

      const nameHandle = screen.getByRole('button', { name: 'Name' });
      fireEvent.mouseDown(nameHandle, { clientX: 50, clientY: 20 });
      fireEvent.mouseMove(document, { clientX: 120, clientY: 20 });
      fireEvent.mouseMove(document, { clientX: 220, clientY: 20 });
      fireEvent.mouseUp(document);

      expect(columnHeaderNames()).toEqual(['Age', 'Name']);
    });

    it('reorders columns with the keyboard (pick up, move, drop)', async () => {
      mockHeaderRects();
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnReordering />);

      const nameHandle = screen.getByRole('button', { name: 'Name' });
      nameHandle.focus();
      fireEvent.keyDown(nameHandle, { code: 'Space' });
      // dnd-kit's keyboard sensor attaches its move listener a tick after
      // pick-up (a `setTimeout(0)` internally) — wait for it before moving.
      await new Promise(resolve => setTimeout(resolve, 0));
      fireEvent.keyDown(nameHandle, { code: 'ArrowRight' });
      fireEvent.keyDown(nameHandle, { code: 'ArrowRight' });
      fireEvent.keyDown(nameHandle, { code: 'ArrowRight' });
      fireEvent.keyDown(nameHandle, { code: 'Space' });

      expect(columnHeaderNames()).toEqual(['Age', 'Name']);
    });

    it.each(['mouse', 'keyboard'] as const)(
      'discards a %s drag interrupted by loading, even if loading finishes before drop, and allows a fresh drag',
      async input => {
        mockHeaderRects();
        const onColumnOrderChange = vi.fn();
        const props = { columns: testColumns, data: testData, enableColumnReordering: true, onColumnOrderChange };
        const { rerender } = render(<AdvancedTable {...props} />);
        const handle = screen.getByRole('button', { name: 'Name' });
        const startDrag = async () => {
          if (input === 'mouse') {
            fireEvent.mouseDown(handle, { clientX: 50, clientY: 20 });
            expect(screen.getAllByText(/^Picked up Name\./).length).toBeGreaterThan(0);
            fireEvent.mouseMove(document, { clientX: 120, clientY: 20 });
            fireEvent.mouseMove(document, { clientX: 220, clientY: 20 });
          } else {
            handle.focus();
            fireEvent.keyDown(handle, { code: 'Space' });
            expect(screen.getAllByText(/^Picked up Name\./).length).toBeGreaterThan(0);
            await new Promise(resolve => setTimeout(resolve, 0));
            for (let i = 0; i < 3; i++) fireEvent.keyDown(handle, { code: 'ArrowRight' });
          }
        };
        const drop = () => {
          if (input === 'mouse') fireEvent.mouseUp(document);
          else fireEvent.keyDown(handle, { code: 'Space' });
        };

        await startDrag();
        expect(handle).toHaveAttribute('aria-pressed', 'true');
        rerender(<AdvancedTable {...props} loading />);
        expect(handle.closest('th')?.style.transform).toBe('');
        rerender(<AdvancedTable {...props} loading={false} />);
        expect(handle.closest('th')?.style.transform).toBe('');
        drop();
        await waitFor(() => expect(handle).not.toHaveAttribute('aria-pressed', 'true'));
        expect(onColumnOrderChange).not.toHaveBeenCalled();
        expect(columnHeaderNames()).toEqual(['Name', 'Age']);

        await startDrag();
        drop();
        await waitFor(() => expect(columnHeaderNames()).toEqual(['Age', 'Name']));
        expect(onColumnOrderChange).toHaveBeenLastCalledWith(['age', 'name']);
      },
    );

    it('announces pick-up, movement, and drop to assistive technology', async () => {
      mockHeaderRects();
      const { container } = render(<AdvancedTable columns={testColumns} data={testData} enableColumnReordering />);
      const liveRegion = container.querySelectorAll('[aria-live="polite"]')[0];

      const nameHandle = screen.getByRole('button', { name: 'Name' });
      nameHandle.focus();

      fireEvent.keyDown(nameHandle, { code: 'Space' });
      expect(liveRegion).toHaveTextContent(/Picked up Name/);

      // See the previous test's comment — the sensor's move listener attaches a tick late.
      await new Promise(resolve => setTimeout(resolve, 0));
      fireEvent.keyDown(nameHandle, { code: 'ArrowRight' });
      fireEvent.keyDown(nameHandle, { code: 'ArrowRight' });
      fireEvent.keyDown(nameHandle, { code: 'ArrowRight' });
      expect(liveRegion).toHaveTextContent(/Name was moved/);

      fireEvent.keyDown(nameHandle, { code: 'Space' });
      expect(liveRegion).toHaveTextContent(/Name dropped/);
    });

    it('offers move left / move right actions in the column menu as alternative options', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnReordering />);

      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      await screen.findByRole('menu');
      expect(screen.queryByRole('menuitem', { name: 'Move left' })).not.toBeInTheDocument();
      await user.keyboard('{Escape}');

      await user.click(screen.getByRole('button', { name: 'Age column menu' }));
      await screen.findByRole('menu');
      expect(screen.queryByRole('menuitem', { name: 'Move right' })).not.toBeInTheDocument();
      await user.click(screen.getByRole('menuitem', { name: 'Move left' }));

      expect(columnHeaderNames()).toEqual(['Age', 'Name']);
    });

    it('updates reorder controls and boundaries when columns are added or removed', async () => {
      const user = userEvent.setup();
      const data = testData.map(row => ({ ...row, city: 'Example city' }));
      const columns: AdvancedTableColumn<(typeof data)[number]>[] = [...testColumns, { key: 'city', title: 'City' }];
      const onColumnOrderChange = vi.fn();
      const props = { data, enableColumnReordering: true, onColumnOrderChange };
      const { rerender } = render(<AdvancedTable {...props} columns={testColumns} />);

      rerender(<AdvancedTable {...props} columns={columns} />);
      expect(screen.getByRole('button', { name: 'City' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Age column menu' }));
      expect(screen.getByRole('menuitem', { name: 'Move right' })).toBeInTheDocument();
      await user.keyboard('{Escape}');
      await user.click(screen.getByRole('button', { name: 'City column menu' }));
      expect(screen.queryByRole('menuitem', { name: 'Move right' })).not.toBeInTheDocument();
      await user.click(screen.getByRole('menuitem', { name: 'Move left' }));
      expect(onColumnOrderChange).toHaveBeenLastCalledWith(['name', 'city', 'age']);
      expect(columnHeaderNames()).toEqual(['Name', 'City', 'Age']);

      rerender(<AdvancedTable {...props} columns={testColumns} />);
      expect(screen.queryByRole('button', { name: 'City' })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Age column menu' }));
      expect(screen.queryByRole('menuitem', { name: 'Move right' })).not.toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'Move left' })).toBeInTheDocument();
    });

    it('reserved selection and pin columns stay first and cannot be reordered', async () => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          enableColumnReordering
          enableRowPinning
          enableRowSelection
          rowKey="name"
        />,
      );

      expect(screen.getByRole('checkbox', { name: 'Select all rows in current page' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      await screen.findByRole('menu');
      expect(screen.queryByRole('menuitem', { name: 'Move left' })).not.toBeInTheDocument();
    });

    it('controlled order: renders from the columnOrder prop and emits onColumnOrderChange', async () => {
      const user = userEvent.setup();
      const onColumnOrderChange = vi.fn();
      const { rerender } = render(
        <AdvancedTable
          columnOrder={['age', 'name']}
          columns={testColumns}
          data={testData}
          enableColumnReordering
          onColumnOrderChange={onColumnOrderChange}
        />,
      );

      expect(columnHeaderNames()).toEqual(['Age', 'Name']);

      await user.click(screen.getByRole('button', { name: 'Age column menu' }));
      await screen.findByRole('menu');
      await user.click(screen.getByRole('menuitem', { name: 'Move right' }));

      expect(onColumnOrderChange).toHaveBeenCalledWith(['name', 'age']);
      // Controlled: doesn't reorder on its own until the prop is fed back.
      expect(columnHeaderNames()).toEqual(['Age', 'Name']);

      rerender(
        <AdvancedTable
          columnOrder={['name', 'age']}
          columns={testColumns}
          data={testData}
          enableColumnReordering
          onColumnOrderChange={onColumnOrderChange}
        />,
      );
      expect(columnHeaderNames()).toEqual(['Name', 'Age']);
    });

    it('a pinned column stays anchored and excluded from reordering while remaining resizable', async () => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          enableColumnPinning
          enableColumnReordering
          enableColumnResizing
          enableGrouping
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      await screen.findByRole('menu');
      await user.click(screen.getByRole('menuitem', { name: 'Pin left' }));

      const nameHeader = screen.getByText('Name').closest('th') as HTMLElement;
      expect(getComputedStyle(nameHeader).position).toBe('sticky');

      // Pinned: its own menu no longer offers Move actions at all...
      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      await screen.findByRole('menu');
      expect(screen.queryByRole('menuitem', { name: 'Move left' })).not.toBeInTheDocument();
      expect(screen.queryByRole('menuitem', { name: 'Move right' })).not.toBeInTheDocument();
      await user.keyboard('{Escape}');

      // The only reorderable column left, with nowhere to move: no Move section at all.
      await user.click(screen.getByRole('button', { name: 'Age column menu' }));
      await screen.findByRole('menu');
      expect(screen.queryByRole('menuitem', { name: 'Move left' })).not.toBeInTheDocument();
      expect(screen.queryByRole('menuitem', { name: 'Move right' })).not.toBeInTheDocument();
      await user.keyboard('{Escape}');

      // Pinning does not prevent resizing.
      expect(screen.getByRole('slider', { name: 'Resize Name column' })).toBeInTheDocument();
      expect(screen.getByRole('slider', { name: 'Resize Age column' })).toBeInTheDocument();
    });
  });

  describe('row selection', () => {
    it('renders a named checkbox per row and a select-all checkbox in the header', () => {
      render(<AdvancedTable columns={testColumns} data={testData} enableRowSelection rowKey="name" />);
      expect(screen.getAllByRole('checkbox')).toHaveLength(testData.length + 1);
      expect(screen.getByRole('checkbox', { name: 'Select all rows in current page' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'Select row 1' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'Select row 2' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'Select row 3' })).toBeInTheDocument();
    });

    it('selecting rows updates checkbox states and emits onSelectionChange with stable row IDs', async () => {
      const user = userEvent.setup();
      const onSelectionChange = vi.fn();
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          enableRowSelection
          onSelectionChange={onSelectionChange}
          rowKey="name"
        />,
      );

      const johnCheckbox = screen.getByRole('checkbox', { name: 'Select row 1' });
      await user.click(johnCheckbox);
      expect(johnCheckbox).toBeChecked();
      expect(onSelectionChange).toHaveBeenCalledWith(['John']);
    });

    it('select-all shows an indeterminate state when some rows are selected', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableRowSelection rowKey="name" />);
      const selectAll = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows in current page' });

      await user.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
      // react-aria's useCheckbox sets the native `indeterminate` DOM property instead of `aria-checked="mixed"`
      expect(selectAll.indeterminate).toBe(true);

      await user.click(selectAll);
      expect(selectAll.indeterminate).toBe(false);
      expect(selectAll).toBeChecked();
      testData.forEach((_, i) => expect(screen.getByRole('checkbox', { name: `Select row ${i + 1}` })).toBeChecked());

      await user.click(selectAll);
      expect(selectAll).not.toBeChecked();
      testData.forEach((_, i) =>
        expect(screen.getByRole('checkbox', { name: `Select row ${i + 1}` })).not.toBeChecked(),
      );
    });

    it('selection keyed by rowKey survives sorting, filtering, and page changes', async () => {
      const user = userEvent.setup();
      const manyRows: TestData[] = Array.from({ length: 12 }, (_, i) => ({ name: `Person${i}`, age: 20 + i }));
      const onSelectionChange = vi.fn();
      const checkboxForRow = (name: string) =>
        within(screen.getByText(name).closest('tr') as HTMLElement).getByRole('checkbox');

      const { rerender } = render(
        <AdvancedTable
          columns={testColumns}
          data={manyRows}
          enableColumnFilter
          enableRowSelection
          enableSorting
          onSelectionChange={onSelectionChange}
          rowKey="name"
          selectedRows={[]}
        />,
      );

      await user.click(checkboxForRow('Person5'));
      expect(onSelectionChange).toHaveBeenCalledWith(['Person5']);
      expect(onSelectionChange).toHaveBeenCalledTimes(1);

      rerender(
        <AdvancedTable
          columns={testColumns}
          data={manyRows}
          enableColumnFilter
          enableRowSelection
          enableSorting
          onSelectionChange={onSelectionChange}
          rowKey="name"
          selectedRows={['Person5']}
        />,
      );
      expect(checkboxForRow('Person5')).toBeChecked();

      // Sorting reorders the visible rows; the same logical row (by rowKey) stays
      // selected, it doesn't drift onto whichever row now occupies that position.
      // The Age header renders both a sort button and a (filter-enabled) column
      // menu trigger — the sort button is the first of the two.
      const ageSortButton = () => within(screen.getAllByRole('columnheader')[1]).getAllByRole('button')[0];
      await user.click(ageSortButton()); // age ascending
      await user.click(ageSortButton()); // age descending
      expect(checkboxForRow('Person5')).toBeChecked();
      // Person6 stays on page 1 in descending order too (unlike Person0/1,
      // which land on page 2) — a real, still-visible, still-unselected row.
      expect(checkboxForRow('Person6')).not.toBeChecked();

      // Filtering down to a narrower set still keyed correctly, no drift or loss.
      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      const filterInput = await screen.findByRole('textbox');
      await user.type(filterInput, 'Person5');
      expect(screen.getByText('Person5')).toBeInTheDocument();
      await user.clear(filterInput);
      // While the menu popover is open, react-aria marks the rest of the page
      // (including the table) aria-hidden — close it before querying by role again.
      await user.keyboard('{Escape}');
      expect(checkboxForRow('Person5')).toBeChecked();

      // Changing pages and back still leaves the same row selected.
      await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
      await user.click(screen.getByRole('button', { name: 'Go to page 1' }));
      expect(checkboxForRow('Person5')).toBeChecked();

      // None of sorting, filtering, or paginating ever re-emitted a selection
      // change of their own — only the original click did.
      expect(onSelectionChange).toHaveBeenCalledTimes(1);
    });

    it('select-all only affects rows on the current page, not the whole dataset', async () => {
      const user = userEvent.setup();
      const manyRows: TestData[] = Array.from({ length: 12 }, (_, i) => ({ name: `Person ${i}`, age: 20 + i }));
      const onSelectionChange = vi.fn();
      render(
        <AdvancedTable
          columns={testColumns}
          data={manyRows}
          enableRowSelection
          onSelectionChange={onSelectionChange}
          rowKey="name"
        />,
      );

      await user.click(screen.getByRole('checkbox', { name: 'Select all rows in current page' }));
      // Default page size is 10, only the first 10 rows should be selected
      expect(onSelectionChange).toHaveBeenCalledWith(Array.from({ length: 10 }, (_, i) => `Person ${i}`));

      await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
      expect(screen.getByRole('checkbox', { name: 'Select row 11' })).not.toBeChecked();
      const page2SelectAll = screen.getByRole<HTMLInputElement>('checkbox', {
        name: 'Select all rows in current page',
      });
      expect(page2SelectAll).not.toBeChecked();
      expect(page2SelectAll.indeterminate).toBe(true);
    });

    it('select-all reads indeterminate across pages: a page with zero of its own rows selected still signals selection elsewhere', async () => {
      const user = userEvent.setup();
      const manyRows: TestData[] = Array.from({ length: 12 }, (_, i) => ({ name: `Person ${i}`, age: 20 + i }));
      render(<AdvancedTable columns={testColumns} data={manyRows} enableRowSelection rowKey="name" />);

      await user.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
      await user.click(screen.getByRole('button', { name: 'Go to page 2' }));

      const selectAll = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows in current page' });
      expect(selectAll).not.toBeChecked();
      expect(selectAll.indeterminate).toBe(true);

      // Deselecting the only selected row (back on page 1) clears the cross-page signal too.
      await user.click(screen.getByRole('button', { name: 'Go to page 1' }));
      await user.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
      await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
      const selectAllAfterClear = screen.getByRole<HTMLInputElement>('checkbox', {
        name: 'Select all rows in current page',
      });
      expect(selectAllAfterClear.indeterminate).toBe(false);
    });

    it('select-all accounts for a pinned row rendered on this page but positioned on another', async () => {
      const user = userEvent.setup();
      const manyRows: TestData[] = Array.from({ length: 12 }, (_, i) => ({ name: `Person${i}`, age: 20 + i }));
      const onSelectionChange = vi.fn();
      render(
        <AdvancedTable
          columns={testColumns}
          data={manyRows}
          defaultSelectedRows={['Person10']}
          enableRowPinning
          enableRowSelection
          onSelectionChange={onSelectionChange}
          rowKey="name"
          // Person11 naturally belongs to page 2 (default page size 10), but pinning renders it on page 1.
          defaultPinnedRows={['Person11']}
        />,
      );

      const checkboxForRow = (name: string) =>
        within(screen.getByText(name).closest('tr') as HTMLElement).getByRole('checkbox');
      const selectAll = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows in current page' });

      await user.click(checkboxForRow('Person11'));
      expect(selectAll.indeterminate).toBe(true);
      expect(selectAll).not.toBeChecked();

      // Selecting all should also pick up the pinned row that's actually visible on page 1.
      await user.click(selectAll);
      expect(selectAll).toBeChecked();
      expect(checkboxForRow('Person11')).toBeChecked();

      await user.click(selectAll);
      expect(selectAll).not.toBeChecked();
      expect(checkboxForRow('Person11')).not.toBeChecked();
      // The unpinned row on page 2 is outside the header checkbox's scope.
      expect(onSelectionChange).toHaveBeenLastCalledWith(['Person10']);
    });

    it('select-all includes a pinned row from a collapsed group on another page', async () => {
      const user = userEvent.setup();
      const onSelectionChange = vi.fn();
      const data: TestData[] = [testData[0], { name: 'Jane', age: 30 }, testData[2]];
      render(
        <AdvancedTable
          columns={testColumns}
          data={data}
          defaultGrouping={['age']}
          defaultPagination={{ pageIndex: 0, pageSize: 1 }}
          defaultPinnedRows={['John']}
          defaultSelectedRows={['Bob']}
          enableGrouping
          enableRowPinning
          enableRowSelection
          onSelectionChange={onSelectionChange}
          pageSizeOptions={[1, 10]}
          rowKey="name"
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Collapse Age: 30' }));
      await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
      const selectAll = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows in current page' });
      const bobCheckbox = within(screen.getByText('Bob').closest('tr') as HTMLElement).getByRole('checkbox');
      expect(bobCheckbox).toBeChecked();
      expect(selectAll).not.toBeChecked();
      expect(selectAll.indeterminate).toBe(true);

      const johnCheckbox = within(screen.getByText('John').closest('tr') as HTMLElement).getByRole('checkbox');
      await user.click(selectAll);
      expect(selectAll).toBeChecked();
      expect(johnCheckbox).toBeChecked();

      await user.click(selectAll);
      expect(johnCheckbox).not.toBeChecked();
      expect(bobCheckbox).not.toBeChecked();
      expect(onSelectionChange).toHaveBeenLastCalledWith([]);
    });

    it.each([false, true])('select-all includes an off-page filtered pinned subtree (expanded: %s)', async expanded => {
      type TreeData = TestData & { subRows?: TreeData[] };
      const user = userEvent.setup();
      const onSelectionChange = vi.fn<(ids: string[]) => void>();
      const manyRows: TreeData[] = [
        ...Array.from({ length: 11 }, (_, i) => ({ name: `Person${i}`, age: 20 + i })),
        {
          name: 'Parent',
          age: 40,
          subRows: [
            { name: 'Peter', age: 5 },
            { name: 'Child', age: 8 },
          ],
        },
      ];
      render(
        <AdvancedTable
          columns={testColumns}
          data={manyRows}
          defaultColumnFilters={[{ id: 'name', value: 'e' }]}
          defaultExpanded={expanded ? ['Parent'] : []}
          defaultPinnedRows={['Parent']}
          defaultSelectedRows={[...Array.from({ length: 10 }, (_, i) => `Person${i}`), 'Parent.Peter']}
          enableColumnFilter
          enableRowPinning
          enableRowSelection
          onSelectionChange={onSelectionChange}
          rowKey="name"
        />,
      );
      const selectAll = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows in current page' });

      // Child does not match the filter, but belongs to the retained pinned tree.
      // Even when collapsed, its unchecked state must prevent a checked header.
      expect(selectAll).not.toBeChecked();
      expect(selectAll.indeterminate).toBe(true);
      await user.click(selectAll);
      expect(selectAll).toBeChecked();
      expect(selectAll.indeterminate).toBe(false);
      expect(new Set(onSelectionChange.mock.lastCall?.[0])).toEqual(
        new Set([...Array.from({ length: 10 }, (_, i) => `Person${i}`), 'Parent', 'Parent.Peter', 'Parent.Child']),
      );

      await user.click(selectAll);
      expect(selectAll).not.toBeChecked();
      expect(selectAll.indeterminate).toBe(false);
      expect(onSelectionChange).toHaveBeenLastCalledWith([]);
    });

    it('select-all updates when pinned rows change without changing selection', () => {
      const manyRows: TestData[] = Array.from({ length: 12 }, (_, i) => ({ name: `Person${i}`, age: 20 + i }));
      const selectedRows = Array.from({ length: 10 }, (_, i) => `Person${i}`);
      const props = {
        columns: testColumns,
        data: manyRows,
        enableRowPinning: true,
        enableRowSelection: true,
        rowKey: 'name',
        selectedRows,
      } satisfies AdvancedTableProps<TestData>;
      const { rerender } = render(<AdvancedTable {...props} pinnedRows={[]} />);
      const selectAll = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows in current page' });
      expect(selectAll).toBeChecked();

      rerender(<AdvancedTable {...props} pinnedRows={['Person11']} />);
      expect(screen.getByText('Person11')).toBeInTheDocument();
      expect(selectAll).not.toBeChecked();
      expect(selectAll.indeterminate).toBe(true);

      rerender(<AdvancedTable {...props} pinnedRows={[]} />);
      expect(screen.queryByText('Person11')).not.toBeInTheDocument();
      expect(selectAll).toBeChecked();
      expect(selectAll.indeterminate).toBe(false);
    });

    it.each([false, true])('preserves selection across server-provided pages (controlled: %s)', async controlled => {
      const user = userEvent.setup();
      const firstPage = testData.slice(0, 2);
      const secondPage = testData.slice(2);
      let selectedRows: string[] = [];
      const onSelectionChange = (ids: string[]) => {
        selectedRows = ids;
      };
      const tableForPage = (data: TestData[], pageIndex: number) => (
        <AdvancedTable
          columns={testColumns}
          data={data}
          enableRowSelection
          manualPagination
          onSelectionChange={onSelectionChange}
          pagination={{ pageIndex, pageSize: 2 }}
          rowCount={testData.length}
          rowKey="name"
          selectedRows={controlled ? selectedRows : undefined}
        />
      );
      const checkboxForRow = (name: string) =>
        within(screen.getByText(name).closest('tr') as HTMLElement).getByRole('checkbox');
      const selectAll = () =>
        screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows in current page' });
      const { rerender } = render(tableForPage(firstPage, 0));

      await user.click(checkboxForRow('John'));
      expect(selectedRows).toEqual(['John']);
      rerender(tableForPage(firstPage, 0));
      rerender(tableForPage(secondPage, 1));
      expect(checkboxForRow('Bob')).not.toBeChecked();

      await user.click(checkboxForRow('Bob'));
      expect(new Set(selectedRows)).toEqual(new Set(['John', 'Bob']));
      rerender(tableForPage(secondPage, 1));
      expect(checkboxForRow('Bob')).toBeChecked();
      expect(selectAll()).toBeChecked();

      // An empty response while fetching must not discard either page's selection.
      rerender(tableForPage([], 0));
      expect(screen.getByText('No data to display')).toBeInTheDocument();
      expect(selectAll().indeterminate).toBe(true);
      rerender(tableForPage(firstPage, 0));
      expect(checkboxForRow('John')).toBeChecked();
      expect(checkboxForRow('Jane')).not.toBeChecked();
      // Two selected IDs, but only two loaded rows: selection counts alone cannot identify this mixed state.
      expect(selectAll().indeterminate).toBe(true);

      await user.click(selectAll());
      expect(new Set(selectedRows)).toEqual(new Set(['John', 'Jane', 'Bob']));
      rerender(tableForPage(firstPage, 0));
      expect(selectAll()).toBeChecked();
      expect(selectAll().indeterminate).toBe(false);

      await user.click(selectAll());
      expect(selectedRows).toEqual(['Bob']);
      rerender(tableForPage(firstPage, 0));
      expect(checkboxForRow('John')).not.toBeChecked();
      expect(checkboxForRow('Jane')).not.toBeChecked();
      expect(selectAll().indeterminate).toBe(true);

      rerender(tableForPage(secondPage, 1));
      expect(checkboxForRow('Bob')).toBeChecked();
      await user.click(checkboxForRow('Bob'));
      expect(selectedRows).toEqual([]);
      rerender(tableForPage(secondPage, 1));
      expect(checkboxForRow('Bob')).not.toBeChecked();
      expect(selectAll()).not.toBeChecked();
      expect(selectAll().indeterminate).toBe(false);
    });

    it('preserves selection outside the server-filtered response', async () => {
      const user = userEvent.setup();
      const onSelectionChange = vi.fn();
      const props = {
        columns: testColumns,
        defaultSelectedRows: ['John'],
        enableColumnFilter: true,
        enableRowSelection: true,
        manualFiltering: true,
        onSelectionChange,
        rowKey: 'name',
      } satisfies AdvancedTableProps<TestData>;
      const { rerender } = render(<AdvancedTable {...props} data={testData.slice(2)} />);

      await user.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
      expect(onSelectionChange).toHaveBeenLastCalledWith(['John', 'Bob']);

      rerender(<AdvancedTable {...props} data={testData} />);
      expect(screen.getByRole('checkbox', { name: 'Select row 1' })).toBeChecked();
      expect(screen.getByRole('checkbox', { name: 'Select row 2' })).not.toBeChecked();
      expect(screen.getByRole('checkbox', { name: 'Select row 3' })).toBeChecked();
    });

    it('a stale or incorrect id in a controlled selectedRows does not make select-all read as checked/indeterminate', async () => {
      const user = userEvent.setup();
      const onSelectionChange = vi.fn();
      const { rerender } = render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          enableRowSelection
          onSelectionChange={onSelectionChange}
          rowKey="name"
          selectedRows={['does-not-exist']}
        />,
      );
      const selectAll = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows in current page' });
      expect(selectAll).not.toBeChecked();
      expect(selectAll.indeterminate).toBe(false);
      testData.forEach((_, i) =>
        expect(screen.getByRole('checkbox', { name: `Select row ${i + 1}` })).not.toBeChecked(),
      );

      await user.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
      expect(onSelectionChange).toHaveBeenLastCalledWith(['John']);

      // Unlike a server page, replacing the full client dataset really does remove John.
      rerender(
        <AdvancedTable
          columns={testColumns}
          data={testData.slice(1)}
          enableRowSelection
          onSelectionChange={onSelectionChange}
          rowKey="name"
          selectedRows={['John']}
        />,
      );
      expect(selectAll).not.toBeChecked();
      expect(selectAll.indeterminate).toBe(false);
      await user.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
      expect(onSelectionChange).toHaveBeenLastCalledWith(['Jane']);
    });

    it('controlled selection: renders from the selectedRows prop without internal toggling', async () => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          enableRowSelection
          rowKey="name"
          selectedRows={['John']}
        />,
      );
      expect(screen.getByRole('checkbox', { name: 'Select row 1' })).toBeChecked();

      await user.click(screen.getByRole('checkbox', { name: 'Select row 2' }));
      // No onSelectionChange handler: the table must not toggle its own state.
      expect(screen.getByRole('checkbox', { name: 'Select row 1' })).toBeChecked();
      expect(screen.getByRole('checkbox', { name: 'Select row 2' })).not.toBeChecked();
    });

    it('selecting a nested tree-data (subRows) child row is not immediately dropped as stale', async () => {
      type TreeData = TestData & { subRows?: TreeData[] };
      const treeData: TreeData[] = [{ name: 'John', age: 30, subRows: [{ name: 'Johnny', age: 5 }] }];
      const user = userEvent.setup();
      const onSelectionChange = vi.fn();
      render(
        <AdvancedTable
          columns={testColumns}
          data={treeData}
          enableRowSelection
          onSelectionChange={onSelectionChange}
          rowKey="name"
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Expand John' }));
      const johnnyCheckbox = within(screen.getByText('Johnny').closest('tr') as HTMLElement).getByRole('checkbox');
      await user.click(johnnyCheckbox);

      expect(johnnyCheckbox).toBeChecked();
      expect(onSelectionChange).toHaveBeenLastCalledWith(['John.Johnny']);
    });

    it('labels a collapsed parent row as selecting its collapsed children too, and numbers nested rows correctly once expanded', async () => {
      type TreeData = TestData & { subRows?: TreeData[] };
      const treeData: TreeData[] = [
        { name: 'John', age: 30, subRows: [{ name: 'Johnny', age: 5 }] },
        { name: 'Bob', age: 40 },
      ];
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={treeData} enableRowSelection rowKey="name" />);

      // Collapsed: John's checkbox warns it also toggles the (currently hidden) child.
      // Bob is already "row 3" even while Johnny is hidden — numbering comes from
      // the full flattened list so it never shifts as rows expand/collapse.
      expect(screen.getByRole('checkbox', { name: 'Select row 1 and collapsed rows' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'Select row 3' })).toBeInTheDocument(); // Bob

      await user.click(screen.getByRole('button', { name: 'Expand John' }));

      // Expanded: no longer "collapsed", and Johnny is now visible at its stable number.
      expect(screen.getByRole('checkbox', { name: 'Select row 1' })).toBeInTheDocument(); // John
      expect(screen.getByRole('checkbox', { name: 'Select row 2' })).toBeInTheDocument(); // Johnny
      expect(screen.getByRole('checkbox', { name: 'Select row 3' })).toBeInTheDocument(); // Bob
    });

    it('a parent shows checked once every child is individually selected, and indeterminate again if one is cleared', async () => {
      type TreeData = TestData & { subRows?: TreeData[] };
      const treeData: TreeData[] = [
        {
          name: 'John',
          age: 30,
          subRows: [
            { name: 'Johnny', age: 5 },
            { name: 'Janet', age: 8 },
          ],
        },
      ];
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={treeData} enableRowSelection rowKey="name" />);
      await user.click(screen.getByRole('button', { name: 'Expand John' }));

      const johnCheckbox = screen.getByRole<HTMLInputElement>('checkbox', { name: /Select row 1/ });
      const johnnyCheckbox = within(screen.getByText('Johnny').closest('tr') as HTMLElement).getByRole('checkbox');
      const janetCheckbox = within(screen.getByText('Janet').closest('tr') as HTMLElement).getByRole('checkbox');

      await user.click(johnnyCheckbox);
      expect(johnCheckbox.indeterminate).toBe(true);
      expect(johnCheckbox).not.toBeChecked();

      await user.click(janetCheckbox);
      // Every child selected individually — John was never toggled directly,
      // but should read as fully checked, not cleared.
      expect(johnCheckbox.indeterminate).toBe(false);
      expect(johnCheckbox).toBeChecked();

      await user.click(janetCheckbox);
      expect(johnCheckbox.indeterminate).toBe(true);
      expect(johnCheckbox).not.toBeChecked();
    });

    it('clicking a parent while indeterminate selects the rest, rather than clearing what is already checked', async () => {
      type TreeData = TestData & { subRows?: TreeData[] };
      const treeData: TreeData[] = [
        {
          name: 'John',
          age: 30,
          subRows: [
            { name: 'Johnny', age: 5 },
            { name: 'Janet', age: 8 },
          ],
        },
      ];
      const user = userEvent.setup();
      const onSelectionChange = vi.fn();
      render(
        <AdvancedTable
          columns={testColumns}
          data={treeData}
          enableRowSelection
          onSelectionChange={onSelectionChange}
          rowKey="name"
        />,
      );
      await user.click(screen.getByRole('button', { name: 'Expand John' }));

      const johnCheckbox = screen.getByRole<HTMLInputElement>('checkbox', { name: /Select row 1/ });
      const johnnyCheckbox = within(screen.getByText('Johnny').closest('tr') as HTMLElement).getByRole('checkbox');
      const janetCheckbox = within(screen.getByText('Janet').closest('tr') as HTMLElement).getByRole('checkbox');

      // Select all via the parent, then individually clear one child — John's own
      // selection entry is now stale (still "selected" from the cascade) even though
      // the row reads as indeterminate.
      await user.click(johnCheckbox);
      await user.click(johnnyCheckbox);
      expect(johnCheckbox.indeterminate).toBe(true);
      expect(johnnyCheckbox).not.toBeChecked();
      expect(janetCheckbox).toBeChecked();

      // Clicking John while indeterminate must select the rest (Johnny), not clear
      // the sibling that's still checked (Janet).
      await user.click(johnCheckbox);
      expect(johnCheckbox.indeterminate).toBe(false);
      expect(johnCheckbox).toBeChecked();
      expect(johnnyCheckbox).toBeChecked();
      expect(janetCheckbox).toBeChecked();
      expect(onSelectionChange).toHaveBeenLastCalledWith(expect.arrayContaining(['John', 'John.Johnny', 'John.Janet']));
    });

    it('select-all agrees with the per-row checkboxes once every child of a parent is selected individually', async () => {
      type TreeData = TestData & { subRows?: TreeData[] };
      const treeData: TreeData[] = [
        {
          name: 'John',
          age: 30,
          subRows: [
            { name: 'Johnny', age: 5 },
            { name: 'Janet', age: 8 },
          ],
        },
      ];
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={treeData} enableRowSelection rowKey="name" />);
      await user.click(screen.getByRole('button', { name: 'Expand John' }));

      const selectAll = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows in current page' });
      const johnnyCheckbox = within(screen.getByText('Johnny').closest('tr') as HTMLElement).getByRole('checkbox');
      const janetCheckbox = within(screen.getByText('Janet').closest('tr') as HTMLElement).getByRole('checkbox');

      // John (the parent) is never toggled directly — only its two children are.
      await user.click(johnnyCheckbox);
      await user.click(janetCheckbox);

      // Every row's own checkbox reads as checked (including John's, via the subrows-selected
      // fallback), so select-all must agree rather than still showing indeterminate/unchecked.
      expect(screen.getByRole<HTMLInputElement>('checkbox', { name: /Select row 1/ })).toBeChecked();
      expect(selectAll.indeterminate).toBe(false);
      expect(selectAll).toBeChecked();
    });

    it('a parent that reads as checked only via its children (never toggled directly itself) can still be unchecked', async () => {
      type TreeData = TestData & { subRows?: TreeData[] };
      const treeData: TreeData[] = [
        {
          name: 'John',
          age: 30,
          subRows: [
            { name: 'Johnny', age: 5 },
            { name: 'Janet', age: 8 },
          ],
        },
      ];
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={treeData} enableRowSelection rowKey="name" />);
      await user.click(screen.getByRole('button', { name: 'Expand John' }));

      const johnCheckbox = screen.getByRole<HTMLInputElement>('checkbox', { name: /Select row 1/ });
      const johnnyCheckbox = within(screen.getByText('Johnny').closest('tr') as HTMLElement).getByRole('checkbox');
      const janetCheckbox = within(screen.getByText('Janet').closest('tr') as HTMLElement).getByRole('checkbox');

      // John (the parent) is never toggled directly — only its two children are — so its own raw
      // selection id is never set, even though it now reads as fully checked via aggregation.
      await user.click(johnnyCheckbox);
      await user.click(janetCheckbox);
      expect(johnCheckbox).toBeChecked();

      // Clicking a checkbox that reads as checked only through its children must still take
      // effect, clearing every descendant — not silently no-op because the parent's own raw id
      // was already "unselected".
      await user.click(johnCheckbox);
      expect(johnCheckbox).not.toBeChecked();
      expect(johnCheckbox.indeterminate).toBe(false);
      expect(johnnyCheckbox).not.toBeChecked();
      expect(janetCheckbox).not.toBeChecked();
    });

    it.each(['row', 'select-all'] as const)(
      'selects a filtered parent without selecting excluded children via %s',
      async selectionTarget => {
        type TreeData = TestData & { subRows?: TreeData[] };
        const data: TreeData[] = [
          { name: 'Parent', age: 40, subRows: [{ name: 'Child', age: 5 }] },
          { name: 'Elsewhere', age: 30 },
        ];
        const user = userEvent.setup();
        const onSelectionChange = vi.fn<(ids: string[]) => void>();
        const props = {
          columns: testColumns,
          data,
          defaultExpanded: ['Parent'],
          defaultSelectedRows: ['Elsewhere'],
          enableColumnFilter: true,
          enablePagination: false,
          enableRowSelection: true,
          onSelectionChange,
          rowKey: 'name',
        } satisfies AdvancedTableProps<TreeData>;
        const { rerender } = render(<AdvancedTable {...props} columnFilters={[{ id: 'name', value: 'Parent' }]} />);
        const checkboxForRow = (name: string) =>
          within(screen.getByText(name).closest('tr') as HTMLElement).getByRole<HTMLInputElement>('checkbox');
        const selectAll = () =>
          screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows in current page' });
        const control = selectionTarget === 'row' ? checkboxForRow('Parent') : selectAll();
        expect(screen.queryByText('Child')).not.toBeInTheDocument();

        await user.click(control);
        expect(checkboxForRow('Parent')).toBeChecked();
        expect(selectAll()).toBeChecked();
        expect(onSelectionChange).toHaveBeenLastCalledWith(['Elsewhere', 'Parent']);

        await user.click(control);
        expect(checkboxForRow('Parent')).not.toBeChecked();
        expect(onSelectionChange).toHaveBeenLastCalledWith(['Elsewhere']);
        await user.click(control);

        // Selecting elsewhere under another filter must retain the now-excluded parent selection.
        rerender(<AdvancedTable {...props} columnFilters={[{ id: 'name', value: 'Elsewhere' }]} />);
        await user.click(checkboxForRow('Elsewhere'));
        expect(onSelectionChange).toHaveBeenLastCalledWith(['Parent']);
        await user.click(checkboxForRow('Elsewhere'));
        expect(onSelectionChange).toHaveBeenLastCalledWith(['Parent', 'Elsewhere']);

        // Clearing the filter must not select the previously excluded child or claim the whole tree is checked.
        rerender(<AdvancedTable {...props} columnFilters={[]} />);
        expect(checkboxForRow('Child')).not.toBeChecked();
        expect(checkboxForRow('Elsewhere')).toBeChecked();
        expect(checkboxForRow('Parent')).not.toBeChecked();
        expect(checkboxForRow('Parent').indeterminate).toBe(true);
        expect(selectAll()).not.toBeChecked();
        expect(selectAll().indeterminate).toBe(true);
        expect(onSelectionChange).toHaveBeenLastCalledWith(['Parent', 'Elsewhere']);

        await user.click(checkboxForRow('Parent'));
        expect(checkboxForRow('Parent')).toBeChecked();
        expect(checkboxForRow('Child')).toBeChecked();
        expect(onSelectionChange).toHaveBeenLastCalledWith(['Parent', 'Elsewhere', 'Parent.Child']);
        await user.click(checkboxForRow('Child'));
        expect(checkboxForRow('Parent')).not.toBeChecked();
        expect(onSelectionChange).toHaveBeenLastCalledWith(['Elsewhere']);
      },
    );

    it.each([false, true])(
      'normalises selection using filtered descendants at every depth (grouping: %s)',
      async enableGrouping => {
        type TreeData = TestData & { subRows?: TreeData[] };
        const data: TreeData[] = [
          {
            name: 'Match parent',
            age: 40,
            subRows: [
              { name: 'Match child', age: 5, subRows: [{ name: 'Excluded grandchild', age: 2 }] },
              { name: 'Excluded sibling', age: 8 },
            ],
          },
        ];
        const user = userEvent.setup();
        const onSelectionChange = vi.fn<(ids: string[]) => void>();
        render(
          <AdvancedTable
            columns={testColumns}
            data={data}
            defaultColumnFilters={[{ id: 'name', value: 'Match' }]}
            defaultExpanded={true}
            defaultGrouping={enableGrouping ? ['age'] : []}
            enableColumnFilter
            enableGrouping={enableGrouping}
            enablePagination={false}
            enableRowSelection
            onSelectionChange={onSelectionChange}
            rowKey="name"
          />,
        );
        const checkboxForRow = (name: string) =>
          within(screen.getByText(name).closest('tr') as HTMLElement).getByRole<HTMLInputElement>('checkbox');
        expect(screen.queryByText('Excluded sibling')).not.toBeInTheDocument();
        expect(screen.queryByText('Excluded grandchild')).not.toBeInTheDocument();

        await user.click(checkboxForRow('Match parent'));
        expect(checkboxForRow('Match parent')).toBeChecked();
        expect(checkboxForRow('Match child')).toBeChecked();
        expect(onSelectionChange).toHaveBeenLastCalledWith(['Match parent', 'Match parent.Match child']);

        await user.click(checkboxForRow('Match child'));
        expect(checkboxForRow('Match parent')).not.toBeChecked();
        expect(checkboxForRow('Match child')).not.toBeChecked();
        expect(onSelectionChange).toHaveBeenLastCalledWith([]);
      },
    );

    it.each([false, true])(
      'selects and aggregates the full filtered pinned subtree (grouping: %s)',
      async enableGrouping => {
        type TreeData = TestData & { subRows?: TreeData[] };
        const treeData: TreeData[] = [
          {
            name: 'John',
            age: 30,
            subRows: [
              { name: 'Johnny', age: 5 },
              { name: 'Janet', age: 8, subRows: [{ name: 'Jules', age: 2 }] },
            ],
          },
        ];
        const user = userEvent.setup();
        const onSelectionChange = vi.fn<(ids: string[]) => void>();
        render(
          <AdvancedTable
            columns={testColumns}
            data={treeData}
            defaultColumnFilters={[{ id: 'name', value: 'John' }]}
            defaultExpanded={true}
            defaultGrouping={enableGrouping ? ['age'] : []}
            defaultPinnedRows={['John']}
            enableColumnFilter
            enableGrouping={enableGrouping}
            enablePagination={false}
            enableRowPinning
            enableRowSelection
            onSelectionChange={onSelectionChange}
            rowKey="name"
          />,
        );
        const checkboxForRow = (name: string) =>
          within(screen.getByText(name).closest('tr') as HTMLElement).getByRole<HTMLInputElement>('checkbox');
        const parent = checkboxForRow('John');
        const selectAll = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows in current page' });

        await user.click(checkboxForRow('Johnny'));
        expect(parent).not.toBeChecked();
        expect(parent.indeterminate).toBe(true);

        await user.click(parent);
        ['John', 'Johnny', 'Janet', 'Jules'].forEach(name => expect(checkboxForRow(name)).toBeChecked());
        expect(parent.indeterminate).toBe(false);
        expect(selectAll).toBeChecked();
        expect(new Set(onSelectionChange.mock.lastCall?.[0])).toEqual(
          new Set(['John', 'John.Johnny', 'John.Janet', 'John.Janet.Jules']),
        );

        await user.click(checkboxForRow('Janet'));
        expect(checkboxForRow('Janet')).not.toBeChecked();
        expect(checkboxForRow('Jules')).not.toBeChecked();
        expect(checkboxForRow('Johnny')).toBeChecked();
        expect(parent).not.toBeChecked();
        expect(parent.indeterminate).toBe(true);
        expect(selectAll).not.toBeChecked();

        await user.click(parent);
        expect(checkboxForRow('Jules')).toBeChecked();
        await user.click(parent);
        expect(onSelectionChange).toHaveBeenLastCalledWith([]);

        // Aggregation must also work without the parent's own selection bit.
        await user.click(checkboxForRow('Johnny'));
        await user.click(checkboxForRow('Janet'));
        expect(parent).toBeChecked();
        expect(parent.indeterminate).toBe(false);
        expect(selectAll).toBeChecked();
        await user.click(parent);
        expect(onSelectionChange).toHaveBeenLastCalledWith([]);

        // Unpinning restores ordinary filtered selection; excluded children stay excluded.
        await user.click(
          within(screen.getByText('John').closest('tr') as HTMLElement).getByRole('button', { name: /Unpin row/ }),
        );
        expect(screen.queryByText('Janet')).not.toBeInTheDocument();
        expect(screen.queryByText('Jules')).not.toBeInTheDocument();
        await user.click(checkboxForRow('John'));
        expect(onSelectionChange).toHaveBeenLastCalledWith(['John', 'John.Johnny']);
      },
    );
  });

  describe.each([
    { label: 'field', before: 'name' as const, after: 'age' as const },
    { label: 'function', before: (row: TestData) => row.name, after: (row: TestData) => String(row.age) },
  ])('row identity changes ($label)', ({ before, after }) => {
    it('uses the new IDs for selection without replacing data or remounting', async () => {
      const user = userEvent.setup();
      const onSelectionChange = vi.fn();
      const props = { columns: testColumns, data: testData, enableRowSelection: true, onSelectionChange };
      const checkbox = () => screen.getByRole('checkbox', { name: 'Select row 1' });
      const { rerender } = render(<AdvancedTable {...props} rowKey={before} />);

      await user.click(checkbox());
      expect(onSelectionChange).toHaveBeenLastCalledWith(['John']);
      expect(checkbox()).toBeChecked();
      rerender(<AdvancedTable {...props} caption="Updated caption" rowKey={before} />);
      expect(checkbox()).toBeChecked();

      rerender(<AdvancedTable {...props} rowKey={after} />);
      expect(checkbox()).not.toBeChecked();
      await user.click(checkbox());
      expect(onSelectionChange).toHaveBeenLastCalledWith(['30']);
      expect(checkbox()).toBeChecked();
      rerender(<AdvancedTable {...props} caption="Updated caption" rowKey={after} />);
      expect(checkbox()).toBeChecked();
      await user.click(checkbox());
      expect(onSelectionChange).toHaveBeenLastCalledWith([]);

      rerender(<AdvancedTable {...props} rowKey={before} />);
      await user.click(checkbox());
      expect(onSelectionChange).toHaveBeenLastCalledWith(['John']);
      expect(checkbox()).toBeChecked();
    });

    it('resolves controlled pins and nested expansion with the new IDs', async () => {
      type TreeData = TestData & { subRows?: TreeData[] };
      const user = userEvent.setup();
      const data: TreeData[] = [
        { name: 'John', age: 30, subRows: [{ name: 'Johnny', age: 5 }] },
        { name: 'Bob', age: 40 },
      ];
      const onPinnedRowsChange = vi.fn();
      const onExpandedChange = vi.fn();
      const props = {
        columns: testColumns,
        data,
        enablePagination: false,
        enableRowPinning: true,
        onExpandedChange,
        onPinnedRowsChange,
      };
      const { rerender } = render(
        <AdvancedTable {...props} expanded={['John']} pinnedRows={['Bob']} rowKey={before} />,
      );
      const originalPinnedBody = screen.getByRole('table').querySelector('tbody') as HTMLElement;
      expect(within(originalPinnedBody).getByText('Bob')).toBeInTheDocument();
      expect(screen.getByText('Johnny')).toBeInTheDocument();

      rerender(<AdvancedTable {...props} expanded={['30']} pinnedRows={['30']} rowKey={after} />);
      const pinnedBody = screen.getByRole('table').querySelector('tbody') as HTMLElement;
      expect(within(pinnedBody).getByText('John')).toBeInTheDocument();
      expect(within(pinnedBody).getByText('Johnny')).toBeInTheDocument();
      expect(within(pinnedBody).queryByText('Bob')).not.toBeInTheDocument();
      expect(screen.getAllByText('Bob')).toHaveLength(1);

      await user.click(screen.getByRole('button', { name: 'Collapse John' }));
      expect(onExpandedChange).toHaveBeenLastCalledWith([]);
      rerender(<AdvancedTable {...props} expanded={[]} pinnedRows={['30']} rowKey={after} />);
      expect(screen.queryByText('Johnny')).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Expand John' }));
      expect(onExpandedChange).toHaveBeenLastCalledWith(['30']);

      rerender(<AdvancedTable {...props} expanded={['30']} pinnedRows={['30']} rowKey={after} />);
      expect(screen.getByText('Johnny')).toBeInTheDocument();
      await user.click(
        within(screen.getByText('John').closest('tr') as HTMLElement).getByRole('button', { name: /Unpin row/ }),
      );
      expect(onPinnedRowsChange).toHaveBeenLastCalledWith([]);
      rerender(<AdvancedTable {...props} expanded={['30']} pinnedRows={[]} rowKey={after} />);
      expect(screen.getByText('Johnny')).toBeInTheDocument();
      await user.click(
        within(screen.getByText('Bob').closest('tr') as HTMLElement).getByRole('button', { name: /Pin row/ }),
      );
      expect(onPinnedRowsChange).toHaveBeenLastCalledWith(['40']);
    });
  });

  describe('row identity collisions', () => {
    type KeyedData = TestData & { id: string; subRows?: KeyedData[] };
    const checkboxFor = (name: string) =>
      within(screen.getByText(name).closest('tr') as HTMLElement).getByRole('checkbox');

    it('keeps tree paths distinct from dotted and percent-encoded root keys across controlled state', async () => {
      const user = userEvent.setup();
      const data: KeyedData[] = [
        { id: 'p', name: 'Parent', age: 30, subRows: [{ id: 'c', name: 'Child', age: 5 }] },
        { id: 'p.c', name: 'Dotted root', age: 40, subRows: [{ id: 'r', name: 'Root child', age: 6 }] },
        { id: 'p%2Ec', name: 'Percent root', age: 50 },
      ];
      const onSelectionChange = vi.fn();
      const onExpandedChange = vi.fn();
      const onPinnedRowsChange = vi.fn();
      const props = {
        columns: testColumns,
        data,
        enablePagination: false,
        enableRowPinning: true,
        enableRowSelection: true,
        expanded: ['p', 'p%2Ec'],
        onExpandedChange,
        onPinnedRowsChange,
        onSelectionChange,
        pinnedRows: ['p.c'],
        rowKey: 'id',
        selectedRows: ['p.c'],
      } satisfies AdvancedTableProps<KeyedData>;
      const { container, rerender } = render(<AdvancedTable<KeyedData> {...props} />);

      const pinnedBody = screen.getByText('Dotted root').closest('tbody') as HTMLElement;
      expect(screen.getByText('Child')).toBeInTheDocument();
      expect(within(pinnedBody).getByText('Root child')).toBeInTheDocument();
      expect(within(pinnedBody).queryByText('Child')).not.toBeInTheDocument();
      expect(checkboxFor('Child')).toBeChecked();
      expect(checkboxFor('Dotted root')).not.toBeChecked();
      expect(checkboxFor('Percent root')).not.toBeChecked();

      await user.click(checkboxFor('Dotted root'));
      expect(onSelectionChange).toHaveBeenLastCalledWith(['p.c', 'p%2Ec', 'p%2Ec.r']);
      expect(checkboxFor('Dotted root')).not.toBeChecked();
      rerender(<AdvancedTable<KeyedData> {...props} selectedRows={['p.c', 'p%2Ec', 'p%2Ec.r']} />);
      expect(checkboxFor('Dotted root')).toBeChecked();
      expect(checkboxFor('Root child')).toBeChecked();
      expect(checkboxFor('Child')).toBeChecked();
      expect(checkboxFor('Percent root')).not.toBeChecked();
      await user.click(checkboxFor('Percent root'));
      expect(onSelectionChange).toHaveBeenLastCalledWith(['p.c', 'p%2Ec', 'p%2Ec.r', 'p%252Ec']);

      await user.click(screen.getByRole('button', { name: 'Collapse Dotted root' }));
      expect(onExpandedChange).toHaveBeenLastCalledWith(['p']);
      rerender(<AdvancedTable<KeyedData> {...props} expanded={['p']} />);
      expect(screen.queryByText('Root child')).not.toBeInTheDocument();
      expect(screen.getByText('Child')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Expand Dotted root' }));
      expect(onExpandedChange).toHaveBeenLastCalledWith(['p', 'p%2Ec']);
      rerender(<AdvancedTable<KeyedData> {...props} />);

      await user.click(
        within(screen.getByText('Dotted root').closest('tr') as HTMLElement).getByRole('button', { name: /Unpin row/ }),
      );
      expect(onPinnedRowsChange).toHaveBeenLastCalledWith([]);
      rerender(<AdvancedTable<KeyedData> {...props} pinnedRows={[]} />);
      expect(screen.getByText('Child')).toBeInTheDocument();
      await user.click(
        within(screen.getByText('Dotted root').closest('tr') as HTMLElement).getByRole('button', { name: /Pin row/ }),
      );
      expect(onPinnedRowsChange).toHaveBeenLastCalledWith(['p.c']);

      const ids = Array.from(container.querySelectorAll('[id]'), element => element.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('separates data keys from generated group IDs for pinning, selection and expansion', async () => {
      const user = userEvent.setup();
      const data: KeyedData[] = [
        { id: 'age:30', name: 'Special root', age: 30 },
        { id: 'other', name: 'Other member', age: 30 },
        { id: 'age%3A30', name: 'Percent root', age: 40 },
      ];
      const onSelectionChange = vi.fn();
      const onExpandedChange = vi.fn();
      const onPinnedRowsChange = vi.fn();
      const { container } = render(
        <AdvancedTable<KeyedData>
          columns={testColumns}
          data={data}
          defaultExpanded={['age:30', 'age:40', 'age%3A30']}
          defaultGrouping={['age']}
          defaultPinnedRows={['age:30']}
          defaultSelectedRows={['age%3A30']}
          enableGrouping
          enablePagination={false}
          enableRowPinning
          enableRowSelection
          onExpandedChange={onExpandedChange}
          onPinnedRowsChange={onPinnedRowsChange}
          onSelectionChange={onSelectionChange}
          renderDetailPanel={row => <p>Details for {row.name}</p>}
          rowKey="id"
        />,
      );

      const pinnedBody = screen.getByText('Special root').closest('tbody') as HTMLElement;
      expect(within(pinnedBody).getByText('Details for Special root')).toBeInTheDocument();
      expect(within(pinnedBody).queryByText(/Age: 30/)).not.toBeInTheDocument();
      expect(checkboxFor('Special root')).toBeChecked();
      expect(checkboxFor('Other member')).not.toBeChecked();
      expect(checkboxFor('Percent root')).not.toBeChecked();
      await user.click(checkboxFor('Special root'));
      expect(onSelectionChange).toHaveBeenLastCalledWith([]);
      await user.click(checkboxFor('Special root'));
      expect(onSelectionChange).toHaveBeenLastCalledWith(['age%3A30']);
      await user.click(checkboxFor('Percent root'));
      expect(onSelectionChange).toHaveBeenLastCalledWith(['age%3A30', 'age%253A30']);

      await user.click(screen.getByRole('button', { name: 'Collapse Age: 30' }));
      expect(onExpandedChange).toHaveBeenLastCalledWith(['age:40', 'age%3A30']);
      expect(screen.queryByText('Other member')).not.toBeInTheDocument();
      expect(screen.getByText('Details for Special root')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Collapse Special root' }));
      expect(onExpandedChange).toHaveBeenLastCalledWith(['age:40']);
      expect(screen.queryByText('Details for Special root')).not.toBeInTheDocument();
      expect(screen.getByText('Special root')).toBeInTheDocument();
      await user.click(
        within(screen.getByText('Special root').closest('tr') as HTMLElement).getByRole('button', {
          name: /Unpin row/,
        }),
      );
      expect(onPinnedRowsChange).toHaveBeenLastCalledWith([]);
      expect(screen.queryByText('Special root')).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Expand Age: 30' }));
      expect(screen.getByText('Special root')).toBeInTheDocument();
      expect(screen.getByText('Other member')).toBeInTheDocument();
      const ids = Array.from(container.querySelectorAll('[id]'), element => element.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('also keeps generated index IDs separate from group IDs when no rowKey is supplied', async () => {
      const user = userEvent.setup();
      const data = [{ name: 'Root-0', age: 30, subRows: [{ name: 'Child', age: 5 }] }];
      render(
        <AdvancedTable
          columns={testColumns}
          data={data}
          defaultGrouping={['name']}
          enableGrouping
          enablePagination={false}
          id="name:Root"
        />,
      );
      await user.click(screen.getByRole('button', { name: 'Collapse Root-0' }));
      expect(screen.getByText('Root-0')).toBeInTheDocument();
      expect(screen.queryByText('Child')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Collapse Name: Root-0' })).toHaveAttribute('aria-expanded', 'true');
      await user.click(screen.getByRole('button', { name: 'Expand Root-0' }));
      expect(screen.getByText('Child')).toBeInTheDocument();
    });
  });

  describe('row pinning', () => {
    type TreeData = TestData & { subRows?: TreeData[] };
    const treeData: TreeData[] = [
      {
        name: 'John',
        age: 30,
        subRows: [
          { name: 'Johnny', age: 5 },
          { name: 'Janet', age: 8 },
        ],
      },
      { name: 'Bob', age: 40 },
    ];

    // Names in body order, read from the second cell (first cell is the pin
    // toggle) of each tbody row, across every tbody (pinned + main).
    const allBodyOrder = () => {
      const tbodies = screen.getByRole('table').querySelectorAll('tbody');
      return Array.from(tbodies).flatMap(tbody =>
        within(tbody)
          .getAllByRole('row')
          .map(row => within(row).getAllByRole('cell')[1]?.textContent),
      );
    };

    it('pin toggle moves a row into the pinned section above the body', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableRowPinning rowKey="name" />);
      expect(allBodyOrder()).toEqual(['John', 'Jane', 'Bob']);

      await user.click(screen.getByRole('button', { name: 'Pin row 3' }));
      // Bob (row 3) is lifted above the other, unpinned rows.
      expect(allBodyOrder()).toEqual(['Bob', 'John', 'Jane']);
    });

    it('unpinning returns the row to its natural position', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableRowPinning rowKey="name" />);

      await user.click(screen.getByRole('button', { name: 'Pin row 3' }));
      expect(allBodyOrder()).toEqual(['Bob', 'John', 'Jane']);

      await user.click(screen.getByRole('button', { name: 'Unpin row 3' }));
      expect(allBodyOrder()).toEqual(['John', 'Jane', 'Bob']);
    });

    it('pinning a row pins its sub-rows with it', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={treeData} enableRowPinning rowKey="name" />);

      await user.click(screen.getByRole('button', { name: 'Expand John' }));
      expect(screen.getByText('Johnny')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Pin row 1' }));
      // John and its sub-rows all render in the leading (pinned) tbody.
      const pinnedBody = screen.getByRole('table').querySelectorAll('tbody')[0];
      expect(within(pinnedBody).getByText('John')).toBeInTheDocument();
      expect(within(pinnedBody).getByText('Johnny')).toBeInTheDocument();
      expect(within(pinnedBody).getByText('Janet')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Collapse John' }));
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.queryByText('Johnny')).not.toBeInTheDocument();
      expect(screen.queryByText('Janet')).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Expand John' }));
      expect(screen.getByText('Johnny')).toBeInTheDocument();
      expect(screen.getByText('Janet')).toBeInTheDocument();
    });

    it.each([false, true])(
      'expands retained pinned children when none match the filter (grouped: %s)',
      async grouped => {
        const user = userEvent.setup();
        const data: TreeData[] = [
          {
            name: 'Parent',
            age: 30,
            subRows: [
              { name: 'ChildB', age: 8, subRows: [{ name: 'Grandchild', age: 2 }] },
              { name: 'ChildA', age: 5 },
            ],
          },
        ];
        const props = {
          columns: testColumns,
          data,
          defaultExpanded: grouped ? ['age:30'] : [],
          defaultGrouping: grouped ? ['age'] : [],
          defaultPinnedRows: ['Parent'],
          enableColumnFilter: true,
          enableGrouping: grouped,
          enablePagination: false,
          enableRowPinning: true,
          rowKey: 'name',
        } satisfies AdvancedTableProps<TreeData>;
        const { rerender } = render(<AdvancedTable {...props} columnFilters={[{ id: 'name', value: 'Parent' }]} />);

        const expandButton = screen.getByRole('button', { name: 'Expand Parent' });
        expect(expandButton).toHaveAttribute('aria-expanded', 'false');
        expect(expandButton).not.toHaveAttribute('aria-controls');
        expect(screen.queryByText('ChildB')).not.toBeInTheDocument();
        await user.click(expandButton);

        const collapseButton = screen.getByRole('button', { name: 'Collapse Parent' });
        expect(collapseButton).toHaveAttribute('aria-expanded', 'true');
        const children = ['ChildB', 'ChildA'].map(name => screen.getByText(name).closest('tr') as HTMLElement);
        expect(collapseButton.getAttribute('aria-controls')?.split(' ')).toEqual(children.map(row => row.id));
        expect(screen.queryByText('Grandchild')).not.toBeInTheDocument();

        // The same rule applies to nested pinned parents, without revealing collapsed descendants early.
        await user.click(screen.getByRole('button', { name: 'Expand ChildB' }));
        expect(screen.getByRole('button', { name: 'Collapse ChildB' })).toHaveAttribute(
          'aria-controls',
          screen.getByText('Grandchild').closest('tr')?.id,
        );
        await user.click(collapseButton);
        expect(screen.queryByText('ChildB')).not.toBeInTheDocument();
        expect(screen.queryByText('Grandchild')).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Expand Parent' }));
        expect(screen.getByText('Grandchild')).toBeInTheDocument();

        // Rebuilding the filtered tree must preserve controls and all retained child references.
        for (const value of ['', 'Parent', 'No match', 'Parent']) {
          rerender(<AdvancedTable {...props} columnFilters={value ? [{ id: 'name', value }] : []} />);
          expect(screen.getByRole('button', { name: 'Collapse Parent' })).toHaveAttribute(
            'aria-controls',
            children.map(row => row.id).join(' '),
          );
          expect(screen.getByText('Grandchild')).toBeInTheDocument();
        }

        // Unpinned rows still use filtered children, not the complete pinned subtree.
        await user.click(
          within(screen.getByText('Parent').closest('tr') as HTMLElement).getByRole('button', { name: /Unpin row/ }),
        );
        expect(screen.queryByRole('button', { name: 'Collapse Parent' })).not.toBeInTheDocument();
        expect(screen.queryByText('ChildA')).not.toBeInTheDocument();
        expect(screen.queryByText('ChildB')).not.toBeInTheDocument();
        rerender(<AdvancedTable {...props} columnFilters={[]} />);
        expect(screen.getByRole('button', { name: 'Collapse Parent' })).toBeInTheDocument();
        expect(screen.getByText('ChildA')).toBeInTheDocument();
      },
    );

    it.each([false, true])(
      'keeps group-adjusted depth for retained pinned expansion (initially filtered: %s)',
      async initiallyFiltered => {
        const user = userEvent.setup();
        const data: TreeData[] = [
          {
            name: 'Parent',
            age: 30,
            subRows: [
              { name: 'Child', age: 8, subRows: [{ name: 'Grandchild', age: 2 }] },
              { name: 'Restricted child', age: 5, subRows: [{ name: 'Restricted grandchild', age: 1 }] },
            ],
          },
          { name: 'Other', age: 40 },
        ];
        const props = {
          columns: testColumns,
          data,
          defaultExpanded: ['age:30', 'age:40', 'Parent'],
          defaultGrouping: ['age'],
          defaultPinnedRows: ['Parent'],
          enableColumnFilter: true,
          enableGrouping: true,
          enablePagination: false,
          enableRowPinning: true,
          getRowCanExpand: (row: TreeData, { depth }: { depth: number }) =>
            (row.name === 'Parent' && depth === 1) || (row.name === 'Child' && depth === 2),
          rowKey: 'name',
        } satisfies AdvancedTableProps<TreeData>;
        const { rerender } = render(
          <AdvancedTable {...props} columnFilters={initiallyFiltered ? [{ id: 'name', value: 'Parent' }] : []} />,
        );

        await user.click(screen.getByRole('button', { name: 'Collapse Parent' }));
        expect(screen.queryByText('Child')).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Expand Parent' }));
        expect(screen.getByText('Child')).toBeInTheDocument();

        for (const value of ['Parent', 'Other', '']) {
          // Cover a pruned parent, a wholly excluded pinned tree and the unfiltered grouped row.
          rerender(<AdvancedTable {...props} columnFilters={value ? [{ id: 'name', value }] : []} />);
          const parentButton = screen.getByRole('button', { name: 'Collapse Parent' });
          const children = ['Child', 'Restricted child'].map(name => screen.getByText(name).closest('tr'));
          expect(parentButton.getAttribute('aria-controls')?.split(' ')).toEqual(children.map(row => row?.id));
          expect(
            screen.queryByRole('button', { name: /^(Expand|Collapse) Restricted child$/ }),
          ).not.toBeInTheDocument();
          expect(screen.queryByText('Restricted grandchild')).not.toBeInTheDocument();
          expect(screen.queryByText('Grandchild')).not.toBeInTheDocument();

          await user.click(screen.getByRole('button', { name: 'Expand Child' }));
          const grandchild = screen.getByText('Grandchild').closest('tr');
          expect(screen.getByRole('button', { name: 'Collapse Child' })).toHaveAttribute(
            'aria-controls',
            grandchild?.id,
          );
          await user.click(parentButton);
          expect(screen.queryByText('Child')).not.toBeInTheDocument();
          expect(screen.queryByText('Grandchild')).not.toBeInTheDocument();
          await user.click(screen.getByRole('button', { name: 'Expand Parent' }));
          expect(screen.getByText('Grandchild')).toBeInTheDocument();
          await user.click(screen.getByRole('button', { name: 'Collapse Child' }));
          expect(screen.queryByText('Grandchild')).not.toBeInTheDocument();
        }

        rerender(<AdvancedTable {...props} columnFilters={[{ id: 'name', value: 'Parent' }]} />);
        await user.click(
          within(screen.getByText('Parent').closest('tr') as HTMLElement).getByRole('button', { name: /Unpin row/ }),
        );
        expect(screen.queryByText('Child')).not.toBeInTheDocument();
        // An explicit predicate can still allow the unpinned filtered parent, but not restore hidden children.
        await user.click(screen.getByRole('button', { name: 'Collapse Parent' }));
        await user.click(screen.getByRole('button', { name: 'Expand Parent' }));
        expect(screen.queryByText('Child')).not.toBeInTheDocument();
      },
    );

    it.each([false, true])(
      'preserves all-expanded filtered pinned trees when an unrelated row collapses (grouped: %s)',
      async grouped => {
        const user = userEvent.setup();
        const data: TreeData[] = [
          {
            name: 'Pinned parent',
            age: 30,
            subRows: [{ name: 'Pinned child', age: 8, subRows: [{ name: 'Pinned grandchild', age: 2 }] }],
          },
          { name: 'Matching parent', age: 40, subRows: [{ name: 'Matching child', age: 5 }] },
        ];
        render(
          <AdvancedTable
            columnFilters={[{ id: 'name', value: 'Matching' }]}
            columns={testColumns}
            data={data}
            defaultExpanded={true}
            defaultGrouping={grouped ? ['age'] : []}
            defaultPinnedRows={['Pinned parent']}
            enableColumnFilter
            enableGrouping={grouped}
            enablePagination={false}
            enableRowPinning
            rowKey="name"
          />,
        );
        expect(screen.getByText('Pinned grandchild')).toBeInTheDocument();
        expect(screen.getByText('Matching child')).toBeInTheDocument();

        await user.click(
          screen.getByRole('button', { name: grouped ? 'Collapse Age: 40' : 'Collapse Matching parent' }),
        );
        expect(screen.queryByText('Matching child')).not.toBeInTheDocument();
        expect(screen.getByText('Pinned child')).toBeInTheDocument();
        expect(screen.getByText('Pinned grandchild')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Collapse Pinned child' }));
        expect(screen.queryByText('Pinned grandchild')).not.toBeInTheDocument();
        expect(screen.getByText('Pinned child')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Expand Pinned child' }));
        expect(screen.getByText('Pinned grandchild')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Collapse Pinned parent' }));
        expect(screen.queryByText('Pinned child')).not.toBeInTheDocument();
        expect(screen.queryByText('Pinned grandchild')).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Expand Pinned parent' }));
        expect(screen.getByText('Pinned grandchild')).toBeInTheDocument();
        expect(screen.queryByText('Matching child')).not.toBeInTheDocument();
      },
    );

    it('allows a controlled all-expanded filtered pinned parent to collapse first', async () => {
      const user = userEvent.setup();
      const onExpandedChange = vi.fn<NonNullable<AdvancedTableProps<TreeData>['onExpandedChange']>>();
      const props = {
        columnFilters: [{ id: 'name', value: 'Bob' }],
        columns: testColumns,
        data: treeData,
        defaultPinnedRows: ['John'],
        enableColumnFilter: true,
        enablePagination: false,
        enableRowPinning: true,
        onExpandedChange,
        rowKey: 'name',
      } satisfies AdvancedTableProps<TreeData>;
      const { rerender } = render(<AdvancedTable {...props} expanded={true} />);

      await user.click(screen.getByRole('button', { name: 'Collapse John' }));
      const next = onExpandedChange.mock.lastCall?.[0];
      expect(next).toEqual(expect.arrayContaining(['Bob', 'John.Johnny', 'John.Janet']));
      expect(next).not.toContain('John');
      // Controlled state only changes when the consumer feeds the new IDs back.
      expect(screen.getByText('Johnny')).toBeInTheDocument();
      rerender(<AdvancedTable {...props} expanded={next} />);
      expect(screen.queryByText('Johnny')).not.toBeInTheDocument();
      expect(screen.queryByText('Janet')).not.toBeInTheDocument();
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
    });

    it('respects an explicit expansion restriction on a filtered pinned parent', () => {
      render(
        <AdvancedTable
          columnFilters={[{ id: 'name', value: 'John' }]}
          columns={testColumns}
          data={treeData}
          defaultPinnedRows={['John']}
          enableColumnFilter
          enableRowPinning
          getRowCanExpand={row => row.name !== 'John'}
          rowKey="name"
        />,
      );
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Expand John' })).not.toBeInTheDocument();
      expect(screen.queryByText('Johnny')).not.toBeInTheDocument();
      expect(screen.queryByText('Janet')).not.toBeInTheDocument();
    });

    it('pinned rows remain visible across sorting and pagination', async () => {
      const user = userEvent.setup();
      const manyRows: TestData[] = Array.from({ length: 12 }, (_, i) => ({ name: `Person ${i}`, age: 20 + i }));
      render(<AdvancedTable columns={testColumns} data={manyRows} enableRowPinning enableSorting rowKey="name" />);

      await user.click(screen.getByRole('button', { name: 'Pin row 1' }));
      expect(screen.getByText('Person 0')).toBeInTheDocument();

      // Sorting the (unpinned) rows still leaves the pinned row visible.
      await user.click(within(screen.getAllByRole('columnheader')[1]).getByRole('button'));
      expect(screen.getByText('Person 0')).toBeInTheDocument();

      // Paginating away from the pinned row's "natural" page still shows it.
      await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
      expect(screen.getByText('Person 0')).toBeInTheDocument();
    });

    it.each([0, ''] as const)('supports a falsy rowKey (%s) for selection, expansion and pinning', async rowKey => {
      type KeyedData = TestData & { 0: string; '': string; subRows?: KeyedData[] };
      const user = userEvent.setup();
      const data: KeyedData[] = [
        {
          0: 'parent',
          '': 'parent',
          name: 'Parent',
          age: 30,
          subRows: [{ 0: 'child', '': 'child', name: 'Child', age: 5 }],
        },
      ];
      const onSelectionChange = vi.fn();
      const onPinnedRowsChange = vi.fn();
      render(
        <AdvancedTable<KeyedData>
          columns={testColumns}
          data={data}
          defaultPinnedRows={['parent']}
          enableRowPinning
          enableRowSelection
          onPinnedRowsChange={onPinnedRowsChange}
          onSelectionChange={onSelectionChange}
          rowKey={rowKey}
        />,
      );
      expect(screen.getByRole('button', { name: 'Unpin row 1' })).toBeInTheDocument();
      const checkbox = screen.getByRole('checkbox', { name: 'Select row 1 and collapsed rows' });
      await user.click(checkbox);
      expect(checkbox).toBeChecked();
      expect(onSelectionChange).toHaveBeenLastCalledWith(['parent', 'parent.child']);
      await user.click(screen.getByRole('button', { name: 'Expand Parent' }));
      const childRow = screen.getByText('Child').closest('tr') as HTMLElement;
      expect(within(childRow).getByRole('checkbox')).toBeChecked();
      await user.click(within(childRow).getByRole('checkbox'));
      expect(onSelectionChange).toHaveBeenLastCalledWith([]);
      await user.click(screen.getByRole('button', { name: 'Unpin row 1' }));
      expect(onPinnedRowsChange).toHaveBeenLastCalledWith([]);
      await user.click(screen.getByRole('button', { name: 'Pin row 1' }));
      expect(onPinnedRowsChange).toHaveBeenLastCalledWith(['parent']);
      expect(screen.getByText('Child')).toBeInTheDocument();
    });

    it('pinned section preserves valid table semantics for assistive technology', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableRowPinning rowKey="name" />);

      await user.click(screen.getByRole('button', { name: 'Pin row 1' }));
      const table = screen.getByRole('table');
      // The pinned row still shows up as a real `row` in the table's a11y tree.
      const rows = within(table).getAllByRole('row');
      const pinnedRow = screen.getByText('John').closest('tr');
      expect(rows).toContain(pinnedRow);
    });

    it('controlled pinning: renders from the pinnedRows prop and emits onPinnedRowsChange', async () => {
      const user = userEvent.setup();
      const onPinnedRowsChange = vi.fn();
      const { rerender } = render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          enableRowPinning
          onPinnedRowsChange={onPinnedRowsChange}
          pinnedRows={[]}
          rowKey="name"
        />,
      );
      expect(allBodyOrder()).toEqual(['John', 'Jane', 'Bob']);

      await user.click(screen.getByRole('button', { name: 'Pin row 3' }));
      expect(onPinnedRowsChange).toHaveBeenCalledWith(['Bob']);
      // Controlled: doesn't pin on its own until the prop is fed back.
      expect(allBodyOrder()).toEqual(['John', 'Jane', 'Bob']);

      rerender(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          enableRowPinning
          onPinnedRowsChange={onPinnedRowsChange}
          pinnedRows={['Bob']}
          rowKey="name"
        />,
      );
      expect(allBodyOrder()).toEqual(['Bob', 'John', 'Jane']);
    });

    it('a pinned row stays visible when it no longer matches an active column filter', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnFilter enableRowPinning rowKey="name" />);

      await user.click(screen.getByRole('button', { name: 'Pin row 1' }));
      expect(screen.getByText('John')).toBeInTheDocument();

      // Filter the Name column for a value John doesn't match.
      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      const filterInput = await screen.findByRole('textbox');
      await user.type(filterInput, 'Jane');

      // John no longer matches the filter, but stays visible since it's pinned.
      expect(screen.getByText('John')).toBeInTheDocument();
    });

    it.each([
      { kind: 'leaf', data: testData },
      { kind: 'parent with sub-rows', data: treeData },
    ])('retains a pinned $kind when filtering removes its group', async ({ data }) => {
      const user = userEvent.setup();
      const props = {
        columns: testColumns,
        data,
        defaultGrouping: ['age'],
        defaultPinnedRows: ['John'],
        enableColumnFilter: true,
        enableGrouping: true,
        enableRowPinning: true,
        rowKey: 'name' as const,
      };
      const { rerender } = render(<AdvancedTable {...props} columnFilters={[]} />);

      rerender(<AdvancedTable {...props} columnFilters={[{ id: 'name', value: 'Bob' }]} />);

      const pinnedBody = screen.getByRole('table').querySelectorAll('tbody')[0];
      expect(within(pinnedBody).getByText('John')).toBeInTheDocument();
      expect(screen.getAllByText('John')).toHaveLength(1);
      expect(screen.getByText('Bob')).toBeInTheDocument();
      expect(screen.queryByText(/Age: 30/, { selector: 'div' })).not.toBeInTheDocument();
      if (data === treeData) {
        expect(within(pinnedBody).getByText('Johnny')).toBeInTheDocument();
        expect(within(pinnedBody).getByText('Janet')).toBeInTheDocument();
      }

      // No matching groups must still retain the pinned row, and clearing the filter must not duplicate it.
      rerender(<AdvancedTable {...props} columnFilters={[{ id: 'name', value: 'No match' }]} />);
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.queryByText('Bob')).not.toBeInTheDocument();
      rerender(<AdvancedTable {...props} columnFilters={[]} />);
      expect(screen.getAllByText('John')).toHaveLength(1);
      expect(screen.getByText('Bob')).toBeInTheDocument();

      // A row retained outside its former group remains interactive, not just visible.
      rerender(<AdvancedTable {...props} columnFilters={[{ id: 'name', value: 'Bob' }]} />);
      const johnRow = screen.getByText('John').closest('tr') as HTMLElement;
      await user.click(within(johnRow).getByRole('button', { name: /Unpin row/ }));
      expect(screen.queryByText('John')).not.toBeInTheDocument();
      expect(screen.queryByText('Johnny')).not.toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
      rerender(<AdvancedTable {...props} columnFilters={[]} />);
      expect(screen.getAllByText('John')).toHaveLength(1);
      expect(
        within(screen.getByText('John').closest('tr') as HTMLElement).getByRole('button', { name: /Pin row/ }),
      ).toBeInTheDocument();
    });

    it.each([false, undefined])(
      'retains grouped pinned rows when switching to client filtering (manualFiltering: %s)',
      async manualFiltering => {
        const user = userEvent.setup();
        const props = {
          columnFilters: [{ id: 'name', value: 'Bob' }],
          columns: testColumns,
          data: testData,
          defaultGrouping: ['age'],
          defaultPinnedRows: ['John'],
          enableColumnFilter: true,
          enableGrouping: true,
          enablePagination: false,
          enableRowPinning: true,
          rowKey: 'name',
        } satisfies AdvancedTableProps<TestData>;
        const { rerender } = render(<AdvancedTable {...props} manualFiltering />);
        expect(screen.getByText('Jane')).toBeInTheDocument();

        // Only the filtering mode changes; all data, grouping and filter references stay stable.
        rerender(<AdvancedTable {...props} manualFiltering={manualFiltering} />);
        const pinnedBody = screen.getByRole('table').querySelectorAll('tbody')[0];
        expect(within(pinnedBody).getByText('John')).toBeInTheDocument();
        expect(screen.getAllByText('John')).toHaveLength(1);
        expect(screen.getByText('Bob')).toBeInTheDocument();
        expect(screen.getByText(/Age: 40/, { selector: 'div' })).toBeInTheDocument();
        expect(screen.queryByText('Jane')).not.toBeInTheDocument();

        rerender(<AdvancedTable {...props} manualFiltering />);
        expect(screen.getAllByText('John')).toHaveLength(1);
        expect(screen.getByText('Jane')).toBeInTheDocument();

        rerender(<AdvancedTable {...props} manualFiltering={manualFiltering} />);
        const johnRow = screen.getByText('John').closest('tr') as HTMLElement;
        await user.click(within(johnRow).getByRole('button', { name: /Unpin row/ }));
        expect(screen.queryByText('John')).not.toBeInTheDocument();
        expect(screen.queryByText('Jane')).not.toBeInTheDocument();
        expect(screen.getByText('Bob')).toBeInTheDocument();
      },
    );

    it.each([
      { kind: 'leaf', data: [testData[0], { name: 'Jane', age: 30 }, testData[2]] },
      {
        kind: 'parent with sub-rows',
        data: [
          {
            name: 'John',
            age: 30,
            subRows: [
              { name: 'Johnny', age: 5, subRows: [{ name: 'Grandchild', age: 2 }] },
              { name: 'Janet', age: 8 },
            ],
          },
          { name: 'Jane', age: 30 },
          testData[2],
        ],
      },
    ])('retains a pinned $kind when its group collapses', async ({ data }) => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={data}
          defaultGrouping={['age']}
          defaultPinnedRows={['John']}
          enableGrouping
          enablePagination={false}
          enableRowPinning
          rowKey="name"
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Collapse Age: 30' }));
      const pinnedBody = screen.getByRole('table').querySelectorAll('tbody')[0];
      expect(within(pinnedBody).getByText('John')).toBeInTheDocument();
      expect(screen.getAllByText('John')).toHaveLength(1);
      expect(screen.queryByText('Jane')).not.toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();

      if ('subRows' in data[0]) {
        expect(within(pinnedBody).getByText('Johnny')).toBeInTheDocument();
        expect(within(pinnedBody).getByText('Janet')).toBeInTheDocument();
        expect(within(pinnedBody).getByText('Grandchild')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Collapse John' }));
        expect(screen.queryByText('Johnny')).not.toBeInTheDocument();
        expect(screen.queryByText('Janet')).not.toBeInTheDocument();
        expect(screen.queryByText('Grandchild')).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Expand John' }));
        expect(screen.getByText('Johnny')).toBeInTheDocument();
        expect(screen.getByText('Janet')).toBeInTheDocument();
        expect(screen.getByText('Grandchild')).toBeInTheDocument();
      }

      await user.click(screen.getByRole('button', { name: 'Expand Age: 30' }));
      expect(screen.getAllByText('John')).toHaveLength(1);
      expect(screen.getByText('Jane')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Collapse Age: 30' }));
      const johnRow = screen.getByText('John').closest('tr') as HTMLElement;
      await user.click(within(johnRow).getByRole('button', { name: /Unpin row/ }));
      expect(screen.queryByText('John')).not.toBeInTheDocument();
      expect(screen.queryByText('Johnny')).not.toBeInTheDocument();
      expect(screen.queryByText('Janet')).not.toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Expand Age: 30' }));
      expect(screen.getAllByText('John')).toHaveLength(1);
      expect(screen.getByText('Jane')).toBeInTheDocument();
    });

    it('retains pinned rows across page changes, regrouping and ungrouping', async () => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          defaultGrouping={['age']}
          defaultPagination={{ pageIndex: 0, pageSize: 1 }}
          defaultPinnedRows={['John']}
          enableGrouping
          enableRowPinning
          pageSizeOptions={[1, 10]}
          rowKey="name"
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
      expect(screen.getAllByText('John')).toHaveLength(1);
      expect(screen.getByText('Jane')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      await user.click(screen.getByRole('menuitem', { name: 'Group by Name' }));
      await user.keyboard('{Escape}');
      expect(screen.getAllByText('John')).toHaveLength(1);
      expect(screen.getByText(/Name: Jane/, { selector: 'div' })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      await user.click(screen.getByRole('menuitem', { name: 'Ungroup' }));
      await user.keyboard('{Escape}');
      expect(screen.getAllByText('John')).toHaveLength(1);
      expect(screen.getByText('Jane')).toBeInTheDocument();
      expect(screen.queryByText(/Name: Jane/, { selector: 'div' })).not.toBeInTheDocument();

      const johnRow = screen.getByText('John').closest('tr') as HTMLElement;
      await user.click(within(johnRow).getByRole('button', { name: /Unpin row/ }));
      expect(screen.queryByText('John')).not.toBeInTheDocument();
      expect(screen.getByText('Jane')).toBeInTheDocument();
    });

    it('a pinned row filtered out of the center rows still gets an accessible name on its toggle', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableColumnFilter enableRowPinning rowKey="name" />);

      await user.click(screen.getByRole('button', { name: 'Pin row 1' }));

      await user.click(screen.getByRole('button', { name: 'Name column menu' }));

      const filterInput = await screen.findByRole('textbox');
      await user.type(filterInput, 'Jane');
      await user.keyboard('{Escape}');

      // John's own toggle still has a real, non-broken accessible name (not "Pin row 0").
      expect(screen.getByRole('button', { name: 'Unpin row 1' })).toBeInTheDocument();
    });
  });

  describe('expanding and detail panel', () => {
    type TreeData = TestData & { subRows?: TreeData[] };
    const treeData: TreeData[] = [
      {
        name: 'John',
        age: 30,
        subRows: [
          { name: 'Johnny', age: 5 },
          { name: 'Janet', age: 8 },
        ],
      },
      { name: 'Bob', age: 40 },
    ];
    const paginationModes = [
      { mode: 'client-side', enablePagination: true, manualPagination: false },
      { mode: 'disabled', enablePagination: false, manualPagination: false },
      { mode: 'manual', enablePagination: true, manualPagination: true },
    ];

    it.each(paginationModes)(
      'expand control reveals nested sub-rows with $mode pagination',
      async ({ enablePagination, manualPagination }) => {
        const user = userEvent.setup();
        render(
          <AdvancedTable
            columns={testColumns}
            data={treeData}
            enablePagination={enablePagination}
            manualPagination={manualPagination}
            rowKey="name"
          />,
        );

        // Sub-rows aren't in the DOM until expanded
        expect(screen.queryByText('Johnny')).not.toBeInTheDocument();
        expect(screen.queryByText('Janet')).not.toBeInTheDocument();
        // A leaf row (not nested, no subRows) offers no expand control at all.
        expect(screen.queryByRole('button', { name: /Bob/ })).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Expand John' }));
        expect(screen.getByText('Johnny')).toBeInTheDocument();
        expect(screen.getByText('Janet')).toBeInTheDocument();
      },
    );

    it.each(paginationModes)(
      'expanded rows collapse and re-expand with $mode pagination',
      async ({ enablePagination, manualPagination }) => {
        const user = userEvent.setup();
        render(
          <AdvancedTable
            columns={testColumns}
            data={treeData}
            defaultExpanded={['John']}
            enablePagination={enablePagination}
            manualPagination={manualPagination}
            rowKey="name"
          />,
        );
        expect(screen.getByText('Johnny')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Collapse John' }));
        expect(screen.queryByText('Johnny')).not.toBeInTheDocument();
        expect(screen.queryByText('Janet')).not.toBeInTheDocument();
        // The row itself, and its unrelated sibling, are unaffected.
        expect(screen.getByText('John')).toBeInTheDocument();
        expect(screen.getByText('Bob')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Expand John' }));
        expect(screen.getByText('Johnny')).toBeInTheDocument();
        expect(screen.getByText('Janet')).toBeInTheDocument();
      },
    );

    it('keeps expanded children on their parent page with client-side pagination', async () => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={treeData}
          defaultExpanded={['John']}
          defaultPagination={{ pageIndex: 0, pageSize: 1 }}
          pageSizeOptions={[1, 2]}
          rowKey="name"
        />,
      );

      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Johnny')).toBeInTheDocument();
      expect(screen.getByText('Janet')).toBeInTheDocument();
      expect(screen.queryByText('Bob')).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Next' }));
      expect(screen.getByText('Bob')).toBeInTheDocument();
      expect(screen.queryByText('John')).not.toBeInTheDocument();
      expect(screen.queryByText('Johnny')).not.toBeInTheDocument();
      expect(screen.queryByText('Janet')).not.toBeInTheDocument();
    });

    it('`renderDetailPanel` renders panel content beneath the expanded row as valid table semantics', async () => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          renderDetailPanel={row => <p>Details for {row.name}</p>}
          rowKey="name"
        />,
      );
      expect(screen.queryByText('Details for John')).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Expand John' }));
      const panelContent = screen.getByText('Details for John');
      expect(panelContent).toBeInTheDocument();

      const panelCell = panelContent.closest('td');
      expect(panelCell).toHaveAttribute('colspan', String(testColumns.length));
      const panelRow = panelCell?.closest('tr');
      expect(panelRow).toBeInTheDocument();
      expect(within(screen.getByRole('table')).getAllByRole('row')).toContain(panelRow);

      await user.click(screen.getByRole('button', { name: 'Collapse John' }));
      expect(screen.queryByText('Details for John')).not.toBeInTheDocument();
    });

    it('rows excluded by getRowCanExpand render no expand control', () => {
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          getRowCanExpand={row => row.name !== 'Jane'}
          renderDetailPanel={row => <p>Details for {row.name}</p>}
          rowKey="name"
        />,
      );

      expect(screen.getByRole('button', { name: 'Expand John' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Expand Bob' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Expand Jane' })).not.toBeInTheDocument();
    });

    it('offers working detail controls for grouped rows accepted by a depth-based predicate', async () => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={testData}
          defaultGrouping={['age']}
          enableGrouping
          getRowCanExpand={(row, { depth }) => depth === 1 && row.name === 'John'}
          renderDetailPanel={(row, { depth }) => (
            <p>
              Details for {row.name} at depth {depth}
            </p>
          )}
          rowKey="name"
        />,
      );

      expect(screen.getByText('Details for John at depth 1')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /^(Expand|Collapse) (Jane|Bob)$/ })).not.toBeInTheDocument();
      expect(screen.queryByText(/Details for (Jane|Bob)/)).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Collapse John' }));
      expect(screen.queryByText('Details for John at depth 1')).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Expand John' }));
      expect(screen.getByText('Details for John at depth 1')).toBeInTheDocument();
    });

    it.each([false, true])(
      'keeps detail depths and indentation for filtered pinned rows and descendants (custom predicate: %s)',
      async customPredicate => {
        const user = userEvent.setup();
        const data: TreeData[] = [
          { name: 'Pinned', age: 30 },
          {
            name: 'Parent',
            age: 35,
            subRows: [{ name: 'Child', age: 8, subRows: [{ name: 'Grandchild', age: 2 }] }],
          },
          { name: 'Peer', age: 40 },
        ];
        const props = {
          columns: testColumns,
          data,
          defaultExpanded: true,
          defaultGrouping: ['age'],
          defaultPinnedRows: ['Pinned', 'Parent'],
          enableColumnFilter: true,
          enableGrouping: true,
          enablePagination: false,
          enableRowPinning: true,
          getRowCanExpand: customPredicate ? (_row: TreeData, { depth }: { depth: number }) => depth > 0 : undefined,
          renderDetailPanel: (row: TreeData, { depth }: { depth: number }) => (
            <p>
              Details for {row.name} at depth {depth}
            </p>
          ),
          rowKey: 'name',
        } satisfies AdvancedTableProps<TreeData>;
        const { rerender } = render(<AdvancedTable {...props} columnFilters={[]} />);
        expect(screen.getByText('Details for Pinned at depth 1')).toBeInTheDocument();
        expect(screen.getByText('Details for Grandchild at depth 3')).toBeInTheDocument();
        expect(screen.getByText('Details for Peer at depth 1')).toBeInTheDocument();
        expect(screen.getByText('Pinned')).toHaveStyle({ paddingLeft: '12px' });
        expect(screen.getByText('Peer')).toHaveStyle({ paddingLeft: '12px' });

        for (const value of ['Peer', 'No match', '']) {
          // Exclude the complete pinned groups, then every group, before clearing the filter.
          rerender(<AdvancedTable {...props} columnFilters={value ? [{ id: 'name', value }] : []} />);
          expect(screen.getByText('Details for Pinned at depth 1')).toBeInTheDocument();
          expect(screen.getByText('Pinned')).toHaveStyle({ paddingLeft: '12px' });
          expect(screen.getByText('Parent')).toHaveStyle({ paddingLeft: '12px' });
          expect(screen.getByText('Child')).toHaveStyle({ paddingLeft: '24px' });
          expect(screen.getByText('Grandchild')).toHaveStyle({ paddingLeft: '36px' });
          const grandchildPanel = screen.getByText('Details for Grandchild at depth 3');
          expect(screen.getByRole('button', { name: 'Collapse Grandchild' })).toHaveAttribute(
            'aria-controls',
            grandchildPanel.closest('tr')?.id,
          );
          expect(Boolean(screen.queryByText('Details for Peer at depth 1'))).toBe(value !== 'No match');
          if (value !== 'No match') expect(screen.getByText('Peer')).toHaveStyle({ paddingLeft: '12px' });
        }

        rerender(<AdvancedTable {...props} columnFilters={[{ id: 'name', value: 'Peer' }]} />);
        await user.click(screen.getByRole('button', { name: 'Collapse Parent' }));
        expect(screen.queryByText('Details for Grandchild at depth 3')).not.toBeInTheDocument();
        expect(screen.getByText('Details for Pinned at depth 1')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Expand Parent' }));
        expect(screen.getByText('Details for Grandchild at depth 3')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Collapse Grandchild' }));
        expect(screen.queryByText('Details for Grandchild at depth 3')).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Expand Grandchild' }));
        expect(screen.getByText('Details for Grandchild at depth 3')).toBeInTheDocument();

        await user.click(
          within(screen.getByText('Pinned').closest('tr') as HTMLElement).getByRole('button', { name: /Unpin row/ }),
        );
        expect(screen.queryByText('Details for Pinned at depth 1')).not.toBeInTheDocument();
        rerender(<AdvancedTable {...props} columnFilters={[]} />);
        await user.click(screen.getByRole('button', { name: 'Expand Age: 30' }));
        expect(screen.getByText('Details for Pinned at depth 1')).toBeInTheDocument();
        expect(screen.getByText('Pinned')).toHaveStyle({ paddingLeft: '12px' });

        // Removing grouping keeps ordinary roots at 0 and retained nested data at tree depth 2.
        rerender(<AdvancedTable {...props} columnFilters={[]} enableGrouping={false} getRowCanExpand={undefined} />);
        expect(screen.getByText('Details for Pinned at depth 0')).toBeInTheDocument();
        expect(screen.getByText('Details for Grandchild at depth 2')).toBeInTheDocument();
        expect(screen.getByText('Details for Peer at depth 0')).toBeInTheDocument();
        expect(screen.getByText('Pinned')).toHaveStyle({ paddingLeft: '0px' });
        expect(screen.getByText('Parent')).toHaveStyle({ paddingLeft: '0px' });
        expect(screen.getByText('Child')).toHaveStyle({ paddingLeft: '12px' });
        expect(screen.getByText('Grandchild')).toHaveStyle({ paddingLeft: '24px' });
        expect(screen.getByText('Peer')).toHaveStyle({ paddingLeft: '0px' });
      },
    );

    it.each([0, 1])('rechecks depth %s expansion when grouping changes with unchanged data', expandDepth => {
      const props = {
        columns: testColumns,
        data: testData,
        enableGrouping: true,
        expanded: true as const,
        getRowCanExpand: (_row: TestData, { depth }: { depth: number }) => depth === expandDepth,
        renderDetailPanel: (row: TestData, { depth }: { depth: number }) => (
          <p>
            Details for {row.name} at depth {depth}
          </p>
        ),
        rowKey: 'name' as const,
      };
      const { rerender } = render(<AdvancedTable {...props} grouping={[]} />);

      for (const { grouping, depth } of [
        { grouping: [], depth: 0 },
        { grouping: ['age'], depth: 1 },
        { grouping: [], depth: 0 },
      ]) {
        rerender(<AdvancedTable {...props} grouping={grouping} />);
        const controls = screen.queryAllByRole('button', { name: /^Collapse (John|Jane|Bob)$/ });
        const panels = screen.queryAllByText(/^Details for (John|Jane|Bob) at depth/);
        expect(controls).toHaveLength(depth === expandDepth ? 3 : 0);
        expect(panels).toHaveLength(depth === expandDepth ? 3 : 0);
        if (depth === expandDepth) {
          expect(screen.getByText(`Details for John at depth ${depth}`)).toBeInTheDocument();
        }
      }
    });

    it('keeps depth-based controls on nested grouped rows without enabling excluded siblings', async () => {
      const user = userEvent.setup();
      render(
        <AdvancedTable
          columns={testColumns}
          data={treeData}
          defaultGrouping={['age']}
          enableGrouping
          getRowCanExpand={(row, { depth }) =>
            (depth === 1 && row.name === 'John') || (depth === 2 && row.name === 'Johnny')
          }
          renderDetailPanel={(row, { depth }) => (
            <p>
              Details for {row.name} at depth {depth}
            </p>
          )}
          rowKey="name"
        />,
      );

      expect(screen.getByText('Details for Johnny at depth 2')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /^(Expand|Collapse) (Janet|Bob)$/ })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Collapse Johnny' }));
      expect(screen.queryByText('Details for Johnny at depth 2')).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Collapse John' }));
      expect(screen.queryByText('Johnny')).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Expand John' }));
      await user.click(screen.getByRole('button', { name: 'Expand Johnny' }));
      expect(screen.getByText('Details for Johnny at depth 2')).toBeInTheDocument();
    });

    it('restores default expansion when a custom predicate is removed', async () => {
      const user = userEvent.setup();
      const props = { columns: testColumns, data: treeData, rowKey: 'name' as const };
      const { rerender } = render(<AdvancedTable {...props} getRowCanExpand={() => false} />);
      expect(screen.queryByRole('button', { name: 'Expand John' })).not.toBeInTheDocument();

      rerender(<AdvancedTable {...props} />);
      await user.click(screen.getByRole('button', { name: 'Expand John' }));
      expect(screen.getByText('Johnny')).toBeInTheDocument();
      expect(screen.getByText('Janet')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Expand Bob' })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Collapse John' }));
      expect(screen.queryByText('Johnny')).not.toBeInTheDocument();

      rerender(<AdvancedTable {...props} getRowCanExpand={() => false} />);
      expect(screen.queryByRole('button', { name: 'Expand John' })).not.toBeInTheDocument();
      rerender(<AdvancedTable {...props} />);
      expect(screen.getByRole('button', { name: 'Expand John' })).toBeInTheDocument();
    });

    it.each([false, true])('uses whitespace-safe expansion references (detail panel: %s)', async hasDetailPanel => {
      type KeyedData = TestData & { id: string; subRows?: KeyedData[] };
      const user = userEvent.setup();
      const children: KeyedData[] = [
        { id: 'child row', name: 'Space', age: 1 },
        { id: 'child%20row', name: 'Percent', age: 2 },
        { id: 'child\trow', name: 'Tab', age: 3 },
        { id: 'child\nrow', name: 'Newline', age: 4 },
      ];
      const data: KeyedData[] = [
        { id: 'parent row', name: 'Parent', age: 30, subRows: hasDetailPanel ? undefined : children },
        { id: 'parent%20row', name: 'Other', age: 40 },
      ];
      const onExpandedChange = vi.fn();
      const { container } = render(
        <AdvancedTable<KeyedData>
          columns={testColumns}
          data={data}
          onExpandedChange={onExpandedChange}
          renderDetailPanel={hasDetailPanel ? row => <p>Details for {row.name}</p> : undefined}
          rowKey="id"
        />,
      );
      await user.click(screen.getByRole('button', { name: 'Expand Parent' }));
      expect(onExpandedChange).toHaveBeenLastCalledWith(['parent row']);
      const toggle = screen.getByRole('button', { name: 'Collapse Parent' });
      const references = toggle.getAttribute('aria-controls')?.split(' ') ?? [];
      const targets = hasDetailPanel
        ? [screen.getByText('Details for Parent').closest('tr')]
        : ['Space', 'Percent', 'Tab', 'Newline'].map(name => screen.getByText(name).closest('tr'));
      expect(references).toHaveLength(targets.length);
      expect(references.map(id => document.getElementById(id))).toEqual(targets);
      if (hasDetailPanel) {
        await user.click(screen.getByRole('button', { name: 'Expand Other' }));
        const reference = screen.getByRole('button', { name: 'Collapse Other' }).getAttribute('aria-controls') ?? '';
        expect(document.getElementById(reference)).toBe(screen.getByText('Details for Other').closest('tr'));
      }
      const ids = Array.from(container.querySelectorAll('[id]'), element => element.id);
      expect(ids.every(id => !/\s/.test(id))).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
      await user.click(toggle);
      expect(screen.getByRole('button', { name: 'Expand Parent' })).not.toHaveAttribute('aria-controls');
    });

    it('expand control renders in the correct column when selection and pin columns are present', () => {
      render(<AdvancedTable columns={testColumns} data={treeData} enableRowPinning enableRowSelection rowKey="name" />);

      const nameCell = screen.getByText('John').closest('td');
      const expandButton = screen.getByRole('button', { name: 'Expand John' });
      expect(nameCell).toContainElement(expandButton);

      const checkboxCell = screen.getByRole('checkbox', { name: 'Select row 1 and collapsed rows' }).closest('td');
      expect(checkboxCell).not.toContainElement(expandButton);
      expect(checkboxCell).not.toBe(nameCell);

      const pinCell = screen.getByRole('button', { name: 'Pin row 1' }).closest('td');
      expect(pinCell).not.toContainElement(expandButton);
      expect(pinCell).not.toBe(nameCell);
    });

    it('controlled expansion: renders from the expanded prop and emits onExpandedChange', async () => {
      const user = userEvent.setup();
      const onExpandedChange = vi.fn();
      const { rerender } = render(
        <AdvancedTable
          columns={testColumns}
          data={treeData}
          expanded={[]}
          onExpandedChange={onExpandedChange}
          rowKey="name"
        />,
      );
      expect(screen.queryByText('Johnny')).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Expand John' }));
      expect(onExpandedChange).toHaveBeenCalledWith(['John']);
      // Controlled: doesn't expand on its own until the prop is fed back.
      expect(screen.queryByText('Johnny')).not.toBeInTheDocument();

      rerender(
        <AdvancedTable
          columns={testColumns}
          data={treeData}
          expanded={['John']}
          onExpandedChange={onExpandedChange}
          rowKey="name"
        />,
      );
      expect(screen.getByText('Johnny')).toBeInTheDocument();
    });
  });

  describe('pagination', () => {
    const manyRows: TestData[] = Array.from({ length: 12 }, (_, i) => ({ name: `Person ${i}`, age: 20 + i }));
    const getBodyRows = () =>
      within(screen.getByRole('table').querySelector('tbody') as HTMLElement).getAllByRole('row');

    it('renders pagination controls and only the current page of rows', () => {
      render(<AdvancedTable columns={testColumns} data={manyRows} />);

      expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();

      expect(getBodyRows()).toHaveLength(10);
      expect(screen.getByText('Person 0')).toBeInTheDocument();
      expect(screen.queryByText('Person 11')).not.toBeInTheDocument();
    });

    it('changing page updates the visible rows', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={manyRows} />);
      expect(screen.getByText('Person 0')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
      // Page 2 shows the remaining two rows and drops the first page.
      expect(getBodyRows()).toHaveLength(2);
      expect(screen.getByText('Person 11')).toBeInTheDocument();
      expect(screen.queryByText('Person 0')).not.toBeInTheDocument();
    });

    it('changing page size updates the visible row count', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={manyRows} />);
      expect(getBodyRows()).toHaveLength(10);

      await user.selectOptions(screen.getByLabelText('Items per page'), '5');
      expect(getBodyRows()).toHaveLength(5);
    });

    it('page-size options are configurable', () => {
      render(<AdvancedTable columns={testColumns} data={manyRows} pageSizeOptions={[3, 6]} />);
      const options = within(screen.getByLabelText('Items per page')).getAllByRole('option');
      expect(options.map(option => option.textContent)).toEqual(['3', '6']);
    });

    it('defaults to a page size that is actually one of pageSizeOptions when the hardcoded default is not offered', () => {
      render(<AdvancedTable columns={testColumns} data={manyRows} pageSizeOptions={[8, 16, 24]} />);
      expect(screen.getByLabelText<HTMLSelectElement>('Items per page').value).toBe('8');
      expect(getBodyRows()).toHaveLength(8);
    });

    it('an out-of-range controlled pageIndex does not render the empty state when data exists', () => {
      render(<AdvancedTable columns={testColumns} data={manyRows} pagination={{ pageIndex: 5, pageSize: 10 }} />);
      expect(screen.queryByText('No data to display')).not.toBeInTheDocument();
    });

    it('controlled pagination: renders from the pagination prop ({ pageIndex, pageSize }) and emits onPaginationChange', async () => {
      const user = userEvent.setup();
      const onPaginationChange = vi.fn();
      render(
        <AdvancedTable
          columns={testColumns}
          data={manyRows}
          onPaginationChange={onPaginationChange}
          pagination={{ pageIndex: 1, pageSize: 5 }}
        />,
      );
      // Reflects the controlled prop: page 2 of size 5 shows rows 5–9.
      expect(getBodyRows()).toHaveLength(5);
      expect(screen.getByText('Person 5')).toBeInTheDocument();
      expect(screen.queryByText('Person 0')).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Go to page 1' }));
      // Emits the next state but does not change the rendered page on its own.
      expect(onPaginationChange).toHaveBeenCalledWith({ pageIndex: 0, pageSize: 5 });
      expect(screen.getByText('Person 5')).toBeInTheDocument();
      expect(screen.queryByText('Person 0')).not.toBeInTheDocument();
    });

    it('uncontrolled pagination: defaultPagination sets the initial page and size', () => {
      render(<AdvancedTable columns={testColumns} data={manyRows} defaultPagination={{ pageIndex: 1, pageSize: 5 }} />);

      expect(getBodyRows()).toHaveLength(5);
      expect(screen.getByText('Person 5')).toBeInTheDocument();
      expect(screen.queryByText('Person 0')).not.toBeInTheDocument();
    });

    it('can be disabled with enablePagination={false}, rendering every row at once', () => {
      render(<AdvancedTable columns={testColumns} data={manyRows} enablePagination={false} />);
      expect(getBodyRows()).toHaveLength(12);
      expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
    });

    it('shows every row when pagination is disabled after mount and restores the page when re-enabled', async () => {
      const user = userEvent.setup();
      const { rerender } = render(<AdvancedTable columns={testColumns} data={manyRows} />);
      expect(getBodyRows()).toHaveLength(10);

      await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
      expect(getBodyRows()).toHaveLength(2);
      expect(screen.queryByText('Person 0')).not.toBeInTheDocument();

      rerender(<AdvancedTable columns={testColumns} data={manyRows} enablePagination={false} />);
      expect(getBodyRows()).toHaveLength(12);
      expect(screen.getByText('Person 0')).toBeInTheDocument();
      expect(screen.getByText('Person 11')).toBeInTheDocument();
      expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();

      rerender(<AdvancedTable columns={testColumns} data={manyRows} enablePagination />);
      expect(getBodyRows()).toHaveLength(2);
      expect(screen.getByText('Person 10')).toBeInTheDocument();
      expect(screen.getByText('Person 11')).toBeInTheDocument();
      expect(screen.queryByText('Person 0')).not.toBeInTheDocument();
      expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    });

    it('manual pagination: the table does not slice data itself, but still tracks and emits pagination state', async () => {
      const onPaginationChange = vi.fn();
      // Only a single page's worth of rows is ever supplied, as a real API response would.
      const onePageOfRows = manyRows.slice(5, 10);
      render(
        <AdvancedTable
          columns={testColumns}
          data={onePageOfRows}
          manualPagination
          onPaginationChange={onPaginationChange}
          pagination={{ pageIndex: 1, pageSize: 5 }}
          rowCount={manyRows.length}
        />,
      );
      // All 5 supplied rows render as-is — the table does not re-slice them.
      expect(getBodyRows()).toHaveLength(5);
      expect(screen.getByText('Person 5')).toBeInTheDocument();

      await userEvent.setup().click(screen.getByRole('button', { name: 'Go to page 3' }));
      expect(onPaginationChange).toHaveBeenCalledWith({ pageIndex: 2, pageSize: 5 });
    });

    it('rowCount drives the page-count calculation and row-range summary under manual pagination', () => {
      render(
        <AdvancedTable
          columns={testColumns}
          data={manyRows.slice(0, 5)}
          manualPagination
          onPaginationChange={vi.fn()}
          pagination={{ pageIndex: 0, pageSize: 5 }}
          rowCount={manyRows.length}
        />,
      );
      expect(screen.getByText('1 – 5 of 12')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Go to page 3' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
    });

    it('disables Next on the last page as computed from rowCount under manual pagination', () => {
      render(
        <AdvancedTable
          columns={testColumns}
          data={manyRows.slice(10, 12)}
          manualPagination
          onPaginationChange={vi.fn()}
          pagination={{ pageIndex: 2, pageSize: 5 }}
          rowCount={manyRows.length}
        />,
      );
      expect(screen.getByText('11 – 12 of 12')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    });
  });

  describe('empty state', () => {
    it('renders the default empty state when data is empty', () => {
      render(<AdvancedTable columns={testColumns} data={[]} />);

      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.queryByText('John')).not.toBeInTheDocument();

      const status = within(screen.getByRole('table')).getByRole('status');
      expect(status).toHaveTextContent('No data to display');
      expect(status.closest('td')).toBeInTheDocument();
    });

    it('spans the empty-state cell across all columns', () => {
      render(<AdvancedTable columns={testColumns} data={[]} />);
      expect(within(screen.getByRole('table')).getByRole('status').closest('td')).toHaveAttribute(
        'colspan',
        String(testColumns.length),
      );
    });

    it('renders a custom title and description from the emptyState prop', () => {
      render(
        <AdvancedTable
          columns={testColumns}
          data={[]}
          emptyState={{ title: 'Nothing here', description: 'Add a row to get started.' }}
        />,
      );
      expect(screen.getByText('Nothing here')).toBeInTheDocument();
      expect(screen.getByText('Add a row to get started.')).toBeInTheDocument();
      expect(screen.queryByText('No data to display')).not.toBeInTheDocument();
    });

    it('renders custom children from the emptyState prop', () => {
      render(
        <AdvancedTable
          columns={testColumns}
          data={[]}
          emptyState={{ children: <a href="https://google.com">Click here</a> }}
        />,
      );
      const customLink = screen.getByText('Click here');
      expect(customLink).toBeInTheDocument();
      expect(customLink).toHaveAttribute('href', 'https://google.com');
    });

    it('renders a custom icon from the emptyState prop', () => {
      render(
        <AdvancedTable
          columns={testColumns}
          data={[]}
          emptyState={{ icon: <span data-testid="custom-empty-icon">icon</span> }}
        />,
      );
      expect(screen.getByTestId('custom-empty-icon')).toBeInTheDocument();
    });
  });

  describe('loading', () => {
    it('shows a loading row instead of the empty state when there is no data yet', () => {
      render(<AdvancedTable columns={testColumns} data={[]} loading />);
      const status = within(screen.getByRole('table')).getByRole('status');
      expect(status).toHaveTextContent('Loading data…');
      expect(status.closest('td')).toBeInTheDocument();
      expect(screen.queryByText('No data to display')).not.toBeInTheDocument();
    });

    it('renders a custom label from the loadingStateProps prop, forwarded to ProgressIndicator', () => {
      render(<AdvancedTable columns={testColumns} data={[]} loading loadingStateProps={{ label: 'Fetching rows' }} />);
      const status = within(screen.getByRole('table')).getByRole('status');
      expect(status).toHaveTextContent('Fetching rows');
      expect(status).not.toHaveTextContent('Loading data…');
    });

    it('dims existing rows with an overlay instead of replacing them when data is already present', () => {
      render(<AdvancedTable columns={testColumns} data={testData} loading />);

      expect(screen.getByText('John')).toBeInTheDocument();
      const status = screen.getAllByRole('status').find(element => element.textContent === 'Loading data…');
      expect(status).toHaveTextContent('Loading data…');

      expect(status?.closest('td')).not.toBeInTheDocument();
    });

    it('does not show a loading row or overlay when loading is false', () => {
      render(<AdvancedTable columns={testColumns} data={testData} loading={false} />);
      expect(screen.queryByText('Loading data…')).not.toBeInTheDocument();
    });

    it('marks the table aria-busy while loading', () => {
      const { rerender } = render(<AdvancedTable columns={testColumns} data={testData} loading />);
      expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');

      rerender(<AdvancedTable columns={testColumns} data={testData} loading={false} />);
      expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'false');
    });

    it('disables the sort button while loading, without blurring it', () => {
      const ageSortButton = () => within(screen.getAllByRole('columnheader')[1]).getByRole('button');
      const { rerender } = render(<AdvancedTable columns={testColumns} data={testData} enableSorting loading />);
      ageSortButton().focus();
      expect(ageSortButton()).toHaveAttribute('aria-disabled', 'true');
      expect(ageSortButton()).toHaveFocus();

      fireEvent.click(ageSortButton());
      expect(screen.getAllByRole('columnheader')[1]).toHaveAttribute('aria-sort', 'none');

      rerender(<AdvancedTable columns={testColumns} data={testData} enableSorting loading={false} />);
      expect(ageSortButton()).not.toHaveAttribute('aria-disabled');
    });

    it('disables the column menu trigger while loading', () => {
      const { rerender } = render(<AdvancedTable columns={testColumns} data={testData} enableColumnFilter loading />);
      expect(screen.getByRole('button', { name: 'Name column menu' })).toBeDisabled();

      rerender(<AdvancedTable columns={testColumns} data={testData} enableColumnFilter loading={false} />);
      expect(screen.getByRole('button', { name: 'Name column menu' })).not.toBeDisabled();
    });

    it('closes an open column menu on loading and discards uncommitted filter text instead of flushing it', async () => {
      const user = userEvent.setup();
      const onColumnFiltersChange = vi.fn();
      const props = {
        columns: testColumns,
        data: testData,
        enableColumnFilter: true,
        enableColumnPinning: true,
        enableColumnReordering: true,
        enableGrouping: true,
        onColumnFiltersChange,
      };
      const { rerender } = render(<AdvancedTable {...props} />);
      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      expect(screen.getByRole('menuitem', { name: 'Pin left' })).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'Move right' })).toBeInTheDocument();
      expect(screen.getByRole('menuitem', { name: 'Group by Name' })).toBeInTheDocument();
      fireEvent.change(screen.getByRole('textbox', { name: 'Filter' }), { target: { value: 'Jane' } });

      rerender(<AdvancedTable {...props} loading />);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      rerender(<AdvancedTable {...props} loading={false} />);
      await new Promise(resolve => setTimeout(resolve, 350));
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(onColumnFiltersChange).not.toHaveBeenCalled();
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      expect(screen.getByRole('textbox', { name: 'Filter' })).toHaveValue('');
      fireEvent.change(screen.getByRole('textbox', { name: 'Filter' }), { target: { value: 'John' } });
      await user.keyboard('{Escape}');
      expect(onColumnFiltersChange).toHaveBeenLastCalledWith([{ id: 'name', value: 'John' }]);
      expect(screen.queryByText('Jane')).not.toBeInTheDocument();
    });

    it.each(['mouse', 'touch'] as const)(
      'invalidates an active %s resize across loading without losing committed width or blocking fresh resizing',
      input => {
        const onColumnSizingChange = vi.fn();
        const props = {
          columns: testColumns,
          data: testData,
          defaultColumnSizing: { name: 220 },
          enableColumnResizing: true,
          fillContainer: false,
          onColumnSizingChange,
        };
        const { rerender } = render(<AdvancedTable {...props} />);
        const handle = screen.getByRole('slider', { name: 'Resize Name column' });
        const start = () => {
          if (input === 'mouse') fireEvent.mouseDown(handle, { clientX: 100 });
          else fireEvent.touchStart(handle, { touches: [{ clientX: 100 }] });
        };
        const move = (clientX: number) => {
          if (input === 'mouse') fireEvent.mouseMove(document, { clientX });
          else fireEvent.touchMove(document, { touches: [{ clientX }] });
        };
        const end = (clientX = 200) => {
          if (input === 'mouse') fireEvent.mouseUp(document, { clientX });
          else fireEvent.touchEnd(document, { touches: [] });
        };

        start();
        move(120);
        expect(handle).toHaveAttribute('aria-valuenow', '240');
        onColumnSizingChange.mockClear();
        rerender(<AdvancedTable {...props} loading />);
        move(150);
        expect(handle).toHaveAttribute('aria-valuenow', '240');
        rerender(<AdvancedTable {...props} loading={false} />);
        move(180);
        end();
        expect(handle).toHaveAttribute('aria-valuenow', '240');
        expect(onColumnSizingChange).not.toHaveBeenCalled();

        // A fresh pointer gesture and keyboard resizing must both work after cancellation.
        start();
        move(130);
        end(130);
        expect(handle).toHaveAttribute('aria-valuenow', '270');
        fireEvent.keyDown(handle, { key: 'ArrowRight' });
        expect(handle).toHaveAttribute('aria-valuenow', '280');
        expect(onColumnSizingChange).toHaveBeenLastCalledWith({ name: 280 });
      },
    );

    it('still accepts consumer-controlled column state updates while loading', () => {
      const props = {
        columns: testColumns,
        data: testData,
        enableColumnFilter: true,
        enableColumnPinning: true,
        enableColumnReordering: true,
        enableColumnResizing: true,
        fillContainer: false,
        loading: true,
        onColumnFiltersChange: vi.fn(),
        onColumnOrderChange: vi.fn(),
        onColumnPinningChange: vi.fn(),
        onColumnSizingChange: vi.fn(),
      };
      const { rerender } = render(<AdvancedTable {...props} columnFilters={[]} columnSizing={{ name: 220 }} />);
      rerender(
        <AdvancedTable
          {...props}
          columnFilters={[{ id: 'name', value: 'John' }]}
          columnOrder={['age', 'name']}
          columnPinning={{ right: ['name'] }}
          columnSizing={{ name: 350 }}
        />,
      );
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.queryByText('Jane')).not.toBeInTheDocument();
      expect(screen.getByRole('slider', { name: 'Resize Name column' })).toHaveAttribute('aria-valuenow', '350');
      expect(screen.getByText('Name').closest('th')).toHaveStyle({ right: '0px', position: 'sticky' });
      expect(screen.getAllByRole('columnheader').map(th => th.querySelector('[id$="-label"]')?.textContent)).toEqual([
        'Age',
        'Name',
      ]);
      expect(props.onColumnFiltersChange).not.toHaveBeenCalled();
      expect(props.onColumnOrderChange).not.toHaveBeenCalled();
      expect(props.onColumnPinningChange).not.toHaveBeenCalled();
      expect(props.onColumnSizingChange).not.toHaveBeenCalled();
    });

    it('keeps visible resize handles inactive until loading ends', () => {
      const props = {
        columns: testColumns,
        data: testData,
        defaultColumnSizing: { name: 220 },
        enableColumnResizing: true,
      };
      const { rerender } = render(<AdvancedTable {...props} loading />);
      const handle = screen.getByRole('slider', { name: 'Resize Name column' });

      expect(handle).toHaveAttribute('tabindex', '-1');
      fireEvent.mouseDown(handle, { clientX: 100 });
      fireEvent.mouseMove(document, { clientX: 150 });
      fireEvent.mouseUp(document);
      fireEvent.keyDown(handle, { key: 'ArrowRight' });
      fireEvent.doubleClick(handle);
      expect(handle).toHaveAttribute('aria-valuenow', '220');

      rerender(<AdvancedTable {...props} loading={false} />);
      expect(handle).toHaveAttribute('tabindex', '0');
      fireEvent.keyDown(handle, { key: 'ArrowRight' });
      expect(handle).toHaveAttribute('aria-valuenow', '230');
    });

    it('disables the header select-all checkbox while loading without disabling row checkboxes', async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <AdvancedTable columns={testColumns} data={testData} enableRowSelection loading rowKey="name" />,
      );
      const selectAll = screen.getByRole('checkbox', { name: 'Select all rows in current page' });
      expect(selectAll).toBeDisabled();
      await user.click(selectAll);
      screen.getAllByRole('checkbox', { name: /Select row/ }).forEach(checkbox => {
        expect(checkbox).not.toBeDisabled();
        expect(checkbox).not.toBeChecked();
      });

      rerender(<AdvancedTable columns={testColumns} data={testData} enableRowSelection rowKey="name" />);
      expect(selectAll).not.toBeDisabled();
      await user.click(selectAll);
      screen.getAllByRole('checkbox', { name: /Select row/ }).forEach(checkbox => expect(checkbox).toBeChecked());
    });

    it('disables pagination controls while loading', () => {
      const manyRows: TestData[] = Array.from({ length: 15 }, (_, i) => ({ name: `Person ${i}`, age: 20 + i }));
      const pagination = { pageIndex: 1, pageSize: 5 };
      const { rerender } = render(
        <AdvancedTable columns={testColumns} data={manyRows} loading pagination={pagination} />,
      );
      const nav = screen.getByRole('navigation', { name: 'Pagination' });
      within(nav)
        .getAllByRole('button')
        .forEach(button => expect(button).toBeDisabled());
      expect(screen.getByLabelText('Items per page')).toBeDisabled();

      rerender(<AdvancedTable columns={testColumns} data={manyRows} loading={false} pagination={pagination} />);
      within(nav)
        .getAllByRole('button')
        .forEach(button => expect(button).not.toBeDisabled());
      expect(screen.getByLabelText('Items per page')).not.toBeDisabled();
    });

    it('does not disable row-level controls (e.g. selection checkboxes) while loading', async () => {
      const user = userEvent.setup();
      render(<AdvancedTable columns={testColumns} data={testData} enableRowSelection loading rowKey="name" />);
      const checkbox = screen.getAllByRole('checkbox', { name: /Select row/ })[0];
      expect(checkbox).not.toBeDisabled();
      await user.click(checkbox);
      expect(checkbox).toBeChecked();
    });

    it('announces loading transitions via a live region, silently on initial mount', () => {
      const { container, rerender } = render(<AdvancedTable columns={testColumns} data={[]} loading />);
      const liveRegions = container.querySelectorAll('[aria-live="polite"]');
      const loadingRegion = liveRegions[liveRegions.length - 1];
      // Content is present at mount but live regions don't announce content
      expect(loadingRegion).toHaveTextContent('Loading data…');

      rerender(<AdvancedTable columns={testColumns} data={[]} loading={false} />);
      expect(loadingRegion).toHaveTextContent('Data loaded.');
    });
  });

  describe('table layout', () => {
    const getTable = () => screen.getByRole('table');

    it('rejects auto layout with pinned columns or sticky utility columns in the public props', () => {
      type InvalidAutoLayoutProps = {
        columns: typeof testColumns;
        rowKey: 'name';
        tableLayout: 'auto';
      } & (
        | { columnPinning: { left: ['name'] } }
        | { columnPinning: { right: ['age'] } }
        | { defaultColumnPinning: { left: ['name'] } }
        | { defaultColumnPinning: { right: ['age'] } }
        | { enableRowPinning: true }
        | { enableRowSelection: true }
      );

      expectTypeOf<Extract<InvalidAutoLayoutProps, AdvancedTableProps<TestData>>>().toBeNever();
      expectTypeOf<{
        columns: typeof testColumns;
        columnPinning: { left: []; right: [] };
        defaultColumnPinning: { right: [] };
        enableColumnPinning: true;
        enableRowPinning: false;
        enableRowSelection: false;
        tableLayout: 'auto';
      }>().toExtend<AdvancedTableProps<TestData>>();
    });

    it('defaults to fixed layout', () => {
      render(<AdvancedTable columns={testColumns} data={testData} />);
      expect(getTable().className).toContain('table-fixed');
      expect(getTable().className).not.toContain('table-auto');
    });

    it('renders auto layout when tableLayout is set to "auto"', () => {
      render(
        <AdvancedTable
          columnPinning={{ left: [], right: [] }}
          columns={testColumns}
          data={testData}
          defaultColumnPinning={{}}
          enableColumnPinning
          tableLayout="auto"
        />,
      );
      expect(getTable().className).toContain('table-auto');
      expect(getTable().className).not.toContain('table-fixed');
      expect(screen.queryByRole('button', { name: /column menu/ })).not.toBeInTheDocument();
    });

    it('offers pin actions only in fixed layout without removing other column menu actions', async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <AdvancedTable columns={testColumns} data={testData} enableColumnPinning enableGrouping tableLayout="auto" />,
      );

      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      expect(screen.getByRole('menuitem', { name: 'Group by Name' })).toBeInTheDocument();
      expect(screen.queryByRole('menuitem', { name: 'Pin left' })).not.toBeInTheDocument();
      expect(screen.queryByRole('menuitem', { name: 'Pin right' })).not.toBeInTheDocument();
      await user.keyboard('{Escape}');

      rerender(
        <AdvancedTable columns={testColumns} data={testData} enableColumnPinning enableGrouping tableLayout="fixed" />,
      );
      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      expect(screen.getByRole('menuitem', { name: 'Pin right' })).toBeInTheDocument();
      await user.click(screen.getByRole('menuitem', { name: 'Pin left' }));
      await user.keyboard('{Escape}');
      expect(screen.getByRole('columnheader', { name: 'Name column menu' })).toHaveStyle({ position: 'sticky' });

      await user.click(screen.getByRole('button', { name: 'Name column menu' }));
      await user.click(screen.getByRole('menuitem', { name: 'Unpin left' }));
      await user.keyboard('{Escape}');
      rerender(
        <AdvancedTable columns={testColumns} data={testData} enableColumnPinning enableGrouping tableLayout="auto" />,
      );
      expect(screen.getByRole('columnheader', { name: 'Name column menu' })).not.toHaveStyle({ position: 'sticky' });
    });

    it.each([{ left: ['name'] }, { right: ['age'] }])(
      'rejects switching to auto layout while uncontrolled pinning is active: %j',
      defaultColumnPinning => {
        const { rerender } = render(
          <AdvancedTable
            columns={testColumns}
            data={testData}
            defaultColumnPinning={defaultColumnPinning}
            enableColumnPinning
          />,
        );

        // React reports intentionally thrown render errors to the console as well.
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        try {
          expect(() =>
            rerender(<AdvancedTable columns={testColumns} data={testData} enableColumnPinning tableLayout="auto" />),
          ).toThrow(
            'AdvancedTable: pinned columns require tableLayout="fixed", including row selection and row pinning.',
          );
        } finally {
          consoleError.mockRestore();
        }
      },
    );
  });

  describe('row header column', () => {
    type RowHeaderData = { name: string; amount: number };
    const rowHeaderColumns: AdvancedTableColumn<RowHeaderData>[] = [
      { key: 'name', title: 'Name', isRowHeader: true },
      { key: 'amount', title: 'Amount' },
    ];
    const rowHeaderData: RowHeaderData[] = [
      { name: 'Ava', amount: 100 },
      { name: 'Marcus', amount: 200 },
    ];

    it('renders the designated column’s body cells as <th scope="row">', () => {
      render(<AdvancedTable columns={rowHeaderColumns} data={rowHeaderData} />);
      const rowHeaders = screen.getAllByRole('rowheader');
      expect(rowHeaders.map(cell => cell.textContent)).toEqual(['Ava', 'Marcus']);
    });

    it('leaves the designated column’s own header cell as scope="col"', () => {
      render(<AdvancedTable columns={rowHeaderColumns} data={rowHeaderData} />);
      expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('scope', 'col');
    });

    it('renders every other column as plain <td> cells', () => {
      render(<AdvancedTable columns={rowHeaderColumns} data={rowHeaderData} />);
      expect(screen.getAllByRole('cell')).toHaveLength(rowHeaderData.length);
    });
  });

  describe('accessibility', () => {
    type TreeData = TestData & { subRows?: TreeData[] };
    const fullFeatureData: TreeData[] = [
      { name: 'John', age: 30, subRows: [{ name: 'Johnny', age: 5 }] },
      { name: 'Jane', age: 25 },
    ];

    // This test might be excessive, we already test each element via flags.
    it('every interactive element is reachable by keyboard in a logical order (full capability)', () => {
      const { container } = render(
        <AdvancedTable
          columns={testColumns}
          data={fullFeatureData}
          defaultExpanded={['John']}
          enableColumnFilter
          enableColumnPinning
          enableColumnReordering
          enableColumnResizing
          enableGrouping
          enableRowPinning
          enableRowSelection
          enableSorting
          rowKey="name"
        />,
      );

      // Every focusable control, in real DOM (tab) order.
      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>('button:not([disabled]), [role="slider"], input, select'),
      );
      const indexOf = (el: HTMLElement) => focusable.indexOf(el);

      const selectAll = screen.getByRole('checkbox', { name: 'Select all rows in current page' });
      const nameDragHandle = screen.getByRole('button', { name: 'Name' });

      // The Name header renders drag-handle, sort, then menu-trigger buttons, in that order.
      const nameSortButton = within(screen.getAllByRole('columnheader')[2]).getAllByRole('button')[1];
      const nameMenuTrigger = screen.getByRole('button', { name: 'Name column menu' });
      const nameResizeHandle = screen.getByRole('slider', { name: 'Resize Name column' });
      const ageDragHandle = screen.getByRole('button', { name: 'Age' });

      const johnCheckbox = within(screen.getByText('John').closest('tr') as HTMLElement).getByRole('checkbox');
      const johnPinToggle = screen.getByRole('button', { name: 'Pin row 1' });

      // defaultExpanded={['John']} means it's already expanded, so the toggle reads "Collapse".
      const johnExpandButton = screen.getByRole('button', { name: 'Collapse John' });
      const johnnyCheckbox = within(screen.getByText('Johnny').closest('tr') as HTMLElement).getByRole('checkbox');
      const janeCheckbox = within(screen.getByText('Jane').closest('tr') as HTMLElement).getByRole('checkbox');

      // The page-size select, not a pagination nav button
      const firstPaginationControl = screen.getByLabelText('Items per page');

      // Header controls, left to right: the reserved select-all checkbox, then each column's own drag-handle -> sort -> menu -> resize handle.
      expect(indexOf(selectAll)).toBeLessThan(indexOf(nameDragHandle));
      expect(indexOf(nameDragHandle)).toBeLessThan(indexOf(nameSortButton));
      expect(indexOf(nameSortButton)).toBeLessThan(indexOf(nameMenuTrigger));
      expect(indexOf(nameMenuTrigger)).toBeLessThan(indexOf(nameResizeHandle));
      expect(indexOf(nameResizeHandle)).toBeLessThan(indexOf(ageDragHandle));

      // All header controls precede all row controls.
      expect(indexOf(ageDragHandle)).toBeLessThan(indexOf(johnCheckbox));

      // Per-row controls, in order: checkbox -> pin toggle -> expand toggle.
      expect(indexOf(johnCheckbox)).toBeLessThan(indexOf(johnPinToggle));
      expect(indexOf(johnPinToggle)).toBeLessThan(indexOf(johnExpandButton));

      // A row's own controls precede its expanded sub-row's, which precede the next sibling row's.
      expect(indexOf(johnExpandButton)).toBeLessThan(indexOf(johnnyCheckbox));
      expect(indexOf(johnnyCheckbox)).toBeLessThan(indexOf(janeCheckbox));

      // Every row control precedes pagination.
      expect(indexOf(janeCheckbox)).toBeLessThan(indexOf(firstPaginationControl));
    });

    it('all table-specific interactive targets meet the 24x24px minimum size', () => {
      render(
        <AdvancedTable
          columns={testColumns}
          data={fullFeatureData}
          defaultExpanded={['John']}
          enableColumnFilter
          enableColumnPinning
          enableColumnReordering
          enableColumnResizing
          enableGrouping
          enableRowPinning
          enableRowSelection
          enableSorting
          rowKey="name"
        />,
      );

      // GEL uses a 6px scale, so `size-4` is actually 24px.
      const has = (el: Element | null, className: string) => Boolean(el && el.className.includes(className));

      // Selection checkboxes: the clickable target is the wrapping <label>.
      // Checkboxes should be 48px size, may need to change based on audit feedback (or void based on designer feedback, not mobile centric)
      const selectAll = screen.getByRole('checkbox', { name: 'Select all rows in current page' });
      expect(has(selectAll.closest('label'), 'size-4')).toBe(true);
      const johnCheckbox = within(screen.getByText('John').closest('tr') as HTMLElement).getByRole('checkbox');
      expect(has(johnCheckbox.closest('label'), 'size-4')).toBe(true);

      // Row pin toggle.
      expect(screen.getByRole('button', { name: 'Pin row 1' }).className).toContain('size-4');

      // Per-row expand toggle.
      const johnExpand = screen.getByRole('button', { name: 'Collapse John' });
      expect(johnExpand.className).toContain('size-full');
      expect(has(johnExpand.parentElement, 'size-4')).toBe(true);

      // Header sort button and column-menu trigger.
      const nameSortButton = within(screen.getAllByRole('columnheader')[2]).getAllByRole('button')[1];
      expect(nameSortButton.className).toContain('size-4');
      expect(screen.getByRole('button', { name: 'Name column menu' }).className).toContain('size-4');

      // Drag handle: width the text but min-h-4 still guarantees at least a 24px-tall hit target.
      expect(screen.getByRole('button', { name: 'Name' }).className).toContain('min-h-4');

      // Resize handle: size of the sizer follows react-aria handle at 18px. Additional options for keyboard navigation
      // and in-menu options are available.
      expect(screen.getByRole('slider', { name: 'Resize Name column' }).className).toContain('w-[18px]');

      // Pagination is from the existing GEL component, no need to test.
    });

    it('interactive icon controls have accurate accessible names', () => {
      const { unmount } = render(
        <AdvancedTable
          columns={testColumns}
          data={fullFeatureData}
          defaultExpanded={['John']}
          enableColumnFilter
          enableColumnPinning
          enableColumnReordering
          enableColumnResizing
          enableRowPinning
          enableSorting
          rowKey="name"
        />,
      );

      expect(screen.getByRole('button', { name: 'Name column menu' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Name sort' })).toBeInTheDocument();
      expect(screen.getByRole('slider', { name: 'Resize Name column' })).toBeInTheDocument();

      // Drag handle: labelled by the column's own name, with dnd-kit's own "sortable" role description read out alongside it.
      const dragHandle = screen.getByRole('button', { name: 'Name' });
      expect(dragHandle).toHaveAttribute('aria-roledescription', 'sortable');

      expect(screen.getByRole('button', { name: 'Pin row 1' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Collapse John' })).toBeInTheDocument();
      unmount();

      const groupingNamesData: TestData[] = [
        { name: 'John', age: 30 },
        { name: 'Jane', age: 30 },
      ];
      render(<AdvancedTable columns={testColumns} data={groupingNamesData} defaultGrouping={['age']} enableGrouping />);
      expect(screen.getByRole('button', { name: 'Collapse Age: 30' })).toBeInTheDocument();
    });

    type HeaderIdentityData = { label: string; 'full name': string; alternate: string };

    it.each<{
      description: string;
      columns: AdvancedTableColumn<HeaderIdentityData>[];
      columnId: string;
      match: string;
      initialPinned?: string[];
    }>([
      {
        description: 'a whitespace-bearing accessor key',
        columns: [
          { key: 'full name', title: 'Value', enableSorting: true, enableColumnFilter: true, enablePinning: true },
        ],
        columnId: 'full name',
        match: 'Alpha',
      },
      {
        description: 'a whitespace-bearing explicit column ID',
        columns: [
          {
            id: 'display name\tvalue',
            key: 'label',
            title: 'Value',
            enableSorting: true,
            enableColumnFilter: true,
            enablePinning: true,
          },
        ],
        columnId: 'display name\tvalue',
        match: 'Alpha',
      },
      ...(['center', 'left'] as const).map(region => ({
        description: `a ${region} group header colliding with a unique public column ID`,
        columns: [
          { key: 'g', title: 'Group', columns: [{ key: 'label', title: 'Label', enablePinning: true }] },
          {
            id: `${region}_1_g_label`,
            key: 'alternate',
            title: 'Value',
            enableSorting: true,
            enableColumnFilter: true,
            enablePinning: true,
          },
        ] satisfies AdvancedTableColumn<HeaderIdentityData>[],
        columnId: `${region}_1_g_label`,
        match: 'Bravo',
        initialPinned: region === 'left' ? ['label'] : [],
      })),
    ])(
      'keeps header and menu names associated with their own table for $description',
      async ({ columns, columnId, match, initialPinned = [] }) => {
        const user = userEvent.setup();
        const data: HeaderIdentityData[] = [
          { label: 'Zulu', 'full name': 'Zulu', alternate: 'Bravo' },
          { label: 'Alpha', 'full name': 'Alpha', alternate: 'Zulu' },
        ];
        const onSortingChange = vi.fn();
        const onColumnFiltersChange = vi.fn();
        const onColumnPinningChange = vi.fn();
        const props = {
          columns,
          data,
          defaultColumnPinning: { left: initialPinned },
          enableColumnFilter: true,
          enableColumnPinning: true,
          enablePagination: false,
          enableSorting: true,
          onColumnFiltersChange,
          onColumnPinningChange,
          onSortingChange,
        };
        render(
          <>
            <AdvancedTable {...props} caption="First table" />
            <AdvancedTable {...props} caption="Second table" />
          </>,
        );

        for (const table of screen.getAllByRole('table')) {
          const scope = within(table);
          const sort = scope.getByRole('button', { name: 'Value sort' });
          await user.click(sort);
          expect(sort.closest('th')).toHaveAttribute('aria-sort', 'ascending');
          expect(onSortingChange).toHaveBeenLastCalledWith([{ id: columnId, desc: false }]);

          const trigger = scope.getByRole('button', { name: 'Value column menu' });
          await user.tab();
          expect(trigger).toHaveFocus();
          await user.keyboard('{Enter}');
          const menu = await screen.findByRole('menu', { name: 'Value column menu' });
          expect(trigger).toHaveAttribute('aria-controls', menu.id);
          expect(screen.getByRole('textbox', { name: 'Filter' })).toHaveFocus();
          await user.keyboard(match);
          await user.keyboard('{Escape}');
          expect(onColumnFiltersChange).toHaveBeenLastCalledWith([{ id: columnId, value: match }]);
          await waitFor(() => expect(trigger).toHaveFocus());

          await user.keyboard('{Enter}');
          await user.click(await screen.findByRole('menuitem', { name: 'Pin left' }));
          expect(onColumnPinningChange).toHaveBeenLastCalledWith({ left: [...initialPinned, columnId], right: [] });
          expect(scope.getByRole('button', { name: 'Value sort' })).toBeInTheDocument();
          expect(scope.getByRole('button', { name: 'Value column menu' })).toBeInTheDocument();
        }

        const ids = Array.from(document.querySelectorAll('[id]'), element => element.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const table of screen.getAllByRole('table')) {
          for (const control of table.querySelectorAll('[aria-labelledby]')) {
            for (const id of (control.getAttribute('aria-labelledby') ?? '').split(/\s+/)) {
              expect(table.contains(document.getElementById(id))).toBe(true);
            }
          }
        }
      },
    );

    describe('column menu', () => {
      it('column menu is keyboard operable (open and close)', async () => {
        const user = userEvent.setup();
        render(<AdvancedTable columns={testColumns} data={testData} enableColumnFilter />);

        const trigger = screen.getByRole('button', { name: 'Name column menu' });
        trigger.focus();
        await user.keyboard('{Enter}');

        const filterInput = await screen.findByRole('textbox');
        await user.type(filterInput, 'Jane');
        await waitFor(() => expect(screen.queryByText('John')).not.toBeInTheDocument());

        await user.keyboard('{Escape}');
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
        await waitFor(() => expect(trigger).toHaveFocus());
      });

      it.each([
        { description: 'literal spaces', keys: 'alpha beta', expected: 'alpha beta' },
        { description: 'Backspace followed by a space', keys: 'alpha{Backspace} beta', expected: 'alph beta' },
      ])('preserves $description while filtering from the keyboard', async ({ keys, expected }) => {
        const user = userEvent.setup();
        const onColumnFiltersChange = vi.fn();
        const data = [
          { name: expected, age: 25 },
          { name: 'alphabeta', age: 30 },
        ];
        render(
          <AdvancedTable
            columns={testColumns}
            data={data}
            enableColumnFilter
            onColumnFiltersChange={onColumnFiltersChange}
          />,
        );

        const trigger = screen.getByRole('button', { name: 'Name column menu' });
        trigger.focus();
        await user.keyboard('{Enter}');
        const input = screen.getByRole('textbox', { name: 'Filter' });
        await user.keyboard(keys);
        expect(input).toHaveValue(expected);
        expect(input).toHaveFocus();

        await user.keyboard('{Escape}');
        expect(onColumnFiltersChange).toHaveBeenLastCalledWith([{ id: 'name', value: expected }]);
        expect(screen.getByRole('cell', { name: expected })).toBeInTheDocument();
        expect(screen.queryByRole('cell', { name: 'alphabeta' })).not.toBeInTheDocument();
        await waitFor(() => expect(trigger).toHaveFocus());
      });

      it('separates filter typing and caret editing from pin-action keyboard navigation', async () => {
        const user = userEvent.setup();
        render(
          <AdvancedTable
            columns={testColumns}
            data={[{ name: 'Peter', age: 25 }]}
            enableColumnFilter
            enableColumnPinning
          />,
        );

        const trigger = screen.getByRole('button', { name: 'Name column menu' });
        trigger.focus();
        await user.keyboard('{Enter}');
        const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Filter' });
        await user.keyboard('Peter');
        expect(input).toHaveValue('Peter');
        expect(input).toHaveFocus();

        await user.keyboard('{Home}');
        expect(input.selectionStart).toBe(0);
        await user.keyboard('{ArrowRight}');
        expect(input.selectionStart).toBe(1);
        await user.keyboard('{ArrowLeft}');
        expect(input.selectionStart).toBe(0);
        await user.keyboard('{End}');
        expect(input.selectionStart).toBe(5);
        expect(input).toHaveFocus();

        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('menuitem', { name: 'Pin left' })).toHaveFocus();
        await user.keyboard('{End}');
        expect(screen.getByRole('menuitem', { name: 'Pin right' })).toHaveFocus();
        await user.keyboard('pin l');
        expect(screen.getByRole('menuitem', { name: 'Pin left' })).toHaveFocus();
        await user.keyboard('{ArrowUp}');
        expect(input).toHaveFocus();
        expect(input).toHaveValue('Peter');

        await user.keyboard('{Escape}');
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
        await waitFor(() => expect(trigger).toHaveFocus());
      });

      it('the column menu trigger points aria-controls at the open menu', async () => {
        const user = userEvent.setup();
        render(<AdvancedTable columns={testColumns} data={testData} enableColumnFilter />);

        const trigger = screen.getByRole('button', { name: 'Name column menu' });
        expect(trigger).not.toHaveAttribute('aria-controls');

        await user.click(trigger);
        const menu = await screen.findByRole('menu');
        expect(trigger).toHaveAttribute('aria-controls', menu.id);
      });

      it('a menu with a filter section opens focused directly on the filter input', async () => {
        const user = userEvent.setup();
        render(<AdvancedTable columns={testColumns} data={testData} enableColumnFilter />);

        const trigger = screen.getByRole('button', { name: 'Name column menu' });
        trigger.focus();
        await user.keyboard('{Enter}');

        const filterInput = await screen.findByRole('textbox');
        await waitFor(() => expect(filterInput).toHaveFocus());
      });

      it('opening via Enter/Space focuses the first item directly, unlike a mouse click which focuses the menu itself', async () => {
        const user = userEvent.setup();
        render(<AdvancedTable columns={testColumns} data={testData} enableColumnPinning />);

        const trigger = screen.getByRole('button', { name: 'Name column menu' });
        trigger.focus();
        await user.keyboard('{Enter}');

        expect(screen.getByRole('menuitem', { name: 'Pin left' })).toHaveFocus();

        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('menuitem', { name: 'Pin right' })).toHaveFocus();
      });

      it('opening via mouse click focuses the menu itself —> Arrow Down then selects the first item', async () => {
        const user = userEvent.setup();
        render(<AdvancedTable columns={testColumns} data={testData} enableColumnPinning />);

        const trigger = screen.getByRole('button', { name: 'Name column menu' });
        await user.click(trigger);

        const menu = await screen.findByRole('menu');
        expect(menu).toHaveFocus();

        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('menuitem', { name: 'Pin left' })).toHaveFocus();
      });

      it('the focused menu item carries a focus-visible outline class for keyboard users', async () => {
        // While we shouldn't normally test classes, this one is important, without visual indicators, we can't tell where we are at.
        const user = userEvent.setup();
        render(<AdvancedTable columns={testColumns} data={testData} enableColumnPinning />);

        const trigger = screen.getByRole('button', { name: 'Name column menu' });
        trigger.focus();
        await user.keyboard('{Enter}');

        const firstItem = screen.getByRole('menuitem', { name: 'Pin left' });
        expect(firstItem).toHaveFocus();
        expect(firstItem.className).toContain('focus-visible:focus-outline');

        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('menuitem', { name: 'Pin right' }).className).toContain('focus-visible:focus-outline');
      });

      it('the hidden "column menu" text that names the trigger is not separately reachable/announced', () => {
        render(<AdvancedTable columns={testColumns} data={testData} enableColumnFilter />);

        const trigger = screen.getByRole('button', { name: 'Name column menu' });
        const hiddenLabelId = trigger.getAttribute('aria-labelledby')?.split(' ')[1];
        const hiddenLabel = document.getElementById(hiddenLabelId as string) as HTMLElement;
        expect(hiddenLabel).toHaveTextContent('column menu');
        expect(hiddenLabel).toHaveAttribute('aria-hidden', 'true');
      });
    });

    it('two fully-featured tables on one page produce no DOM id collisions, each correctly self-associated', () => {
      const fullFeatureProps = {
        columns: testColumns,
        data: fullFeatureData,
        defaultExpanded: ['John'],
        enableColumnFilter: true,
        enableColumnPinning: true,
        enableColumnReordering: true,
        enableColumnResizing: true,
        enableGrouping: true,
        enableRowPinning: true,
        enableRowSelection: true,
        enableSorting: true,
        rowKey: 'name' as const,
      };

      const { container } = render(
        <>
          <AdvancedTable {...fullFeatureProps} />
          <AdvancedTable {...fullFeatureProps} />
        </>,
      );

      const tables = container.querySelectorAll('table');
      expect(tables).toHaveLength(2);
      expect(tables[0].id).toBeTruthy();
      expect(tables[1].id).not.toBe(tables[0].id);

      // Every element with an `id`, across both tables, is unique.
      const ids = Array.from(container.querySelectorAll('[id]')).map(el => el.id);
      expect(new Set(ids).size).toBe(ids.length);

      // Each top-level child of `container` is one whole <AdvancedTable> instance
      const tableRoots = Array.from(container.children) as HTMLElement[];
      expect(tableRoots).toHaveLength(2);

      // Check each table for their correct attributes
      const referenceAttrs = ['aria-controls', 'aria-describedby', 'aria-labelledby', 'aria-owns'];
      tableRoots.forEach(root => {
        referenceAttrs.forEach(attr => {
          root.querySelectorAll(`[${attr}]`).forEach(el => {
            const referencedIds = (el.getAttribute(attr) ?? '').split(/\s+/).filter(Boolean);
            referencedIds.forEach(id => {
              const referenced = document.getElementById(id);
              expect(referenced).not.toBeNull();
              expect(root.contains(referenced)).toBe(true);
            });
          });
        });
      });
    });
  });

  describe('types and public API', () => {
    it('requires defined columns while preserving optional row fields', () => {
      type OptionalRow = { name: string; note?: string };
      expectTypeOf<Extract<AdvancedTableColumn<OptionalRow>, undefined>>().toBeNever();

      const columns: AdvancedTableColumn<OptionalRow>[] = [
        { key: 'name', title: 'Name' },
        {
          key: 'note',
          title: 'Note',
          render: (value, row) => {
            expectTypeOf(value).toEqualTypeOf<string | undefined>();
            expectTypeOf(row).toEqualTypeOf<OptionalRow>();
            return value?.toUpperCase() ?? 'Not provided';
          },
        },
      ];
      render(
        <AdvancedTable<OptionalRow>
          columns={columns}
          data={[{ name: 'Item A', note: 'Present' }, { name: 'Item B' }, { name: 'Item C', note: undefined }]}
          enablePagination={false}
        />,
      );

      expect(
        screen
          .getAllByRole('row')
          .slice(1)
          .map(row =>
            within(row)
              .getAllByRole('cell')
              .map(cell => cell.textContent),
          ),
      ).toEqual([
        ['Item A', 'PRESENT'],
        ['Item B', 'Not provided'],
        ['Item C', 'Not provided'],
      ]);
    });

    it('rejects a column key that is not part of the row type', () => {
      // @ts-expect-error 'nope' is not a key of TestData
      const badColumn: AdvancedTableColumn<TestData> = { key: 'nope', title: 'Nope' };
      expect(badColumn).toBeDefined();
    });

    it('passing both caption and aria-labelledby is a type error', () => {
      // @ts-expect-error aria-labelledby can't be combined with caption
      const badProps: AdvancedTableProps<TestData> = {
        columns: testColumns,
        data: testData,
        caption: 'People',
        'aria-labelledby': 'people-heading',
      };
      expect(badProps).toBeDefined();
    });

    it('enabling selection without rowKey is a type error', () => {
      // @ts-expect-error rowKey is required when enableRowSelection is set
      const badProps: AdvancedTableProps<TestData> = { columns: testColumns, data: testData, enableRowSelection: true };
      expect(badProps).toBeDefined();
    });

    it('enabling row pinning without rowKey is a type error', () => {
      // @ts-expect-error rowKey is required when enableRowPinning is set
      const badProps: AdvancedTableProps<TestData> = { columns: testColumns, data: testData, enableRowPinning: true };
      expect(badProps).toBeDefined();
    });

    it('enabling expansion without rowKey is a type error', () => {
      // @ts-expect-error rowKey is required when onExpandedChange is set
      const badProps: AdvancedTableProps<TestData> = {
        columns: testColumns,
        data: testData,
        onExpandedChange: vi.fn(),
      };
      expect(badProps).toBeDefined();
    });
  });
});
