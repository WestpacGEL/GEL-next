import { tv } from 'tailwind-variants';

export const styles = tv({
  slots: {
    base: 'shrink-0 px-2',
    dots: 'flex h-3 items-center gap-0.5',
    dot: 'block size-0.75 rounded-full bg-surface-muted-vivid motion-safe:animate-bounce [&:nth-child(2)]:[animation-delay:150ms] [&:nth-child(3)]:[animation-delay:300ms]',
  },
  variants: {
    isTyping: {
      true: { base: 'py-2' },
    },
  },
});
