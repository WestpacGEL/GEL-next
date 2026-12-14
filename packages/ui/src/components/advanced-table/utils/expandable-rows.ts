import { Row } from '@tanstack/react-table';

type RowWithSubRows<T> = T & { subRows?: RowWithSubRows<T>[] };

/** Retained pinned core rows need the same group-adjusted depth as displayed rows. */
export function getEffectiveRowDepth<T>(row: Row<T>, groupingDepth: number): number {
  return row.getIsPinned()
    ? row.getParentRows().filter(parent => !parent.getIsGrouped()).length + groupingDepth
    : row.depth;
}

/** Returns whether any data row can expand, starting beneath the active group levels. */
export function hasExpandableRows<T>(
  data: T[],
  getRowCanExpand: ((row: T, info: { depth: number }) => boolean) | undefined,
  hasDetailPanel: boolean,
  groupingDepth: number,
): boolean {
  if (!getRowCanExpand && hasDetailPanel) return data.length > 0;

  const check = (rows: RowWithSubRows<T>[], depth: number): boolean =>
    rows.some(row => {
      if (getRowCanExpand ? getRowCanExpand(row, { depth }) : Boolean(row.subRows?.length)) return true;
      return row.subRows ? check(row.subRows, depth + 1) : false;
    });

  return check(data as RowWithSubRows<T>[], groupingDepth);
}
