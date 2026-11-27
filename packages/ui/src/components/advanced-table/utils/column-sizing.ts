import { ColumnDef, ColumnSizingState, defaultColumnSizing } from '@tanstack/react-table';

import { RESERVED_COLUMN_IDS } from './reserved-columns.js';

/**
 * Resolve responsive defaults into TanStack pixels. The scroll container, not
 * the overflowing table, is the percentage basis, so resizing cannot feed back
 * into percentage calculations. Explicit sizing state remains pixel overrides.
 */
export function resolveColumnSizes<T>(
  columns: ColumnDef<T>[],
  columnSizing: ColumnSizingState,
  containerWidth: number,
  fillContainer: boolean,
): ColumnDef<T>[] {
  let totalSize = 0;
  let flexibleSize = 0;

  const isFlexible = (column: ColumnDef<T>) =>
    !RESERVED_COLUMN_IDS.includes(column.id ?? '') && !(column.id && column.id in columnSizing);

  function resolveDefaults(definitions: ColumnDef<T>[]): ColumnDef<T>[] {
    return definitions.map(column => {
      if ('columns' in column && column.columns) {
        return { ...column, columns: resolveDefaults(column.columns) };
      }

      const configuredSize = column.meta?.width
        ? (parseFloat(column.meta.width) / 100) * containerWidth
        : (column.size ?? defaultColumnSizing.size);
      const minSize = column.minSize ?? defaultColumnSizing.minSize;
      const maxSize = column.maxSize ?? defaultColumnSizing.maxSize;
      const size = Math.min(maxSize, Math.max(minSize, configuredSize));
      const currentSize = Math.min(maxSize, Math.max(minSize, columnSizing[column.id ?? ''] ?? size));
      totalSize += currentSize;
      if (isFlexible(column)) flexibleSize += size;
      return { ...column, size };
    });
  }

  const resolved = resolveDefaults(columns);
  const extraSpace = fillContainer ? Math.max(0, containerWidth - totalSize) : 0;
  if (!extraSpace || !flexibleSize) return resolved;

  // Replace CSS min-width stretching with modeled widths so sticky offsets
  // include the extra space too. Never stretch reserved or explicitly resized columns.
  function fillDefaults(definitions: ColumnDef<T>[]): ColumnDef<T>[] {
    return definitions.map(column => {
      if ('columns' in column && column.columns) {
        return { ...column, columns: fillDefaults(column.columns) };
      }
      const size = column.size ?? defaultColumnSizing.size;
      return isFlexible(column) ? { ...column, size: size + (extraSpace * size) / flexibleSize } : column;
    });
  }

  return fillDefaults(resolved);
}
