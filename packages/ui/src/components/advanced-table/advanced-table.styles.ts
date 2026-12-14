import { tv } from 'tailwind-variants';

export const styles = tv({
  slots: {
    root: 'flex min-w-0 flex-col',
    container: 'relative isolate',
    scrollContainer: 'relative overflow-x-auto overflow-y-hidden rounded-md',
    table: 'border-separate border-spacing-0',
    srOnly: 'sr-only',
    overlay: 'absolute inset-0 z-1 flex items-center justify-center rounded-md bg-white/70',
  },
  variants: {
    bordered: {
      true: { table: 'border border-border-muted-soft' },
    },
    tableLayout: {
      fixed: { table: 'table-fixed' },
      auto: { table: 'table-auto' },
    },
  },
  defaultVariants: {
    tableLayout: 'fixed',
  },
});
