import { tv } from 'tailwind-variants';

export const styles = tv({
  slots: {
    // One shadow paints a solid bar without extending scrollable overflow.
    // Its 1.5px spread adds 3px to the height, preserving the visible h-4 size.
    // Paint the final bar inward so the scroll container cannot clip half of it.
    bar: 'h-[calc(--spacing(4)-3px)] w-0 rounded shadow-[0_0_0_1.5px] shadow-surface-muted-strong in-[th:last-child]:shadow-[-1.5px_0_0_1.5px]',
    // Keep the hit target inside the cell so sticky neighbours cannot cover it.
    handle:
      'absolute inset-y-0 right-0 z-1 flex w-[18px] cursor-col-resize items-center justify-end focus-visible:focus-outline',
  },
  variants: {
    bordered: {
      // `right: 0` is inside the 1px border; offset only the paint to its centre.
      true: { bar: 'shadow-[0.5px_0_0_1.5px]' },
    },
  },
});
