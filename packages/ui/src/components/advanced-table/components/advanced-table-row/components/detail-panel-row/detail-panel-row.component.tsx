import { useAdvancedTableContext } from '../../../../advanced-table.context.js';
import { getEffectiveRowDepth } from '../../../../utils/index.js';

import { styles as detailPanelRowStyles } from './detail-panel-row.styles.js';
import { DetailPanelRowProps } from './detail-panel-row.types.js';

/** Renders `renderDetailPanel`'s content beneath an expanded row as a single full-width cell. */
export function DetailPanelRow<T>({ row }: DetailPanelRowProps<T>) {
  const { bordered, padding, renderDetailPanel, table, tableId } = useAdvancedTableContext<T>();

  // No renderer, not expandable, not expanded, or has real sub-rows (sub-rows take priority over expandable detail section).
  if (!renderDetailPanel || !row.getCanExpand() || !row.getIsExpanded() || row.subRows.length > 0) return null;

  const depth = getEffectiveRowDepth(row, table.getState().grouping.length);
  const content = renderDetailPanel(row.original, { depth });
  // Only null/undefined/boolean count as "no content".
  if (content === null || content === undefined || typeof content === 'boolean') return null;

  const styles = detailPanelRowStyles({ padding, bordered });

  return (
    <tr id={`${tableId}-detail-panel-${encodeURIComponent(row.id)}`}>
      <td className={styles.td()} colSpan={row.getVisibleCells().length}>
        {content}
      </td>
    </tr>
  );
}
