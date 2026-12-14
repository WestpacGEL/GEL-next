import { Column } from '@tanstack/react-table';
import { CSSProperties } from 'react';

export type PinnedEdge = 'left' | 'right' | undefined;

export type ColumnPinningStyleInfo = {
  /** Whether the column is currently pinned to either side. */
  isPinned: boolean;
  /** Set when this column sits at the pinned/unpinned scroll boundary, for the edge-shadow variant. */
  pinnedEdge: PinnedEdge;
  /** Sticky positioning, computed from the same `column.getSize()` the root `<colgroup>` uses. */
  style: CSSProperties;
};

/**
 * Derives sticky-position styling for a leaf cell or a contiguous header segment.
 * `lastColumn` is the segment's final visible leaf, in the same pinning region as `column`.
 * Shared by the head and cell components so a future fix to this math only
 * has to land in one place.
 * Headers use a higher layer than body cells to cover scrolling resize handles.
 */
export function getColumnPinningStyleInfo<T>(
  column: Column<T, unknown>,
  zIndex = 1,
  lastColumn = column,
): ColumnPinningStyleInfo {
  const pinned = column.getIsPinned();
  const isLastLeftPinned = pinned === 'left' && lastColumn.getIsLastColumn('left');
  const isFirstRightPinned = pinned === 'right' && column.getIsFirstColumn('right');
  let pinnedEdge: PinnedEdge;
  if (isLastLeftPinned) pinnedEdge = 'left';
  else if (isFirstRightPinned) pinnedEdge = 'right';

  return {
    isPinned: Boolean(pinned),
    pinnedEdge,
    style: {
      position: pinned ? 'sticky' : undefined,
      left: pinned === 'left' ? column.getStart('left') : undefined,
      right: pinned === 'right' ? lastColumn.getAfter('right') : undefined,
      zIndex: pinned ? zIndex : undefined,
    },
  };
}
