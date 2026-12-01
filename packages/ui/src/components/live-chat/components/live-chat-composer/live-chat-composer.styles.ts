import { tv } from 'tailwind-variants';

export const styles = tv({
  slots: {
    base: 'shrink-0 p-2',
    label: 'sr-only',
    controls: 'flex items-end gap-1',
    group: 'min-w-0 flex-1',
    input: 'min-w-0 resize-none bg-background-white pb-8',
    send: 'absolute right-1 bottom-1 w-max rounded-full group-last/add-on-after:h-6 group-last/add-on-after:rounded-full',
    hint: 'mt-1 typography-body-10 text-text-muted',
  },
});
