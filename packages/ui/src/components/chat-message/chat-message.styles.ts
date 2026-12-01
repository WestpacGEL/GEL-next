import { tv } from 'tailwind-variants';

export const styles = tv({
  slots: {
    base: 'grid min-w-0 shrink-0 grid-cols-[auto_minmax(0,1fr)] items-end gap-x-1.5 gap-y-1 text-text-body',
    avatar: 'col-start-1 row-start-1 flex',
    bubble:
      'col-start-2 row-start-1 max-w-prose min-w-0 justify-self-start rounded-2xl rounded-es-none bg-background-white p-2 typography-body-9 [overflow-wrap:anywhere] whitespace-pre-wrap [&_p+p]:mt-3',
    metadata: 'col-start-2 row-start-2 flex flex-wrap items-baseline gap-x-1 typography-body-10 text-text-muted',
  },
  variants: {
    direction: {
      received: {},
      sent: {
        base: 'grid-cols-[minmax(0,1fr)_auto]',
        avatar: 'col-start-2',
        bubble: 'col-start-1 justify-self-end rounded-ee-none rounded-es-2xl bg-surface-hero-faint',
        metadata: 'col-start-1 justify-end text-end',
      },
    },
    hasAvatar: {
      false: {
        base: 'grid-cols-1',
        bubble: 'col-start-1',
        metadata: 'col-start-1',
      },
    },
  },
});
