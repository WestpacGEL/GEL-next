import { tv } from 'tailwind-variants';

export const styles = tv({
  slots: {
    base: 'pointer-events-none fixed inset-2 z-30 flex flex-col items-end justify-end gap-2',
    panel:
      'pointer-events-auto flex h-full max-h-96 min-h-0 w-full max-w-64 flex-col overflow-hidden rounded-2xl bg-background-white shadow-xl',
    header: 'flex shrink-0 items-center justify-between gap-2 bg-surface-hero p-2 text-text-mono',
    heading: 'min-w-0 [overflow-wrap:anywhere] text-text-mono',
    minimise: 'shrink-0 text-text-mono',
    frame: 'min-h-0 w-full flex-1 border-0 bg-background-white',
    launcher: 'pointer-events-auto max-w-full shrink-0 rounded-full shadow-lg',
  },
});
