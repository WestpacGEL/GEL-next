import { tv } from 'tailwind-variants';

export const styles = tv({
  slots: {
    base: 'inline-flex shrink-0 bg-background-white text-text-muted',
    image: 'size-full object-cover',
    icon: 'size-1/2 min-h-0 min-w-0',
  },
  variants: {
    size: {
      small: { base: 'size-4 typography-body-11' },
      medium: { base: 'size-5 typography-body-10' },
      large: { base: 'size-7 typography-body-9' },
    },
  },
});
