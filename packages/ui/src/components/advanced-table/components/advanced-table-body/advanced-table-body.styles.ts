import { tv } from 'tailwind-variants';

export const styles = tv({
  slots: {
    emptyCell: 'border-b border-border-muted-soft',
    // Keep sticky body cells below the loading overlay without covering the headings.
    tableBody: 'relative z-0',
  },
});
