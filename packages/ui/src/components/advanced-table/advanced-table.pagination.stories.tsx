import { type Meta, StoryFn, type StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Button } from '../button/index.js';

import { AdvancedTable } from './advanced-table.component.js';
import {
  type AdvancedTableColumn,
  type AdvancedTableColumnFiltersState,
  type AdvancedTablePaginationState,
} from './advanced-table.types.js';
import { makePersonData, personColumns } from './story-utils/index.js';

const data = makePersonData(25);

const columns = personColumns;

const meta: Meta<typeof AdvancedTable> = {
  title: 'Components/Advanced Table/Pagination',
  component: AdvancedTable,
  tags: ['autodocs'],
  decorators: [(Story: StoryFn) => <Story />],
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Pagination is on by default: the table shows one page of rows at a time with
 * pagination controls and a page-size selector.
 */
export const Default: Story = {
  render: () => <AdvancedTable caption="People" columns={columns} data={data} />,
};

/** `pageSizeOptions` configures the page sizes offered in the selector. */
export const CustomPageSizes: Story = {
  render: () => <AdvancedTable caption="People" columns={columns} data={data} pageSizeOptions={[8, 16, 24]} />,
};

/** `enablePagination={false}` renders every row at once, with no pagination controls. */
export const Disabled: Story = {
  render: () => <AdvancedTable caption="People" columns={columns} data={data} enablePagination={false} />,
};

/**
 * Controlled: the parent owns pagination state via the `pagination` /
 * `onPaginationChange` triple, so the current page and page size can be synced
 * with the URL or analytics.
 *
 * Note: this pagination is still handled inside the table, only the data is still the whole set.
 * Please see the Pagination API example "Server API" for an example with `manualPagination`
 */
export const Controlled: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [pagination, setPagination] = useState<AdvancedTablePaginationState>({ pageIndex: 0, pageSize: 10 });

    return (
      <>
        <p className="pb-2 typography-body-8">
          Parent owns pagination. Current page: {pagination.pageIndex + 1}, page size: {pagination.pageSize}
        </p>
        <AdvancedTable
          caption="Controlled pagination"
          columns={columns}
          data={data}
          onPaginationChange={setPagination}
          pagination={pagination}
        />
      </>
    );
  },
};

const paginationReviewData = Array.from({ length: 25 }, (_, index) => ({
  record: `Record ${String(index + 1).padStart(2, '0')}`,
  category: index < 12 ? 'Keep' : 'Other',
}));
const reducedPaginationReviewData = paginationReviewData.slice(0, 12);
const paginationReviewColumns: AdvancedTableColumn<(typeof paginationReviewData)[number]>[] = [
  { key: 'record', title: 'Record', width: 240 },
  { key: 'category', title: 'Category', width: 240, enableColumnFilter: true },
];
const paginationReviewInitialPage: AdvancedTablePaginationState = { pageIndex: 4, pageSize: 5 };

function PaginationResetReview() {
  const [pagination, setPagination] = useState(paginationReviewInitialPage);
  const [columnFilters, setColumnFilters] = useState<AdvancedTableColumnFiltersState>([]);
  const [reducedData, setReducedData] = useState(false);
  const rows = reducedData ? reducedPaginationReviewData : paginationReviewData;
  const filter = columnFilters.find(columnFilter => columnFilter.id === 'category')?.value.toLowerCase() ?? '';
  const matchingCount = rows.filter(row => row.category.toLowerCase().includes(filter)).length;
  const pageCount = Math.ceil(matchingCount / pagination.pageSize);
  const lastPageIndex = Math.max(0, pageCount - 1);

  const resetExample = () => {
    setReducedData(false);
    setColumnFilters([]);
    setPagination(paginationReviewInitialPage);
  };

  return (
    <div className="max-w-[1000px] space-y-4">
      <p className="typography-body-9">
        Start on page 5 of 5. Either reduction leaves 12 matching records across 3 pages, but the current table keeps
        page 5 selected and displays no body rows. Reset between scenarios; the Category menu also supports filtering.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setColumnFilters([{ id: 'category', value: 'Keep' }])}>Filter to 12 matches</Button>
        <Button onClick={() => setReducedData(true)}>Shrink data to 12 rows</Button>
        <Button look="faint" onClick={resetExample}>
          Reset to page 5
        </Button>
      </div>
      <p aria-live="polite" className="typography-body-9">
        Requested page: {pagination.pageIndex + 1}. Available pages: {pageCount}. Matching records: {matchingCount}.
        Supplied records: {rows.length}.
      </p>
      {matchingCount > 0 && pagination.pageIndex > lastPageIndex && (
        <p className="typography-body-9">
          The requested page is outside the available pages, despite matching records.
        </p>
      )}
      <AdvancedTable
        caption="Pagination reset design review"
        columnFilters={columnFilters}
        columns={paginationReviewColumns}
        data={rows}
        enableColumnFilter
        onColumnFiltersChange={setColumnFilters}
        onPaginationChange={setPagination}
        pagination={pagination}
      />
      <section aria-label="Pagination design options" className="space-y-3 border-t border-border-muted-soft pt-4">
        <h3 className="typography-body-8">Design options: manual previews only</h3>
        <p className="typography-body-9">
          Should a results change return to the first page, move only an invalid page to the last valid page, or leave
          reconciliation to the consuming application? These buttons illustrate the first two destinations; neither
          policy runs automatically or changes the component.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button look="faint" onClick={() => setPagination(current => ({ ...current, pageIndex: 0 }))}>
            Go to first page
          </Button>
          <Button look="faint" onClick={() => setPagination(current => ({ ...current, pageIndex: lastPageIndex }))}>
            Go to last valid page
          </Button>
        </div>
      </section>
    </div>
  );
}

/**
 * > Temporary design review: filtering or reducing data can leave the selected page out of range.
 * > Starts on page 5 with 25 records; reduce to 12 to retain page 5 despite having only 3 pages.
 * > First/last-page buttons are story-local manual previews, not implemented or approved reset policies.
 */
export const TemporaryPaginationReset: Story = {
  name: 'Temporary: Pagination Reset After Results Change',
  render: () => <PaginationResetReview />,
};
