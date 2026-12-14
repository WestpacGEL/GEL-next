import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { flexRender, Header, type SortDirection } from '@tanstack/react-table';
import { CSSProperties, useId } from 'react';

import { ArrowDownIcon, ArrowUpIcon, SortIcon } from '../../../icon/index.js';
import { VisuallyHidden } from '../../../visually-hidden/index.js';
import { ColumnReorderInfo, useAdvancedTableContext } from '../../advanced-table.context.js';
import { getPrefersReducedMotion } from '../../utils/column-order.js';
import {
  canGroupColumn,
  canPinColumn,
  canReorderColumn,
  canResizeColumn,
  getColumnMeta,
  getColumnPinningStyleInfo,
  RESERVED_COLUMN_IDS,
} from '../../utils/index.js';
import { AdvancedTableColumnMenu } from '../advanced-table-column-menu/index.js';
import { AdvancedTableResizeHandle } from '../advanced-table-resize-handle/index.js';

import { styles as advancedTableHeadStyles } from './advanced-table-head.styles.js';
import { AdvancedTableHeaderCellProps } from './advanced-table-head.types.js';

type SortingDirections = SortDirection | false;

function getAriaSort(canSort: boolean, direction: SortingDirections) {
  if (!canSort) return undefined;
  if (direction === 'asc') return 'ascending';
  if (direction === 'desc') return 'descending';
  return 'none';
}

/** Resolves which per-column controls this header cell shows. */
function getColumnCapabilities<T>(
  header: Header<T, unknown>,
  reorderInfo: ColumnReorderInfo,
  enableColumnReordering: boolean | undefined,
) {
  const { column } = header;
  const isReserved = RESERVED_COLUMN_IDS.includes(column.id);
  const canPin = canPinColumn(column);
  const canGroup = canGroupColumn(column);
  const canResize = canResizeColumn(column);
  const canReorder = canReorderColumn(header, reorderInfo, enableColumnReordering);
  const showColumnMenu = (column.getCanFilter() || canPin || canGroup || canReorder) && !isReserved;

  return { isReserved, canResize, canReorder, showColumnMenu };
}

/** Renders a single header cell: the label plus (when sortable) the sort toggle. */
function AdvancedTableHeaderCell<T>({ header }: AdvancedTableHeaderCellProps<T>) {
  const {
    bordered,
    columnDragInterrupted,
    enableColumnPinning,
    enableColumnReordering,
    loading,
    padding,
    reorderInfo,
  } = useAdvancedTableContext<T>();
  const headerId = useId();

  const { column } = header;
  const canSort = column.getCanSort();
  const sortDirection = column.getIsSorted();
  const ariaSort = getAriaSort(canSort, sortDirection);

  const labelId = `${headerId}-label`;
  const sortActionId = `${headerId}-sort-action`;

  const { canReorder, canResize, isReserved, showColumnMenu } = getColumnCapabilities(
    header,
    reorderInfo,
    enableColumnReordering,
  );
  // A column group can have separate headers in each pinning region. Only use
  // this header's actual leaves, not every leaf of its parent column definition.
  const leafHeaders = header.getLeafHeaders().filter(leaf => leaf.subHeaders.length === 0);
  const firstColumn = leafHeaders[0].column;
  const lastColumn = leafHeaders[leafHeaders.length - 1].column;
  // Resize handles use layer 1; pinned headers must cover handles scrolling underneath.
  const { isPinned, pinnedEdge, style: pinningStyle } = getColumnPinningStyleInfo(firstColumn, 2, lastColumn);

  // The reserved selection column is always structurally sticky but only gets the pinned-look styling when the pinning feature is actually enabled
  const showPinnedStyling = isPinned && (!isReserved || Boolean(enableColumnPinning));
  const { align } = getColumnMeta(column);
  const styles = advancedTableHeadStyles({
    align,
    bordered,
    isPinned: showPinnedStyling,
    padding,
    pinnedEdge: showPinnedStyling ? pinnedEdge : undefined,
  });

  const { attributes, isDragging, listeners, setNodeRef, transform, transition } = useSortable({
    id: column.id,
    disabled: !canReorder || loading,
  });

  // dnd-kit computes `transition` itself, we don't use Tailwind animation classes or they will clash.
  const showDrag = canReorder && !loading && !columnDragInterrupted;
  const dragStyle: CSSProperties = showDrag
    ? {
        transform: CSS.Translate.toString(transform),
        transition: getPrefersReducedMotion() ? undefined : transition,
      }
    : {};

  return (
    <th
      aria-sort={header.isPlaceholder ? undefined : ariaSort}
      className={styles.th({ isDragging: showDrag && isDragging })}
      colSpan={header.colSpan}
      ref={canReorder ? setNodeRef : undefined}
      scope="col"
      style={{ ...pinningStyle, ...dragStyle }}
    >
      {header.isPlaceholder ? null : (
        <div className={styles.headerContent()}>
          {canReorder ? (
            <button className={styles.dragHandle()} disabled={loading} type="button" {...attributes} {...listeners}>
              <span id={labelId}>{flexRender(column.columnDef.header, header.getContext())}</span>
            </button>
          ) : (
            <span id={labelId}>{flexRender(column.columnDef.header, header.getContext())}</span>
          )}
          {canSort && (
            <button
              // using `aria-disabled` over `disabled` to not loose remove
              aria-disabled={loading || undefined}
              aria-labelledby={`${labelId} ${sortActionId}`}
              className={styles.sortButton()}
              onClick={loading ? undefined : column.getToggleSortingHandler()}
              type="button"
            >
              {!sortDirection && <SortIcon aria-hidden size="small" />}
              {sortDirection === 'asc' && <ArrowUpIcon aria-hidden size="small" />}
              {sortDirection === 'desc' && <ArrowDownIcon aria-hidden size="small" />}
              <VisuallyHidden id={sortActionId} tag="span">
                {/* We are using a static "sort" label here, so it doesn't re-announce on every change, 
                the column already has `aria-sort`, and this button's label doesn't clash with the
                change announcements. */}
                sort
              </VisuallyHidden>
            </button>
          )}
          {showColumnMenu && <AdvancedTableColumnMenu header={header} labelId={labelId} />}
          {canResize && !header.isPlaceholder && <AdvancedTableResizeHandle header={header} />}
        </div>
      )}
    </th>
  );
}

export function AdvancedTableHead<T>() {
  const { table } = useAdvancedTableContext<T>();
  const styles = advancedTableHeadStyles();
  const regions = [table.getLeftHeaderGroups(), table.getCenterHeaderGroups(), table.getRightHeaderGroups()];

  return (
    <thead className={styles.tableHead()}>
      {table.getHeaderGroups().map((headerGroup, depth) => (
        <tr className={styles.headerRow()} key={headerGroup.id}>
          {regions
            .flatMap(groups => groups[depth].headers)
            .map(header => (
              <AdvancedTableHeaderCell header={header} key={header.id} />
            ))}
        </tr>
      ))}
    </thead>
  );
}
