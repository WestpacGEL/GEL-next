import { ExpandedState, Row, RowSelectionState, Table } from '@tanstack/react-table';

import { AdvancedTableExpandedState, AdvancedTableRowKey } from '../advanced-table.types.js';

/** Derives a row's stable id from `rowKey`: the field value (stringified) for
 * a `keyof T`, or the function's return value. */
export function resolveRowId<T>(rowKey: AdvancedTableRowKey<T>, row: T): string {
  return typeof rowKey === 'function' ? rowKey(row) : String(row[rowKey]);
}

type RowWithSubRows<T> = T & { subRows?: RowWithSubRows<T>[] };

/**
 * Escape separators within each key before joining tree paths. Literal dots must
 * not become ancestry, colons must not become TanStack group IDs, and literal
 * percent escapes must remain distinct from encoded keys. Ordinary keys retain
 * their existing IDs; selection and expansion use this same path format.
 */
export function compositeRowId(key: string, parentId: string | undefined): string {
  const ownId = key.replace(/%/g, '%25').replace(/\./g, '%2E').replace(/:/g, '%3A');
  return parentId === undefined ? ownId : `${parentId}.${ownId}`;
}

/** Returns every row ID in the data set including nested rows. */
export function collectRowIds<T>(data: T[], rowKey: AdvancedTableRowKey<T>): Set<string> {
  const ids = new Set<string>();

  const walk = (rows: RowWithSubRows<T>[], parentId: string | undefined) => {
    for (const row of rows) {
      const id = compositeRowId(resolveRowId(rowKey, row), parentId);
      ids.add(id);
      if (row.subRows) walk(row.subRows, id);
    }
  };

  walk(data as RowWithSubRows<T>[], undefined);
  return ids;
}

/**
 * Clear stale parent selection using the checkbox's subtree: filtered children
 * for ordinary rows, complete core children for retained pinned rows. Use roots
 * before grouping/pagination, leaving IDs outside that scope untouched.
 */
export function normalizeRowSelection<T>(ids: string[], table: Table<T>): string[] {
  const selected = new Set(ids);
  const coreRowModel = table.getCoreRowModel();

  const walk = (rows: Row<T>[]): boolean =>
    rows.reduce((allSelected, row) => {
      const selectionRow = row.getIsPinned() ? coreRowModel.rowsById[row.id] : row;
      const allChildrenSelected = selectionRow.subRows.length
        ? walk(selectionRow.subRows)
        : selected.has(selectionRow.id);
      if (!allChildrenSelected) selected.delete(selectionRow.id);
      return allSelected && allChildrenSelected;
    }, true);

  walk([...table.getFilteredRowModel().rows, ...coreRowModel.rows.filter(row => row.getIsPinned())]);
  return [...selected];
}

/** Namespace and encode the DOM id without changing the public row identity or creating ARIA IDREF separators. */
export function rowElementId(tableId: string, rowId: string): string {
  return `${tableId}-row-${encodeURIComponent(rowId)}`;
}

/** Converts the public `string[]` of selected row ids into the `RowSelectionState`
 * record (`Record<id, true>`) TanStack's row-selection engine expects. When the
 * complete dataset is available, pass `validIds` to drop stale IDs. Omit it for
 * server-provided subsets so selections outside the current response survive. */
export function idsToSelectionState(ids: string[], validIds?: Set<string>): RowSelectionState {
  const selection: RowSelectionState = {};
  for (const id of ids) {
    if (!validIds || validIds.has(id)) selection[id] = true;
  }
  return selection;
}

/** Converts TanStack's `RowSelectionState` record back into the public `string[]`
 * of selected row ids. */
export function selectionStateToIds(selection: RowSelectionState): string[] {
  return Object.entries(selection)
    .filter(([, isSelected]) => isSelected)
    .map(([id]) => id);
}

/**
 * Converts the public {@link AdvancedTableExpandedState} into TanStack's
 * `ExpandedState`. Unlike {@link idsToSelectionState}, this doesn't drop ids
 * that don't match a known row — expansion ids include ones TanStack makes
 * up itself (for grouped rows) or plain index ids (when there's no
 * `rowKey`), so filtering them the way selection does actually broke
 * expand/collapse instead of protecting anything.
 */
// eslint-disable-next-line sonarjs/function-return-type -- ExpandedState is TanStack's own `true | Record<string, boolean>`.
export function idsToExpandedState(state: AdvancedTableExpandedState): ExpandedState {
  if (state === true) return true;
  const expanded: ExpandedState = {};
  for (const id of state) {
    expanded[id] = true;
  }
  return expanded;
}

/** Converts TanStack's `ExpandedState` back into the public
 * {@link AdvancedTableExpandedState} (mirrors {@link selectionStateToIds}). */
// eslint-disable-next-line sonarjs/function-return-type -- AdvancedTableExpandedState is legitimately `string[] | true`.
export function expandedStateToIds(state: ExpandedState): AdvancedTableExpandedState {
  if (state === true) return true;
  return Object.entries(state)
    .filter(([, isExpanded]) => isExpanded)
    .map(([id]) => id);
}
