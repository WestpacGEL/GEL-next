import { Table } from '@tanstack/react-table';

import { AdvancedTableRowKey } from '../advanced-table.types.js';

import { compositeRowId, resolveRowId } from './row-id.js';

type RowWithSubRows<T> = T & { subRows?: RowWithSubRows<T>[] };

/** Pinned rows ignore group collapse, but still respect collapsed data-tree ancestors. */
export function getVisiblePinnedRows<T>(table: Table<T>) {
  return (table.getState().rowPinning.top ?? [])
    .map(id => table.getRow(id, true))
    .filter(row => row.getParentRows().every(parent => parent.getIsGrouped() || parent.getIsExpanded()));
}

/**
 * Expands the public API, parent-only pinned ids into the full cascaded set
 * TanStack's row-pinning state needs (parent + every descendant at every
 * depth, using the shared escaped path format), by walking `subRows`
 * directly off `data` before TanStack Table instance.
 */
export function expandPinnedRowIds<T>(pinnedIds: string[], data: T[], rowKey?: AdvancedTableRowKey<T>): string[] {
  if (rowKey === undefined || pinnedIds.length === 0) return [];
  const pinned = new Set(pinnedIds);
  const expanded: string[] = [];

  const walk = (rows: RowWithSubRows<T>[], parentId: string | undefined, ancestorPinned: boolean) => {
    for (const row of rows) {
      const key = resolveRowId(rowKey, row);
      const id = compositeRowId(key, parentId);
      // The public contract only ever lists top-level ids (no parent prefix),
      // so a row's own id only needs checking against `pinned` at the top
      // level — at any deeper level, only cascading from an ancestor pins it.
      const isPinned = ancestorPinned || (parentId === undefined && pinned.has(key));
      if (isPinned) expanded.push(id);
      if (row.subRows) walk(row.subRows, id, isPinned);
    }
  };

  walk(data as RowWithSubRows<T>[], undefined, false);
  return expanded;
}

/**
 * Collapses TanStack's cascaded row-pinning ids (parent + every descendant,
 * in the shared escaped path format) back down to the public API, parent-only
 * contract: only a top-level row's raw key is ever reported. For controlled row pinning.
 */
export function collapsePinnedRowIds<T>(ids: string[], data: T[], rowKey?: AdvancedTableRowKey<T>): string[] {
  if (rowKey === undefined || ids.length === 0) return [];
  const idSet = new Set(ids);
  const roots: string[] = [];

  for (const row of data) {
    const key = resolveRowId(rowKey, row);
    if (idSet.has(compositeRowId(key, undefined))) roots.push(key);
  }
  return roots;
}
