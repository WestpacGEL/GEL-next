import { flexRender } from '@tanstack/react-table';

import { useAdvancedTableContext } from '../../advanced-table.context.js';
import { getColumnMeta, getColumnPinningStyleInfo, RESERVED_COLUMN_IDS } from '../../utils/index.js';

import { styles as advancedTableCellStyles } from './advanced-table-cell.styles.js';
import { AdvancedTableCellProps } from './advanced-table-cell.types.js';

export function AdvancedTableCell<T>({ cell }: AdvancedTableCellProps<T>) {
  const { bordered, enableColumnPinning, padding } = useAdvancedTableContext<T>();
  const { column } = cell;
  const { isPinned, pinnedEdge, style: pinningStyle } = getColumnPinningStyleInfo(column);

  // Sticky reserved columns always need an opaque background; only their edge shadow depends on column pinning.
  const isReserved = RESERVED_COLUMN_IDS.includes(column.id);
  const showPinnedShadow = isPinned && (!isReserved || Boolean(enableColumnPinning));

  const { align, isRowHeader, overflow } = getColumnMeta(column);
  const styles = advancedTableCellStyles({
    align,
    bordered,
    isPinned,
    overflow,
    padding,
    pinnedEdge: showPinnedShadow ? pinnedEdge : undefined,
  });

  const content = (
    <div className={styles.cellContent()}>
      <span className={styles.cellText()}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</span>
    </div>
  );

  return isRowHeader ? (
    <th className={styles.td()} scope="row" style={pinningStyle}>
      {content}
    </th>
  ) : (
    <td className={styles.td()} style={pinningStyle}>
      {content}
    </td>
  );
}
