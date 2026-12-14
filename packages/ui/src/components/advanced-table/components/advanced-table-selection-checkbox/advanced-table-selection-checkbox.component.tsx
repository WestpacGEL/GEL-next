import { Row, RowSelectionState, Table } from '@tanstack/react-table';
import { useRef } from 'react';
import { mergeProps, useCheckbox, useFocusRing } from 'react-aria';
import { useToggleState } from 'react-stately';

import { RemoveIcon, TickIcon } from '../../../icon/index.js';
import { VisuallyHidden } from '../../../visually-hidden/index.js';
import { useAdvancedTableContext } from '../../advanced-table.context.js';
import { getVisiblePinnedRows } from '../../utils/index.js';

import { styles as checkboxStyles } from './advanced-table-selection-checkbox.styles.js';
import {
  AdvancedTableRowCheckboxProps,
  AdvancedTableSelectAllCheckboxProps,
} from './advanced-table-selection-checkbox.types.js';

type BaseCheckboxProps = {
  'aria-label': string;
  isDisabled?: boolean;
  isIndeterminate?: boolean;
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
};

/** TODO: determine if we should extract the Checkbox component from the existing GEL component */
function BaseCheckbox({
  'aria-label': ariaLabel,
  isDisabled,
  isIndeterminate,
  isSelected,
  onChange,
}: BaseCheckboxProps) {
  const state = useToggleState({ isDisabled, isSelected, onChange });
  const ref = useRef(null);
  const { inputProps } = useCheckbox({ 'aria-label': ariaLabel, isDisabled, isIndeterminate }, state, ref);
  const { isFocusVisible, focusProps } = useFocusRing();
  const styles = checkboxStyles({ isFocusVisible });

  return (
    <label className={styles.base()}>
      <VisuallyHidden tag="span">
        <input {...mergeProps(inputProps, focusProps)} ref={ref} />
      </VisuallyHidden>
      <span className={styles.checkbox()}>
        {isSelected && !isIndeterminate && (
          <TickIcon aria-hidden className={styles.checkIcon()} color="hero" size="small" />
        )}
        {isIndeterminate && <RemoveIcon aria-hidden className={styles.checkIcon()} color="hero" size="small" />}
      </span>
    </label>
  );
}

/** Pinned data rows retain their complete subtree, not the filtered parent's pruned children. */
function getSelectionRow<T>(row: Row<T>, table: Table<T>): Row<T> {
  return row.getIsPinned() && !row.getIsGrouped() ? table.getCoreRowModel().rowsById[row.id] : row;
}

/**
 * Sets `row` and every one of its descendants to `value` in `selection`, in place.
 * Bypasses `row.toggleSelected`, which bails out (no-ops) whenever the row's own raw
 * selection id already happens to match the requested value.
 */
function applySelectionRecursively<T>(row: Row<T>, value: boolean, selection: RowSelectionState) {
  if (row.getCanSelect()) {
    if (value) selection[row.id] = true;
    else Reflect.deleteProperty(selection, row.id);
  }
  row.subRows.forEach(subRow => applySelectionRecursively(subRow, value, selection));
}

/** Per-row checkbox rendered in the reserved select column. */
export function AdvancedTableRowCheckbox<T>({ row, table }: AdvancedTableRowCheckboxProps<T>) {
  // Use the total flat count (not the page-relative row model) so numbering stays stable
  // across pages and across expand/collapse. Falls back to row.index if the row's been
  // filtered out of the row model entirely.
  const visibleIndex = table.getPrePaginationRowModel().flatRows.indexOf(row);
  const displayIndex = visibleIndex === -1 ? row.index : visibleIndex;
  const selectionRow = getSelectionRow(row, table);
  const hasCollapsedChildren = selectionRow.subRows.length > 0 && !row.getIsExpanded();

  const allChildrenSelected = selectionRow.getIsAllSubRowsSelected();
  // A parent selected while filtering may gain unselected children when the filter is cleared.
  const isIndeterminate =
    selectionRow.getIsSomeSelected() ||
    (selectionRow.subRows.length > 0 && selectionRow.getIsSelected() && !allChildrenSelected);

  return (
    <BaseCheckbox
      isIndeterminate={isIndeterminate}
      // Fix for nested selection rows:
      // A parent whose children are all individually selected shows as checked too — but never alongside indeterminate
      // A stale own-id selection bit must not leak through, or clicking a row that's showing as
      // indeterminate would toggle to deselecting everything instead of selecting the rest.
      isSelected={!isIndeterminate && (selectionRow.getIsSelected() || allChildrenSelected)}
      onChange={value =>
        table.setRowSelection(old => {
          const next = { ...old };
          applySelectionRecursively(selectionRow, value, next);
          return next;
        })
      }
      // TODO: when we have table column headers for rows, this should label to that row "Select row X"
      aria-label={
        hasCollapsedChildren ? `Select row ${displayIndex + 1} and collapsed rows` : `Select row ${displayIndex + 1}`
      }
    />
  );
}

/** Header "select-all in current page" checkbox rendered in the reserved select column. */
export function AdvancedTableSelectAllCheckbox<T>({ table }: AdvancedTableSelectAllCheckboxProps<T>) {
  const { loading } = useAdvancedTableContext<T>();
  // Pinned rows are rendered independently of pagination and may belong to another page.
  const visibleRows = [...table.getRowModel().flatRows, ...getVisiblePinnedRows(table)]
    .map(row => getSelectionRow(row, table))
    .filter(row => row.getCanSelect());
  // Match the per-row checkbox so parents with all children selected also count as selected.
  const isSelected =
    visibleRows.length > 0 &&
    visibleRows.every(row => (row.subRows.length ? row.getIsAllSubRowsSelected() : row.getIsSelected()));
  // Selection can span server pages, so its size need not be smaller than the loaded row count.
  const hasSelectionElsewhere = Object.values(table.getState().rowSelection).some(Boolean);

  return (
    <BaseCheckbox
      aria-label="Select all rows in current page"
      isDisabled={loading}
      isIndeterminate={!isSelected && hasSelectionElsewhere}
      isSelected={isSelected}
      onChange={value =>
        table.setRowSelection(old => {
          const next = { ...old };
          visibleRows.forEach(row => applySelectionRecursively(row, value, next));
          return next;
        })
      }
    />
  );
}
