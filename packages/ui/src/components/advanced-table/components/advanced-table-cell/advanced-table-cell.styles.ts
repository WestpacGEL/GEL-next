import { tv } from 'tailwind-variants';

export const styles = tv({
  slots: {
    cellContent: 'flex flex-row items-center gap-1',
    cellText: 'min-w-0',
    td: 'border-b border-border-muted-soft typography-body-9 font-normal outline-offset-[-1px] focus:outline-border-focus',
  },
  variants: {
    align: {
      center: { cellContent: 'justify-center', td: 'text-center' },
      left: { cellContent: 'justify-start', td: 'text-left' },
      right: { cellContent: 'justify-end', td: 'text-right' },
    },
    bordered: {
      true: {
        td: 'border-r border-border-muted-soft last:border-r-0 in-[tbody:not(:has(~tbody>tr))]:group-last/row:border-b-0',
      },
    },
    isPinned: {
      true: { td: 'sticky bg-background-white' },
    },
    overflow: {
      none: {},
      truncate: { cellText: 'truncate' },
      wrap: { cellText: 'break-words' },
    },
    padding: {
      // Total inline padding, deducted from the auto-layout content-width limit.
      default: { td: 'p-2', cellText: '[--advanced-table-cell-padding:--spacing(4)]' },
      large: { td: 'p-3', cellText: '[--advanced-table-cell-padding:--spacing(6)]' },
    },
    pinnedEdge: {
      left: { td: 'shadow-md' },
      right: { td: 'shadow-md' },
    },
  },
  defaultVariants: {
    align: 'left',
    overflow: 'wrap',
    padding: 'default',
  },
});
